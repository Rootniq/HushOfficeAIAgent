-- HO-PROD-01 / Migration 0004
-- Sandbox-only catalogue governance, controlled import and quarantined asset intake.
-- Product rows seeded below are drafts. No assets are stored or approved by this migration.

CREATE TABLE public.catalogue_import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_reference text NOT NULL,
  payload jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','approved','rejected','changes_requested')),
  created_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  reviewed_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  review_note text,
  applied_product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  applied_revision_id uuid REFERENCES public.product_revisions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);

CREATE INDEX idx_catalogue_import_batches_status_created ON public.catalogue_import_batches(status, created_at DESC);

CREATE TABLE public.catalogue_import_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.catalogue_import_batches(id) ON DELETE CASCADE,
  actor_user_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  event_type text NOT NULL CHECK (event_type IN ('staged','approved','rejected','changes_requested')),
  from_status text,
  to_status text NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_catalogue_import_events_batch_created ON public.catalogue_import_events(batch_id, created_at);

CREATE TABLE public.asset_intake_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_revision_id uuid REFERENCES public.product_revisions(id) ON DELETE RESTRICT,
  import_batch_id uuid REFERENCES public.catalogue_import_batches(id) ON DELETE SET NULL,
  original_filename text NOT NULL,
  asset_type text NOT NULL CHECK (asset_type IN ('cad','mesh','texture','drawing','reference_image','render')),
  mime_type text,
  byte_size bigint CHECK (byte_size IS NULL OR byte_size >= 0),
  sha256 char(64) CHECK (sha256 IS NULL OR sha256 ~ '^[0-9a-f]{64}$'),
  width_px integer CHECK (width_px IS NULL OR width_px > 0),
  height_px integer CHECK (height_px IS NULL OR height_px > 0),
  units text,
  coordinate_system text,
  accuracy_class text NOT NULL CHECK (accuracy_class IN ('concept','reference','engineering_candidate','manufacturer_approved')),
  rights_status text NOT NULL DEFAULT 'unknown' CHECK (rights_status IN ('unknown','internal_use','licensed','approved','restricted','rejected')),
  availability_status text NOT NULL DEFAULT 'metadata_only' CHECK (availability_status IN ('attached','metadata_only','stored')),
  review_status text NOT NULL DEFAULT 'quarantined' CHECK (review_status IN ('quarantined','validated','approved','rejected')),
  storage_key text,
  rights_evidence text,
  permitted_uses jsonb NOT NULL DEFAULT '[]'::jsonb,
  review_note text,
  source_reference text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  reviewed_at timestamptz
);

CREATE INDEX idx_asset_intake_status_created ON public.asset_intake_records(review_status, created_at DESC);

ALTER TABLE public.catalogue_import_batches ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.catalogue_import_batches FORCE ROW LEVEL SECURITY;

ALTER TABLE public.catalogue_import_events ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.catalogue_import_events FORCE ROW LEVEL SECURITY;

ALTER TABLE public.asset_intake_records ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.asset_intake_records FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON public.catalogue_import_batches, public.catalogue_import_events, public.asset_intake_records FROM PUBLIC;

REVOKE ALL PRIVILEGES ON public.catalogue_import_batches, public.catalogue_import_events, public.asset_intake_records FROM hushoffice_sandbox_app;

REVOKE ALL PRIVILEGES ON public.catalogue_import_batches, public.catalogue_import_events, public.asset_intake_records FROM hushoffice_prod_app;

CREATE OR REPLACE FUNCTION public.catalogue_create_import_batch(p_actor uuid, p_source_reference text, p_payload jsonb)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
DECLARE v_id uuid;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM app_users u
    JOIN tenant_memberships tm ON tm.user_id=u.id AND tm.status='active'
    JOIN membership_roles mr ON mr.tenant_id=tm.tenant_id AND mr.membership_id=tm.id
    JOIN roles r ON r.id=mr.role_id
    JOIN tenants t ON t.id=tm.tenant_id AND t.status='active'
    WHERE u.id=p_actor AND u.status='active' AND r.code='platform_admin'
  ) THEN RAISE EXCEPTION 'Platform administrator required' USING ERRCODE='42501'; END IF;
  IF p_source_reference IS NULL OR length(trim(p_source_reference))=0 OR length(p_source_reference)>2048 THEN
    RAISE EXCEPTION 'Valid source reference required' USING ERRCODE='22023';
  END IF;
  IF jsonb_typeof(p_payload)<>'object' OR octet_length(p_payload::text)>1048576 THEN
    RAISE EXCEPTION 'Import payload must be a JSON object up to 1 MiB' USING ERRCODE='22023';
  END IF;
  IF coalesce(p_payload#>>'{product,model_code}','')='' OR
     coalesce(p_payload#>>'{product,manufacturer}','')='' OR
     coalesce(p_payload#>>'{product,name}','')='' OR
     coalesce(p_payload#>>'{revision,revision_code}','')='' THEN
    RAISE EXCEPTION 'Product identity and revision are required' USING ERRCODE='22023';
  END IF;
  INSERT INTO catalogue_import_batches(source_reference,payload,created_by)
  VALUES (trim(p_source_reference),p_payload,p_actor) RETURNING id INTO v_id;
  INSERT INTO catalogue_import_events(batch_id,actor_user_id,event_type,from_status,to_status,notes)
  VALUES (v_id,p_actor,'staged',NULL,'pending_review','Import staged for review');
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.catalogue_review_import_batch(p_actor uuid, p_batch_id uuid, p_decision text, p_note text DEFAULT NULL)
RETURNS TABLE(batch_id uuid, batch_status text, product_id uuid, revision_id uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
DECLARE
  v_batch catalogue_import_batches%ROWTYPE;
  v_product_id uuid;
  v_revision_id uuid;
  v_material_id uuid;
  v_item jsonb;
  v_old_status text;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM app_users u
    JOIN tenant_memberships tm ON tm.user_id=u.id AND tm.status='active'
    JOIN membership_roles mr ON mr.tenant_id=tm.tenant_id AND mr.membership_id=tm.id
    JOIN roles r ON r.id=mr.role_id
    JOIN tenants t ON t.id=tm.tenant_id AND t.status='active'
    WHERE u.id=p_actor AND u.status='active' AND r.code='platform_admin'
  ) THEN RAISE EXCEPTION 'Platform administrator required' USING ERRCODE='42501'; END IF;
  IF p_decision NOT IN ('approve','reject','changes_requested') THEN
    RAISE EXCEPTION 'Unsupported catalogue review decision' USING ERRCODE='22023';
  END IF;
  SELECT * INTO v_batch FROM catalogue_import_batches WHERE id=p_batch_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Import batch not found' USING ERRCODE='P0002'; END IF;
  IF v_batch.status<>'pending_review' THEN RAISE EXCEPTION 'Import batch is not pending review' USING ERRCODE='55000'; END IF;
  v_old_status := v_batch.status;

  IF p_decision='approve' THEN
    INSERT INTO products(manufacturer,family,model_code,name,description,status,is_demo)
    VALUES (
      v_batch.payload#>>'{product,manufacturer}',
      coalesce(v_batch.payload#>>'{product,family}','Unclassified'),
      v_batch.payload#>>'{product,model_code}',
      v_batch.payload#>>'{product,name}',
      v_batch.payload#>>'{product,description}',
      'draft', false
    )
    ON CONFLICT(model_code) DO UPDATE SET
      manufacturer=EXCLUDED.manufacturer, family=EXCLUDED.family, name=EXCLUDED.name,
      description=EXCLUDED.description, status='draft', updated_at=now()
    RETURNING id INTO v_product_id;

    INSERT INTO product_revisions(product_id,revision_code,source_reference,effective_at,approval_state)
    VALUES (v_product_id,v_batch.payload#>>'{revision,revision_code}',v_batch.source_reference,NULL,'pending')
    ON CONFLICT(product_id,revision_code) DO UPDATE SET source_reference=EXCLUDED.source_reference
    RETURNING id INTO v_revision_id;

    FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(v_batch.payload->'dimensions','[]'::jsonb)) LOOP
      INSERT INTO product_dimensions(product_revision_id,dimension_code,value_mm,source_reference)
      VALUES (v_revision_id,v_item->>'dimension_code',(v_item->>'value_mm')::numeric,coalesce(v_item->>'source_reference',v_batch.source_reference))
      ON CONFLICT(product_revision_id,dimension_code) DO UPDATE SET value_mm=EXCLUDED.value_mm,source_reference=EXCLUDED.source_reference;
    END LOOP;

    FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(v_batch.payload->'variants','[]'::jsonb)) LOOP
      INSERT INTO product_variants(product_revision_id,code,name,configuration,status)
      VALUES (v_revision_id,v_item->>'code',v_item->>'name',coalesce(v_item->'configuration','{}'::jsonb),'draft')
      ON CONFLICT(product_revision_id,code) DO UPDATE SET name=EXCLUDED.name,configuration=EXCLUDED.configuration,status='draft';
    END LOOP;

    FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(v_batch.payload->'components','[]'::jsonb)) LOOP
      INSERT INTO product_components(product_revision_id,component_code,name,component_class,is_protected,dimensions)
      VALUES (v_revision_id,v_item->>'component_code',v_item->>'name',v_item->>'component_class',coalesce((v_item->>'is_protected')::boolean,false),coalesce(v_item->'dimensions','{}'::jsonb))
      ON CONFLICT(product_revision_id,component_code) DO UPDATE SET name=EXCLUDED.name,component_class=EXCLUDED.component_class,is_protected=EXCLUDED.is_protected,dimensions=EXCLUDED.dimensions;
    END LOOP;

    FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(v_batch.payload->'materials','[]'::jsonb)) LOOP
      INSERT INTO materials(manufacturer,code,name,category,properties,source_reference,status)
      VALUES (v_item->>'manufacturer',v_item->>'code',v_item->>'name',v_item->>'category',coalesce(v_item->'properties','{}'::jsonb),coalesce(v_item->>'source_reference',v_batch.source_reference),'unverified')
      ON CONFLICT(code) DO UPDATE SET name=EXCLUDED.name,category=EXCLUDED.category,properties=EXCLUDED.properties,source_reference=EXCLUDED.source_reference,status='unverified'
      RETURNING id INTO v_material_id;
    END LOOP;

    FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(v_batch.payload->'finishes','[]'::jsonb)) LOOP
      SELECT id INTO v_material_id FROM materials WHERE code=v_item->>'material_code';
      IF v_material_id IS NULL THEN RAISE EXCEPTION 'Finish references unknown material code' USING ERRCODE='22023'; END IF;
      INSERT INTO finishes(material_id,code,name,color_hex,properties,status)
      VALUES (v_material_id,v_item->>'code',v_item->>'name',nullif(v_item->>'color_hex',''),coalesce(v_item->'properties','{}'::jsonb),'unverified')
      ON CONFLICT(code) DO UPDATE SET material_id=EXCLUDED.material_id,name=EXCLUDED.name,color_hex=EXCLUDED.color_hex,properties=EXCLUDED.properties,status='unverified';
    END LOOP;

    FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(v_batch.payload->'accessories','[]'::jsonb)) LOOP
      INSERT INTO accessories(product_revision_id,code,name,component_class,compatibility,source_reference,status)
      VALUES (v_revision_id,v_item->>'code',v_item->>'name',v_item->>'component_class',coalesce(v_item->'compatibility','{}'::jsonb),coalesce(v_item->>'source_reference',v_batch.source_reference),'unverified')
      ON CONFLICT(product_revision_id,code) DO UPDATE SET name=EXCLUDED.name,component_class=EXCLUDED.component_class,compatibility=EXCLUDED.compatibility,source_reference=EXCLUDED.source_reference,status='unverified';
    END LOOP;

    FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(v_batch.payload->'rules','[]'::jsonb)) LOOP
      INSERT INTO compatibility_rules(product_revision_id,rule_code,rule_version,predicate,severity,source_reference,active)
      VALUES (v_revision_id,v_item->>'rule_code',coalesce((v_item->>'rule_version')::integer,1),coalesce(v_item->'predicate','{}'::jsonb),coalesce(v_item->>'severity','review'),coalesce(v_item->>'source_reference','internal-policy:HO-PROD-01'),true)
      ON CONFLICT(product_revision_id,rule_code,rule_version) DO UPDATE SET predicate=EXCLUDED.predicate,severity=EXCLUDED.severity,source_reference=EXCLUDED.source_reference,active=true;
    END LOOP;

    FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(v_batch.payload->'assets','[]'::jsonb)) LOOP
      INSERT INTO asset_intake_records(product_revision_id,import_batch_id,original_filename,asset_type,mime_type,byte_size,sha256,width_px,height_px,units,coordinate_system,accuracy_class,rights_status,availability_status,review_status,storage_key,source_reference,notes)
      VALUES (v_revision_id,v_batch.id,v_item->>'original_filename',v_item->>'asset_type',v_item->>'mime_type',nullif(v_item->>'byte_size','')::bigint,nullif(v_item->>'sha256',''),nullif(v_item->>'width_px','')::integer,nullif(v_item->>'height_px','')::integer,v_item->>'units',v_item->>'coordinate_system',coalesce(v_item->>'accuracy_class','reference'),'unknown',coalesce(v_item->>'availability_status','metadata_only'),'quarantined',NULL,coalesce(v_item->>'source_reference',v_batch.source_reference),v_item->>'notes');
    END LOOP;

    UPDATE catalogue_import_batches SET status='approved',reviewed_by=p_actor,review_note=p_note,reviewed_at=now(),applied_product_id=v_product_id,applied_revision_id=v_revision_id WHERE id=p_batch_id;
  ELSE
    UPDATE catalogue_import_batches SET status=p_decision,reviewed_by=p_actor,review_note=p_note,reviewed_at=now() WHERE id=p_batch_id;
  END IF;

  INSERT INTO catalogue_import_events(batch_id,actor_user_id,event_type,from_status,to_status,notes)
  VALUES (p_batch_id,p_actor,p_decision,v_old_status,p_decision,p_note);
  RETURN QUERY SELECT p_batch_id,p_decision,v_product_id,v_revision_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.catalogue_list_import_batches(p_actor uuid)
RETURNS TABLE(id uuid,source_reference text,status text,model_code text,product_name text,created_at timestamptz,reviewed_at timestamptz,review_note text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM app_users u JOIN tenant_memberships tm ON tm.user_id=u.id AND tm.status='active'
    JOIN membership_roles mr ON mr.tenant_id=tm.tenant_id AND mr.membership_id=tm.id
    JOIN roles r ON r.id=mr.role_id JOIN tenants t ON t.id=tm.tenant_id AND t.status='active'
    WHERE u.id=p_actor AND u.status='active' AND r.code='platform_admin'
  ) THEN RAISE EXCEPTION 'Platform administrator required' USING ERRCODE='42501'; END IF;
  RETURN QUERY SELECT b.id,b.source_reference,b.status,b.payload#>>'{product,model_code}',b.payload#>>'{product,name}',b.created_at,b.reviewed_at,b.review_note
  FROM catalogue_import_batches b ORDER BY b.created_at DESC LIMIT 100;
END;
$$;

CREATE OR REPLACE FUNCTION public.catalogue_review_asset_intake(p_actor uuid, p_asset_id uuid, p_decision text, p_rights_status text DEFAULT NULL, p_evidence text DEFAULT NULL, p_permitted_uses jsonb DEFAULT '[]'::jsonb, p_note text DEFAULT NULL)
RETURNS TABLE(asset_id uuid, review_status text, rights_status text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
DECLARE v_asset asset_intake_records%ROWTYPE;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM app_users u JOIN tenant_memberships tm ON tm.user_id=u.id AND tm.status='active'
    JOIN membership_roles mr ON mr.tenant_id=tm.tenant_id AND mr.membership_id=tm.id
    JOIN roles r ON r.id=mr.role_id JOIN tenants t ON t.id=tm.tenant_id AND t.status='active'
    WHERE u.id=p_actor AND u.status='active' AND r.code='platform_admin'
  ) THEN RAISE EXCEPTION 'Platform administrator required' USING ERRCODE='42501'; END IF;
  IF p_decision NOT IN ('validate','approve','reject') THEN RAISE EXCEPTION 'Unsupported asset decision' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_asset FROM asset_intake_records WHERE id=p_asset_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Asset intake record not found' USING ERRCODE='P0002'; END IF;
  IF p_decision='validate' THEN
    IF v_asset.sha256 IS NULL OR v_asset.byte_size IS NULL OR v_asset.byte_size<=0 THEN
      RAISE EXCEPTION 'Asset metadata is incomplete' USING ERRCODE='22023';
    END IF;
    UPDATE asset_intake_records SET review_status='validated',reviewed_by=p_actor,reviewed_at=now(),review_note=p_note WHERE id=p_asset_id;
  ELSIF p_decision='approve' THEN
    IF v_asset.availability_status<>'stored' OR v_asset.storage_key IS NULL OR
       coalesce(p_rights_status,'') NOT IN ('internal_use','licensed','approved') OR
       coalesce(length(trim(p_evidence)),0)=0 OR jsonb_typeof(p_permitted_uses)<>'array' OR jsonb_array_length(p_permitted_uses)=0 THEN
      RAISE EXCEPTION 'Approval requires stored bytes, documented rights evidence and permitted uses' USING ERRCODE='22023';
    END IF;
    UPDATE asset_intake_records SET review_status='approved',rights_status=p_rights_status,rights_evidence=p_evidence,
      permitted_uses=p_permitted_uses,reviewed_by=p_actor,reviewed_at=now(),review_note=p_note WHERE id=p_asset_id;
  ELSE
    UPDATE asset_intake_records SET review_status='rejected',rights_status='rejected',reviewed_by=p_actor,reviewed_at=now(),review_note=p_note WHERE id=p_asset_id;
  END IF;
  RETURN QUERY SELECT a.id,a.review_status,a.rights_status FROM asset_intake_records a WHERE a.id=p_asset_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.catalogue_list_asset_intake(p_actor uuid)
RETURNS TABLE(id uuid,original_filename text,asset_type text,mime_type text,byte_size bigint,sha256 char(64),width_px integer,height_px integer,accuracy_class text,rights_status text,availability_status text,review_status text,storage_key text,rights_evidence text,permitted_uses jsonb,review_note text,source_reference text,notes text,created_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM app_users u JOIN tenant_memberships tm ON tm.user_id=u.id AND tm.status='active'
    JOIN membership_roles mr ON mr.tenant_id=tm.tenant_id AND mr.membership_id=tm.id
    JOIN roles r ON r.id=mr.role_id JOIN tenants t ON t.id=tm.tenant_id AND t.status='active'
    WHERE u.id=p_actor AND u.status='active' AND r.code='platform_admin'
  ) THEN RAISE EXCEPTION 'Platform administrator required' USING ERRCODE='42501'; END IF;
  RETURN QUERY SELECT a.id,a.original_filename,a.asset_type,a.mime_type,a.byte_size,a.sha256,a.width_px,a.height_px,a.accuracy_class,a.rights_status,a.availability_status,a.review_status,a.storage_key,a.rights_evidence,a.permitted_uses,a.review_note,a.source_reference,a.notes,a.created_at
  FROM asset_intake_records a ORDER BY a.created_at DESC LIMIT 200;
END;
$$;

REVOKE ALL ON FUNCTION public.catalogue_create_import_batch(uuid,text,jsonb) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.catalogue_review_import_batch(uuid,uuid,text,text) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.catalogue_list_import_batches(uuid) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.catalogue_list_asset_intake(uuid) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.catalogue_review_asset_intake(uuid,uuid,text,text,text,jsonb,text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.catalogue_create_import_batch(uuid,text,jsonb) TO hushoffice_sandbox_app;

GRANT EXECUTE ON FUNCTION public.catalogue_review_import_batch(uuid,uuid,text,text) TO hushoffice_sandbox_app;

GRANT EXECUTE ON FUNCTION public.catalogue_list_import_batches(uuid) TO hushoffice_sandbox_app;

GRANT EXECUTE ON FUNCTION public.catalogue_list_asset_intake(uuid) TO hushoffice_sandbox_app;

GRANT EXECUTE ON FUNCTION public.catalogue_review_asset_intake(uuid,uuid,text,text,text,jsonb,text) TO hushoffice_sandbox_app;

INSERT INTO public.products(manufacturer,family,model_code,name,description,status,is_demo)
VALUES ('Hushoffice','Hushfree','HUSHFREE-M','Hushfree M','Source-backed baseline. Draft catalogue record; not a certified configuration matrix.','draft',false)
ON CONFLICT(model_code) DO UPDATE SET manufacturer=EXCLUDED.manufacturer,family=EXCLUDED.family,name=EXCLUDED.name,description=EXCLUDED.description,status='draft',updated_at=now();

INSERT INTO public.product_revisions(product_id,revision_code,source_reference,effective_at,approval_state)
SELECT id,'PUBLIC-SOURCE-2026-12-13','https://hushoffice.com/pl/produkty/hushfree-m/',NULL,'pending' FROM public.products WHERE model_code='HUSHFREE-M'
ON CONFLICT(product_id,revision_code) DO NOTHING;

INSERT INTO public.product_dimensions(product_revision_id,dimension_code,value_mm,source_reference)
SELECT r.id,d.code,d.value_mm,'https://hushoffice.com/pl/produkty/hushfree-m/ (published indicative product dimensions)'
FROM public.product_revisions r JOIN public.products p ON p.id=r.product_id
CROSS JOIN (VALUES ('WIDTH',2210::numeric),('DEPTH',1390::numeric),('HEIGHT',2300::numeric)) AS d(code,value_mm)
WHERE p.model_code='HUSHFREE-M' AND r.revision_code='PUBLIC-SOURCE-2026-12-13'
ON CONFLICT(product_revision_id,dimension_code) DO UPDATE SET value_mm=EXCLUDED.value_mm,source_reference=EXCLUDED.source_reference;

INSERT INTO public.product_variants(product_revision_id,code,name,configuration,status)
SELECT r.id,'SOURCE-BASELINE','Published source baseline',jsonb_build_object('capacity_persons','1-4','acoustic_class','A','acoustic_standard','ISO 23351:2020','speech_level_reduction_db',30.2,'lighting_lux_at_tabletop',500,'ventilation_fans',4,'ventilation_airflow_m3_h_per_fan',80,'stated_air_exchange_seconds',155,'sprinkler_connection_prepared',true,'verification_note','Published indicative data; current technical documentation and option compatibility require confirmation.'),'draft'
FROM public.product_revisions r JOIN public.products p ON p.id=r.product_id
WHERE p.model_code='HUSHFREE-M' AND r.revision_code='PUBLIC-SOURCE-2026-12-13'
ON CONFLICT(product_revision_id,code) DO UPDATE SET configuration=EXCLUDED.configuration,status='draft';

INSERT INTO public.product_components(product_revision_id,component_code,name,component_class,is_protected,dimensions)
SELECT r.id,c.code,c.name,c.class_name,c.protected,jsonb_build_object('source_status','published_feature_or_internal_canonical_group','manufacturer_component_id','not_supplied')
FROM public.product_revisions r JOIN public.products p ON p.id=r.product_id
CROSS JOIN (VALUES
 ('ENCLOSURE','Obudowa i konstrukcja','structure',true),
 ('DOOR_ASSEMBLY','Konstrukcja drzwi','door',true),
 ('GLAZING_LAYOUT','Układ przeszkleń akustycznych','glazing',true),
 ('ACOUSTIC_SYSTEM','Panele akustyczne i podłoga','acoustics',true),
 ('VENTILATION_SYSTEM','System wentylacji','technical_system',true),
 ('LIGHTING_SYSTEM','Oświetlenie LED','technical_system',true),
 ('POWER_MODULE','Zintegrowany moduł zasilania','technical_system',true),
 ('MOUNTING_INTERFACES','Interfejsy montażowe i kotwienie','mounting_interface',true),
 ('FURNITURE_SET','Sofy wolnostojące i stół','furniture',false),
 ('MOBILITY_SET','Kółka i stopki poziomujące','mobility',true)
) AS c(code,name,class_name,protected)
WHERE p.model_code='HUSHFREE-M' AND r.revision_code='PUBLIC-SOURCE-2026-12-13'
ON CONFLICT(product_revision_id,component_code) DO UPDATE SET name=EXCLUDED.name,component_class=EXCLUDED.component_class,is_protected=EXCLUDED.is_protected,dimensions=EXCLUDED.dimensions;

INSERT INTO public.materials(manufacturer,code,name,category,properties,source_reference,status) VALUES
 ('Hushoffice','BODY','Korpus','body','{"source_status":"published_finish_family","manufacturer_matrix":"not_verified"}'::jsonb,'https://hushoffice.com/pl/produkty/hushfree-m/','unverified'),
 ('Hushoffice','FABRIC_ATHLON','Athlon','upholstery','{"source_status":"published_finish_family","manufacturer_matrix":"not_verified"}'::jsonb,'https://hushoffice.com/pl/produkty/hushfree-m/','unverified'),
 ('Hushoffice','FABRIC_ATHLON_PLUS','Athlon Plus','upholstery','{"source_status":"published_finish_family","manufacturer_matrix":"not_verified"}'::jsonb,'https://hushoffice.com/pl/produkty/hushfree-m/','unverified'),
 ('Hushoffice','TABLETOP','Blat','tabletop','{"source_status":"published_finish_family","manufacturer_matrix":"not_verified"}'::jsonb,'https://hushoffice.com/pl/produkty/hushfree-m/','unverified'),
 ('Hushoffice','CARPET','Wykładzina','flooring','{"source_status":"published_finish_family","manufacturer_matrix":"not_verified"}'::jsonb,'https://hushoffice.com/pl/produkty/hushfree-m/','unverified'),
 ('Hushoffice','GLASS','Szkło','glass','{"source_status":"published_finish_family","manufacturer_matrix":"not_verified"}'::jsonb,'https://hushoffice.com/pl/produkty/hushfree-m/','unverified'),
 ('Hushoffice','METAL','Metal','metal','{"source_status":"published_finish_family","manufacturer_matrix":"not_verified"}'::jsonb,'https://hushoffice.com/pl/produkty/hushfree-m/','unverified'),
 ('Hushoffice','WHITEBOARD_FRAME','Rama tablicy suchościeralnej','frame','{"source_status":"published_finish_family","manufacturer_matrix":"not_verified"}'::jsonb,'https://hushoffice.com/pl/produkty/hushfree-m/','unverified')
ON CONFLICT(code) DO UPDATE SET name=EXCLUDED.name,category=EXCLUDED.category,properties=EXCLUDED.properties,source_reference=EXCLUDED.source_reference,status='unverified';

INSERT INTO public.finishes(material_id,code,name,color_hex,properties,status)
SELECT m.id,f.code,f.name,NULL,jsonb_build_object('manufacturer_code',f.manufacturer_code,'source_status','published_option','combination_status','unverified'),'unverified'
FROM (VALUES
 ('BODY','BODY-ATA','Taupe','ATA'),('BODY','BODY-ASG','Slate Green','ASG'),('BODY','BODY-ASB','Stream Blue','ASB'),('BODY','BODY-ACR','Clay Red','ACR'),('BODY','BODY-ABB','White','ABB'),('BODY','BODY-AGC','Cosmos Gray','AGC'),('BODY','BODY-ADK','Light Oak','ADK'),
 ('FABRIC_ATHLON','ATHLON-63115','Orange','63115'),('FABRIC_ATHLON','ATHLON-64247','Red','64247'),('FABRIC_ATHLON','ATHLON-66228','Blue','66228'),('FABRIC_ATHLON','ATHLON-68252','Yellow','68252'),('FABRIC_ATHLON','ATHLON-68255','Light Green','68255'),('FABRIC_ATHLON','ATHLON-60140','Light Gray','60140'),('FABRIC_ATHLON','ATHLON-60167','Dark Gray','60167'),('FABRIC_ATHLON','ATHLON-61194','Beige','61194'),
 ('FABRIC_ATHLON_PLUS','ATHLON_PLUS-63115','Orange','63115'),('FABRIC_ATHLON_PLUS','ATHLON_PLUS-64247','Red','64247'),('FABRIC_ATHLON_PLUS','ATHLON_PLUS-66228','Blue','66228'),('FABRIC_ATHLON_PLUS','ATHLON_PLUS-68252','Yellow','68252'),('FABRIC_ATHLON_PLUS','ATHLON_PLUS-68255','Light Green','68255'),('FABRIC_ATHLON_PLUS','ATHLON_PLUS-60140','Light Gray','60140'),('FABRIC_ATHLON_PLUS','ATHLON_PLUS-60167','Dark Gray','60167'),('FABRIC_ATHLON_PLUS','ATHLON_PLUS-61194','Beige','61194'),
 ('TABLETOP','TABLETOP-ABB','White','ABB'),('TABLETOP','TABLETOP-AGA','Velvet Black','AGA'),('TABLETOP','TABLETOP-ATA','Taupe','ATA'),('TABLETOP','TABLETOP-ADK','Light Oak','ADK'),('TABLETOP','TABLETOP-ADC','Oak','ADC'),
 ('CARPET','CARPET-GGF','Graphite','GGF'),('GLASS','GLASS-PRZ','Clear','PRZ'),('GLASS','GLASS-MGA','Frosted','MGA'),('METAL','METAL-JGC','Cosmos Gray','JGC'),('WHITEBOARD_FRAME','FRAME-JBM','White','JBM'),('WHITEBOARD_FRAME','FRAME-JGC','Cosmos Grey','JGC'),('WHITEBOARD_FRAME','FRAME-MDN','Natural Oak','MDN')
) AS f(material_code,code,name,manufacturer_code)
JOIN public.materials m ON m.code=f.material_code
ON CONFLICT(code) DO UPDATE SET material_id=EXCLUDED.material_id,name=EXCLUDED.name,properties=EXCLUDED.properties,status='unverified';

INSERT INTO public.compatibility_rules(product_revision_id,rule_code,rule_version,predicate,severity,source_reference,active)
SELECT r.id,'OPTION_MATRIX_UNVERIFIED',1,'{"type":"review_required","reason":"Manufacturer-approved combination matrix and accessory compatibility evidence are not present in the supplied sources."}'::jsonb,'review','internal-policy:HO-PROD-01',true
FROM public.product_revisions r JOIN public.products p ON p.id=r.product_id
WHERE p.model_code='HUSHFREE-M' AND r.revision_code='PUBLIC-SOURCE-2026-12-13'
ON CONFLICT(product_revision_id,rule_code,rule_version) DO UPDATE SET predicate=EXCLUDED.predicate,severity='review',source_reference=EXCLUDED.source_reference,active=true;

INSERT INTO public.asset_intake_records(product_revision_id,original_filename,asset_type,mime_type,byte_size,sha256,width_px,height_px,accuracy_class,rights_status,availability_status,review_status,source_reference,notes)
SELECT r.id,a.filename,a.asset_type,a.mime_type,a.byte_size,a.sha256,a.width_px,a.height_px,a.accuracy_class,'unknown',a.availability_status,'quarantined','conversation attachment / supplied audit archive',a.notes
FROM public.product_revisions r JOIN public.products p ON p.id=r.product_id
CROSS JOIN (VALUES
 ('634.jpg','reference_image','image/webp',113940::bigint,'77270e556400e06e2e1e842ad3ce2695418c83717a1f186a306ac46e18264380',1536,1018,'reference','attached','Product reference image. Source and usage rights not independently verified.'),
 ('635.png','reference_image','image/webp',118172,'bbe5cb2b09b1c575799efedbfffba417658741076ee1e18373679444a585d63a',1536,1018,'reference','attached','Product reference image. Source and usage rights not independently verified.'),
 ('636.jpg','reference_image','image/webp',114174,'20cd84e6b1888073abaf18d4a5afeab1c397c614a54ba737bd4d61ac5446464d',1536,1471,'reference','attached','Product reference image, burgundy finish. Rights and finish combination unverified.'),
 ('637.jpg','reference_image','image/webp',118970,'13ec133a817a392230eb65feb3cbb01a5c0696abd958525e9d355718beb4b823',1536,1471,'reference','attached','Product reference image, light finish. Rights and finish combination unverified.'),
 ('638.png','reference_image','image/png',6937129,'18ff9d4c765914a06147860984bb33cc47084ca83b51cd832bc3c1b60d42e851',2104,2016,'concept','attached','AI-generated concept image. Not manufacturer geometry or evidence of an available option.'),
 ('640.png','reference_image','image/png',5024965,'a63ff360358acb1df5a2ed1baeb108b503f6995964ecd1ae682023da088f7ece',2400,1792,'reference','attached','Product reference image. Source and usage rights not independently verified.'),
 ('641.png','reference_image','image/png',5982651,'2f885ddbdb111ff21797bf24de651c5318b215bc758fd3718ac241da9dcb7bdf',2524,1664,'reference','attached','Product reference image. Source and usage rights not independently verified.'),
 ('645.jpg','reference_image','image/webp',26332,'f97190a49441d4d816a981a24da3fe322a9342eef11eb5a8f6ba12aee16a8f88',1536,572,'reference','attached','pCon catalogue screenshot. UI observation only, not evidence of API or export rights.'),
 ('646.jpg','reference_image','image/webp',26986,'b3e85c52f0956a4fb6bb59dadd6efc5791a50385f12a7a4c9c63dc25a288dbca',1536,708,'reference','attached','pCon configuration screenshot. UI observation only, not evidence of API or export rights.'),
 ('648.jpg','reference_image','image/webp',24296,'559143cbc8fca41c0f72bf0aa4aea59939a200f158e47db8c47225176aa304c3',1536,776,'reference','attached','pCon dialog screenshot. UI observation only, not evidence of API or export rights.'),
 ('HUSH FREE M.dwg','cad','application/acad',17366586,'6d15cdc7080d117ade7100d637eb0805206ed9d7be7cb164769e85754876886c',NULL,NULL,'engineering_candidate','metadata_only','Referenced in historical asset register; original bytes are not present in the current attachment runtime. Not ingested or validated.')
) AS a(filename,asset_type,mime_type,byte_size,sha256,width_px,height_px,accuracy_class,availability_status,notes)
WHERE p.model_code='HUSHFREE-M' AND r.revision_code='PUBLIC-SOURCE-2026-12-13'
AND NOT EXISTS (SELECT 1 FROM public.asset_intake_records existing WHERE existing.sha256=a.sha256);

INSERT INTO public.catalogue_import_batches(source_reference,payload,status,review_note)
SELECT 'https://hushoffice.com/pl/produkty/hushfree-m/',
jsonb_build_object(
 'product',jsonb_build_object('manufacturer','Hushoffice','family','Hushfree','model_code','HUSHFREE-M','name','Hushfree M','description','Source-backed baseline. Draft catalogue record; not a certified configuration matrix.'),
 'revision',jsonb_build_object('revision_code','PUBLIC-SOURCE-2026-12-13'),
 'dimensions',jsonb_build_array(jsonb_build_object('dimension_code','WIDTH','value_mm',2210),jsonb_build_object('dimension_code','DEPTH','value_mm',1390),jsonb_build_object('dimension_code','HEIGHT','value_mm',2300))
),'pending_review','Seeded from published product profile. Requires human source and option-matrix review.')
WHERE NOT EXISTS (SELECT 1 FROM public.catalogue_import_batches WHERE source_reference='https://hushoffice.com/pl/produkty/hushfree-m/' AND payload#>>'{product,model_code}'='HUSHFREE-M');

INSERT INTO public.catalogue_import_events(batch_id,event_type,from_status,to_status,notes)
SELECT id,'staged',NULL,'pending_review','Initial Hushfree M source baseline staged; no manufacturer approval implied.'
FROM public.catalogue_import_batches b
WHERE b.source_reference='https://hushoffice.com/pl/produkty/hushfree-m/' AND b.payload#>>'{product,model_code}'='HUSHFREE-M'
AND NOT EXISTS (SELECT 1 FROM public.catalogue_import_events e WHERE e.batch_id=b.id);
