import{NextResponse}from"next/server";import{getRequestAuthContext,hasAnyRole}from"../../../../../../../lib/server/auth-context.js";import{parseCookies,requireCsrf}from"../../../../../../../lib/server/auth-cookies.js";import{decideDesignProposal}from"../../../../../../../lib/server/design-proposal-store.js";
export const dynamic="force-dynamic";export const runtime="nodejs";
export async function POST(request,{params}){
 let context;try{context=await getRequestAuthContext(request);}catch{return NextResponse.json({status:"auth_context_unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});}
 if(!context.authenticated||!context.tenantId)return NextResponse.json({status:"unauthenticated_or_tenant_required"},{status:401,headers:{"Cache-Control":"no-store"}});
 if(!hasAnyRole(context,["tenant_admin","platform_admin","consultant","quality_reviewer"]))return NextResponse.json({status:"role_forbidden"},{status:403,headers:{"Cache-Control":"no-store"}});
 if(!requireCsrf(request,parseCookies(request)))return NextResponse.json({status:"csrf_failed"},{status:403,headers:{"Cache-Control":"no-store"}});
 let body;try{body=await request.json();}catch{return NextResponse.json({status:"invalid_json"},{status:400});}
 const decision=body?.decision;if(!["approved","rejected","changes_requested"].includes(decision))return NextResponse.json({status:"invalid_decision"},{status:422});
 const reason=typeof body?.reason==="string"?body.reason.trim().slice(0,1000):null,{proposalId}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(proposalId))return NextResponse.json({status:"invalid_proposal_id"},{status:400});
 try{const result=await decideDesignProposal({context,proposalId,decision,reason});
 if(result.status==="not_found")return NextResponse.json(result,{status:404,headers:{"Cache-Control":"no-store"}});
 if(["approval_blocked_by_rules","proposal_closed"].includes(result.status))return NextResponse.json(result,{status:409,headers:{"Cache-Control":"no-store"}});
 if(result.status!=="decision_recorded")return NextResponse.json(result,{status:409,headers:{"Cache-Control":"no-store"}});
 return NextResponse.json(result,{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({status:"decision_failed"},{status:503,headers:{"Cache-Control":"no-store"}});}
}
