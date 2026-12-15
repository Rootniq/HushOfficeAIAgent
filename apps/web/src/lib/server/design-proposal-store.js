import"server-only";import{randomUUID,createHash}from"node:crypto";import{getSqlClient}from"./database.js";import{runTenantQueries}from"./auth-store.js";
export async function persistDesignProposal({context,prompt,proposal,validation,provider,model}){
 const configurationId=randomUUID(),proposalId=randomUUID(),promptHash=createHash("sha256").update(prompt,"utf8").digest("hex");
 const options={summary:proposal.summary,requested_options:proposal.requested_options,component_operations:proposal.component_operations,rule_versions:validation.ruleVersions};
 const storedProposal={...proposal,validation,provider,model},sql=getSqlClient();
 await runTenantQueries(context,[
 sql.query("insert into configurations (id, tenant_id, session_id, product_revision_id, configuration_version, options, state, created_by) values ($1,$2,null,$3,1,$4::jsonb,$5,$6)",[configurationId,context.tenantId,validation.productRevisionId,JSON.stringify(options),validation.status==="PASS"?"validated":validation.status==="REJECTED"?"rejected":"review_required",context.userId]),
 sql.query("insert into design_proposals (id, tenant_id, configuration_id, provider, model, prompt_hash, proposal, assumptions, status, explanation) values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10)",[proposalId,context.tenantId,configurationId,provider,model,promptHash,JSON.stringify(storedProposal),JSON.stringify(proposal.assumptions),validation.status==="PASS"?"validated":validation.status==="REJECTED"?"rejected":"review_required",proposal.summary])
 ]);
 return{proposalId,configurationId};
}
export async function listDesignProposals({context}){
 const sql=getSqlClient();const[rows]=await runTenantQueries(context,[sql.query(`select dp.id,dp.configuration_id,dp.proposal,dp.status,dp.explanation,dp.created_at,
 last_event.decision as last_decision,last_event.reason as last_decision_reason,last_event.created_at as last_decision_at
 from design_proposals dp left join lateral(select ae.decision,ae.reason,ae.created_at from approval_events ae
 where ae.tenant_id=dp.tenant_id and ae.configuration_id=dp.configuration_id order by ae.created_at desc limit 1)last_event on true
 where dp.tenant_id=$1 order by dp.created_at desc limit 50`,[context.tenantId])]);return rows||[];
}
export async function decideDesignProposal({context,proposalId,decision,reason}){
 const sql=getSqlClient();const[rows]=await runTenantQueries(context,[sql.query("select id,configuration_id,proposal,status from design_proposals where id=$1 and tenant_id=$2 limit 1",[proposalId,context.tenantId])]);
 const current=rows?.[0];if(!current)return{status:"not_found"};if(["accepted","rejected"].includes(current.status))return{status:"proposal_closed"};
 const validationStatus=current.proposal?.validation?.status||"REVIEW_REQUIRED";if(decision==="approved"&&(validationStatus!=="PASS"||current.status!=="validated"))return{status:"approval_blocked_by_rules",validationStatus};
 const nextProposalStatus=decision==="approved"?"accepted":decision==="rejected"?"rejected":"review_required",nextConfigurationState=decision==="approved"?"approved":decision==="rejected"?"rejected":"review_required";
 const result=await runTenantQueries(context,[sql.query(`with updated as(
 update design_proposals set status=$3 where id=$1 and tenant_id=$2 and status not in('accepted','rejected')
 and($4<>'approved' or(status='validated' and proposal->'validation'->>'status'='PASS'))returning configuration_id
 ),configuration_updated as(update configurations set state=$5 where id in(select configuration_id from updated)and tenant_id=$2 returning id)
 insert into approval_events(tenant_id,configuration_id,actor_user_id,decision,reason)select $2,id,$6,$4,$7 from configuration_updated returning configuration_id`,
 [proposalId,context.tenantId,nextProposalStatus,decision,nextConfigurationState,context.userId,reason||null])]);
 if(!result[0]?.length)return{status:"decision_not_applied"};return{status:"decision_recorded",configurationId:current.configuration_id,decision};
}
