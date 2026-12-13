import{getCatalogueSnapshot}from"../../lib/server/catalogue.js";import{getServerAuthContext}from"../../lib/server/auth-context.js";import{getRuntimeEnvironment,isOidcConfigured}from"../../lib/runtime-config.js";import{getAiProviderStatus}from"../../lib/server/openai-design-provider.js";import{DesignAgentStudio}from"../../components/design-agent-studio.js";import{ProposalReviewQueue}from"../../components/proposal-review-queue.js";
export const dynamic="force-dynamic";export const metadata={title:"AI Design Agent | HushOffice AI",robots:{index:false,follow:false}};
export default async function DesignAgentPage(){
 const environment=getRuntimeEnvironment(),snapshot=await getCatalogueSnapshot(),providerStatus=getAiProviderStatus();
 const authReady=isOidcConfigured(),context=authReady?await getServerAuthContext().catch(()=>({authenticated:false,roles:[]})):{authenticated:false,roles:[]};
 const authContext={authenticated:Boolean(context.authenticated),roles:context.roles||[]};
 return <><DesignAgentStudio snapshot={snapshot} providerStatus={providerStatus} environment={environment} authContext={authContext}/>
 {providerStatus.configured&&<p style={{maxWidth:1180,margin:"0 auto 18px",padding:"0 20px",color:"#66746d",fontSize:11}}>Tryb live przekazuje opis do OpenAI. Nie wpisuj danych osobowych ani poufnych. Ustawienie store=false nie zastępuje warunków retencji i przetwarzania danych po stronie dostawcy.</p>}
 <ProposalReviewQueue authContext={authContext}/></>;
}
