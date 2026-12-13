import{NextResponse}from"next/server";import{getRequestAuthContext,hasAnyRole}from"../../../../../lib/server/auth-context.js";import{parseCookies,requireCsrf}from"../../../../../lib/server/auth-cookies.js";import{getCatalogueSnapshot}from"../../../../../lib/server/catalogue.js";import{generateStructuredDesignProposal,getAiProviderStatus}from"../../../../../lib/server/openai-design-provider.js";import{evaluateDesignProposal}from"../../../../../lib/rules-engine.js";import{listDesignProposals,persistDesignProposal}from"../../../../../lib/server/design-proposal-store.js";import{createRateLimitHash}from"../../../../../lib/server/oidc.js";import{consumeAuthRateLimit}from"../../../../../lib/server/auth-store.js";
export const dynamic="force-dynamic";export const runtime="nodejs";
export async function GET(request){
 let context;try{context=await getRequestAuthContext(request);}catch{return NextResponse.json({status:"auth_context_unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});}
 if(!context.authenticated||!context.tenantId)return NextResponse.json({status:"unauthenticated_or_tenant_required"},{status:401,headers:{"Cache-Control":"no-store"}});
 if(!hasAnyRole(context,["tenant_admin","platform_admin","consultant","quality_reviewer"]))return NextResponse.json({status:"role_forbidden"},{status:403,headers:{"Cache-Control":"no-store"}});
 try{return NextResponse.json({proposals:await listDesignProposals({context})},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({status:"proposal_queue_unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});}
}
export async function POST(request){
 let context;try{context=await getRequestAuthContext(request);}catch{return NextResponse.json({status:"auth_context_unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});}
 if(!context.authenticated||!context.tenantId)return NextResponse.json({status:"unauthenticated_or_tenant_required"},{status:401,headers:{"Cache-Control":"no-store"}});
 if(!hasAnyRole(context,["tenant_admin","platform_admin","consultant","sales_consultant"]))return NextResponse.json({status:"role_forbidden"},{status:403,headers:{"Cache-Control":"no-store"}});
 if(!requireCsrf(request,parseCookies(request)))return NextResponse.json({status:"csrf_failed"},{status:403,headers:{"Cache-Control":"no-store"}});
 if(Number(request.headers.get("content-length")||0)>8192)return NextResponse.json({status:"payload_too_large"},{status:413});
 let body;try{body=await request.json();}catch{return NextResponse.json({status:"invalid_json"},{status:400});}
 const prompt=typeof body?.prompt==="string"?body.prompt.trim():"";if(prompt.length<3||prompt.length>4000)return NextResponse.json({status:"invalid_prompt"},{status:422});
 const locale=["pl","en","de","fr"].includes(body?.locale)?body.locale:"pl";
 if(!getAiProviderStatus().configured)return NextResponse.json({status:"ai_provider_not_configured"},{status:503,headers:{"Cache-Control":"no-store"}});
 const snapshot=await getCatalogueSnapshot();if(!snapshot.available)return NextResponse.json({status:"catalogue_unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
 if(!snapshot.product?.revision_id)return NextResponse.json({status:"product_revision_unavailable"},{status:409,headers:{"Cache-Control":"no-store"}});
 let allowed;try{allowed=await consumeAuthRateLimit(createRateLimitHash("ai-design:"+context.userId,process.env.AUTH_SESSION_SECRET||"missing"),15,3600);}catch{return NextResponse.json({status:"rate_limit_unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});}
 if(!allowed)return NextResponse.json({status:"rate_limited"},{status:429,headers:{"Cache-Control":"no-store"}});
 try{
  const generated=await generateStructuredDesignProposal({prompt,locale,product:snapshot.product,details:snapshot.details});
  const validation=evaluateDesignProposal({product:snapshot.product,details:snapshot.details,proposal:generated.proposal});
  const saved=await persistDesignProposal({context,prompt,proposal:generated.proposal,validation,provider:generated.provider,model:generated.model});
  return NextResponse.json({status:validation.status,...saved,proposal:generated.proposal,validation,provider:generated.provider,model:generated.model},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){
  const known=["AI_PROVIDER_NOT_CONFIGURED","AI_PROVIDER_RATE_LIMITED","AI_PROVIDER_AUTH_FAILED","AI_PROVIDER_REFUSAL","AI_PROVIDER_SCHEMA_INVALID","AI_PROVIDER_EMPTY_RESPONSE","AI_PROVIDER_UNAVAILABLE"],code=known.includes(error?.message)?error.message:"AI_PROPOSAL_FAILED";
  const status=code==="AI_PROVIDER_NOT_CONFIGURED"||code==="AI_PROVIDER_AUTH_FAILED"?503:code==="AI_PROVIDER_RATE_LIMITED"?429:code==="AI_PROVIDER_REFUSAL"?422:502;
  return NextResponse.json({status:code.toLowerCase(),code},{status,headers:{"Cache-Control":"no-store"}});
 }
}
