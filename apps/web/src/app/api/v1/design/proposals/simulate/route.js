import{NextResponse}from"next/server";import{getRuntimeEnvironment}from"../../../../../../lib/runtime-config.js";import{getCatalogueSnapshot}from"../../../../../../lib/server/catalogue.js";import{createDemoDesignProposal}from"../../../../../../lib/demo-design-proposal.js";import{evaluateDesignProposal}from"../../../../../../lib/rules-engine.js";
export const dynamic="force-dynamic";export const runtime="nodejs";
export async function POST(request){
 if(getRuntimeEnvironment()!=="sandbox")return NextResponse.json({status:"demo_disabled"},{status:404,headers:{"Cache-Control":"no-store"}});
 if(Number(request.headers.get("content-length")||0)>8192)return NextResponse.json({status:"payload_too_large"},{status:413});
 let body;try{body=await request.json();}catch{return NextResponse.json({status:"invalid_json"},{status:400});}
 const prompt=typeof body?.prompt==="string"?body.prompt.trim():"";if(prompt.length<3||prompt.length>4000)return NextResponse.json({status:"invalid_prompt"},{status:422,headers:{"Cache-Control":"no-store"}});
 const locale=["pl","en","de","fr"].includes(body?.locale)?body.locale:"pl",snapshot=await getCatalogueSnapshot();
 if(!snapshot.available)return NextResponse.json({status:"catalogue_unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
 if(!snapshot.product?.revision_id)return NextResponse.json({status:"product_revision_unavailable"},{status:409,headers:{"Cache-Control":"no-store"}});
 try{const proposal=createDemoDesignProposal({prompt,locale}),validation=evaluateDesignProposal({product:snapshot.product,details:snapshot.details,proposal});return NextResponse.json({mode:"demo",provider:"deterministic-demo",persistence:"none",renderer:"disabled",proposal,validation},{headers:{"Cache-Control":"no-store"}});}
 catch{return NextResponse.json({status:"proposal_simulation_failed"},{status:503,headers:{"Cache-Control":"no-store"}});}
}
