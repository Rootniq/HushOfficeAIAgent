# Supplied CAD and Product Source Inventory

**Increment:** HO-AI-VISUAL-01  
**Inventory date:** 2026-12-21  
**State:** SOURCE_INVENTORY_COMPLETE / BINARY_IMPORT_PENDING

## Ground rules

- Original CAD, 3DS, GLB, Revit, material libraries and product reference images are the source materials. A synthetic substitute is not an acceptable product model.
- Original source bytes remain immutable and must be stored privately in Neon Sandbox before runtime use.
- Public Git contains metadata and hashes only, never original source binaries.
- File presence and hash verification do not prove units, coordinate system, dimensions, topology or manufacturer certification.
- 3DS archives contain generic `geometry.3ds` names. Their HUS-AP-001/002/003 mapping is not inferred as S/M/L without source-side verification.
- The explicitly named GLBs are initial renderer candidates, pending dimensional and visual QA against DWG and manufacturer references.

## Archive inventory

| Supplied archive | Verified contents |
|---|---|
| `Hushoffice_HushFree.S_libraries.zip` | 23 files: 14 DWG, 4 TXT, 2 ADSKLIB, 2 RFA, 1 MAX |
| `WIZUALIZACJE MODEL HUSH FREE M-20261221T133415Z-1-001.zip` | 11 files: 5 DWG, 4 PNG, 2 JPG |
| `WIZUALIZACJE MODELE HUSH FREE WORK-20261221T133402Z-1-001.zip` | 5 files: 2 DWG, 3 JPG |
| `cad-hushoffice_sp__z_o_o_-hus-hus-ap-001.zip` | 1 3DS + 8 image references |
| `cad-hushoffice_sp__z_o_o_-hus-hus-ap-002.zip` | 1 3DS + 7 image references |
| `cad-hushoffice_sp__z_o_o_-hus-hus-ap-003.zip` | 1 3DS + 7 image references |
| `Hushoffice_hushFree.M_images.zip` | 2 JPG |
| `Hushoffice_hushFree.L_images.zip` | 1 JPG |
| `Zdjęcia produktu-20261221T133352Z-1-001.zip` | 7 JPG/PNG, including an explicitly AI-generated concept image |
| `INDENTYFIKACJA GRAFICZNA-20261221T133418Z-1-001.zip` | 88 entries including AI/EPS/PDF/SVG/PNG brand assets |
| Direct uploads | 3 GLB: HushFree S, M and L |

## Direct GLB candidates

| Asset ID | File | Bytes | SHA-256 | Initial status |
|---|---|---:|---|---|
| HO-HF-S-GLB-01 | `Hushfree_S.glb` | 23,447,956 | `9a984a40e1b65aa57aa576efdae16908320be97a484009c4f8d71a52cc774c79` | STRUCTURE_CHECKED; dimensions not verified |
| HO-HF-M-GLB-01 | `Hushfree_M.glb` | 22,442,172 | `6b870799397bdc202c0f4c9834403e08eff776fd2990c7da6852db8c069bc6a5` | STRUCTURE_CHECKED; dimensions not verified |
| HO-HF-L-GLB-01 | `Hushfree_L.glb` | 28,819,568 | `b626129ba3f991300203691ac14ee89dc02285f29a3dcd8042922d70712dae5d` | STRUCTURE_CHECKED; dimensions not verified |

## Technical CAD / 3DS candidates

| Source archive | File | Bytes | SHA-256 |
|---|---|---:|---|
| S libraries | HUS-AP-001_2x access point POW USB_1x RJ45.dwg | 11,844,835 | `d39457473cce2dc917284c455fe3803be51dc2e5743a2fd3bf6ec65badcbd45f` |
| S libraries | HUS-AP-001_Scheduler_2x access point POW USB_1x RJ45.dwg | 11,871,233 | `5c842cee8db5a3de6049ff1204333b56ef62b4a8e74fcff5ad268fa47c90a2a2` |
| S libraries | HUSHFree 4_0 ALL MODELS_I 2024.max | 158,904,320 | `42ac33ccaec353f77b9825dc188d1c3eb914a72c2e9c246f6284b7951c162257` |
| S libraries | HushFree_S EN.rfa | 4,386,816 | `8cf08721fe05fbbe8decda505ab3918aba98fdeb5355aac1de22d779315ae7d6` |
| S libraries | HushFree_S PL.rfa | 5,013,504 | `d1ca3fe82128108143ba040ed6c43091c7a667f04c4c5c1990d306aad35fa1b0` |
| M drawings | HUSH FREE M.dwg | 17,366,586 | `6d15cdc7080d117ade7100d637eb0805206ed9d7be7cb164769e85754876886c` |
| M drawings | HUS-AP-002_4x access point POW USB_2x RJ45_TV VESA.dwg | 14,299,317 | `da61a4c4e93d7fb369df2fad00a432f1af7542a65cdc85a3a95887796d72aaa1` |
| M drawings | HUS-AP-002_ASYSTENT_2x access point POW USB_2x RJ45_TV VESA.dwg | 13,054,984 | `8de13f317e82bbc188743c15d98bb47d15ee20b19806b1fb744e5b4cf96725b9` |
| Work drawings | HUS-AP-008_2x access point_1x access point POW USB_sygnal zajetosci_silownik.dwg | 12,147,581 | `0a2de749ab70ffd18073e80999af2055955a08bea3485aa745ce41486661b133` |
| Work drawings | HUS-AP-008_2x access point_1x access point POW USB_sygnal zajetosci.dwg | 12,045,656 | `5aed7f733ae9cc3e43370b65e588a65b8ab83aae55043c64cba07b61f5689845` |
| AP-001 archive | geometry.3ds | 25,373,097 | `342741f783896b59e0c56f4cdd0949f6a58c7742b6081977b7d9d88588747796` |
| AP-002 archive | geometry.3ds | 19,232,928 | `6771dc4b0c36d85dcf0d27ddfe1863d335ae43111299f6be286d3f056c9b39a6` |
| AP-003 archive | geometry.3ds | 35,087,360 | `e16ce487e4544b8e030c81529fccdc1f9af5913f55f6d6ab63e9c735421b0227` |

## Import and validation sequence

1. Transfer original archives and direct GLBs to private Neon Sandbox Object Storage, preserving archive structure and source filenames.
2. Verify uploaded byte size and SHA-256 against source bytes before creating asset-version records.
3. Reuse existing `geometry_assets`, `asset_versions` and `asset_provenance` tables. Do not create duplicate asset tables.
4. Inspect DWG/3DS/GLB for units, coordinate frame, origin, bounding dimensions, mesh integrity and correspondence. Do not infer the mapping of generic 3DS geometry filenames.
5. Only after comparison may a GLB be assigned as the renderer asset for a specific product revision.
6. Keep immutable source geometry separate from generated presentation imagery.

## Current transfer blocker

The Neon Sandbox bucket `hushoffice-cad-assets` exists, but the latest object listing was empty. The available Neon connector provides presigned URL creation and object listing, but no raw binary upload operation. The execution environment previously failed DNS resolution for the Neon storage endpoint. No file may be represented as imported or renderer-connected until a read-after-write hash check succeeds.
