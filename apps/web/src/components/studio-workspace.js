"use client";
import {useEffect,useRef,useState} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {AnimatePresence,motion} from "motion/react";
import {gsap} from "gsap";
import styles from "./studio.module.css";
import {getDemoSceneDescriptor,validateStudioOperation} from "./studio-guardrails.js";
const StudioScene=dynamic(()=>import("./studio-scene.js").then(module=>module.StudioScene),{ssr:false,loading:()=> <div className={styles.sceneLoading}>Preparing interactive scene…</div>});
const FINISHES=[{id:"forest",label:"Forest",code:"DEMO-01",color:"#244c43"},{id:"stone",label:"Stone",code:"DEMO-02",color:"#b7b9b1"},{id:"ocean",label:"Ocean",code:"DEMO-03",color:"#47788a"},{id:"graphite",label:"Graphite",code:"DEMO-04",color:"#343a3a"}];
function getSpeechRecognition(){if(typeof window==="undefined")return null;const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;return Speech?new Speech():null;}
export function StudioWorkspace({environment="unknown"}){
 const rootRef=useRef(null),recognitionRef=useRef(null);
 const [finish,setFinish]=useState("forest"),[view,setView]=useState("exterior"),[activePanel,setActivePanel]=useState("materials");
 const [prompt,setPrompt]=useState("Zaproponuj spokojne, naturalne wnętrze do pracy dla dwóch osób. Nie zmieniaj konstrukcji ani wymiarów.");
 const [locale,setLocale]=useState("pl"),[review,setReview]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[listening,setListening]=useState(false),[voiceMessage,setVoiceMessage]=useState("");
 const descriptor=getDemoSceneDescriptor(),selectedFinish=FINISHES.find(item=>item.id===finish)||FINISHES[0];
 useEffect(()=>{const context=gsap.context(()=>{gsap.fromTo(".studio-reveal",{opacity:0,y:12},{opacity:1,y:0,duration:.55,stagger:.07,ease:"power2.out",clearProps:"all"});gsap.fromTo(".studio-nav-item",{opacity:0,x:-8},{opacity:1,x:0,duration:.35,stagger:.045,delay:.12,ease:"power2.out",clearProps:"all"});},rootRef);return()=>context.revert();},[]);
 useEffect(()=>()=>{recognitionRef.current?.stop?.();},[]);
 function changeFinish(next){if(validateStudioOperation({operation:"set_material_preview",target_code:"upholstery"}).allowed)setFinish(next);}
 function startVoiceInput(){
  const recognition=getSpeechRecognition();if(!recognition){setVoiceMessage("Dyktowanie nie jest obsługiwane w tej przeglądarce. Możesz użyć pola tekstowego.");return;}
  recognition.lang=locale==="pl"?"pl-PL":locale==="de"?"de-DE":locale==="fr"?"fr-FR":"en-US";recognition.interimResults=true;recognition.continuous=false;
  recognition.onresult=event=>{const transcript=Array.from(event.results).map(item=>item[0]?.transcript||"").join(" ");if(transcript)setPrompt(current=>current.trim()?current.trim()+" "+transcript:transcript);};
  recognition.onerror=event=>setVoiceMessage("Dyktowanie zakończone: "+event.error);recognition.onend=()=>setListening(false);recognitionRef.current=recognition;setVoiceMessage("Przeglądarka może poprosić o dostęp do mikrofonu.");setListening(true);try{recognition.start();}catch{setListening(false);setVoiceMessage("Nie udało się uruchomić mikrofonu.");}
 }
 async function runReview(){
  setBusy(true);setError("");setReview(null);
  try{const response=await fetch("/api/v1/design/proposals/simulate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,locale})});const payload=await response.json();if(!response.ok)throw new Error(payload.status||"simulation_unavailable");setReview(payload);}
  catch(caught){setError(caught.message||"simulation_unavailable");}finally{setBusy(false);}
 }
 return <main className={styles.app} ref={rootRef}>
  <header className={styles.topbar}>
   <Link href="/" className={styles.brand} aria-label="HushOffice home"><span className={styles.brandMark}>HO</span><span><small>HUSHOFFICE AI</small><strong>Visual Studio</strong></span></Link>
   <div className={styles.topbarCenter}><span className={styles.productCrumb}>STUDIO / PRODUCT WORKSPACE</span><span className={styles.demoBadge}>DEMO GEOMETRY</span></div>
   <div className={styles.topbarActions}><span className={styles.environment}>{String(environment).toUpperCase()}</span><Link className={styles.textLink} href="/design-agent">AI Design Agent <span aria-hidden="true">↗</span></Link><button className={styles.disabledAction} type="button" disabled title="Zapisywanie wymaga odrębnego, zatwierdzonego workflow">Save draft</button></div>
  </header>
  <div className={styles.workspace}>
   <aside className={styles.sidebar}>
    <div className={styles.sideLabel}>WORKSPACE</div>
    <button className={styles.navItem+" studio-nav-item "+styles.navActive} type="button"><span>◫</span> 3D Configurator</button>
    <Link className={styles.navItem+" studio-nav-item"} href="/design-agent"><span>✳</span> AI Design Agent</Link>
    <Link className={styles.navItem+" studio-nav-item"} href="/catalogue"><span>▤</span> Product Intelligence</Link>
    <Link className={styles.navItem+" studio-nav-item"} href="/workspace"><span>◷</span> Consultant Workspace</Link>
    <div className={styles.sideDivider}/><div className={styles.sideLabel}>SCENE STATUS</div>
    <div className={styles.sideMetric}><span className={styles.metricDot}/> Local scene loaded</div>
    <div className={styles.sideMetric}><span className={styles.metricDotMuted}/> CAD source unavailable</div>
    <div className={styles.sideMetric}><span className={styles.metricDotMuted}/> Renderer worker offline</div>
    <div className={styles.sidebarFooter}><span>HO-3D-01</span><small>Preview build · no persistence</small></div>
   </aside>
   <section className={styles.mainColumn}>
    <div className={styles.pageHeading+" studio-reveal"}><div><p className={styles.kicker}>PRODUCT VISUALIZATION / HUSHFREE M</p><h1>Design your workspace.</h1><p>Configure the visual direction, inspect the concept and validate requests before review.</p></div><div className={styles.headingMeta}><span>MODEL</span><strong>HUSHFREE M</strong><small>Draft catalogue · not certified</small></div></div>
    <section className={styles.viewportCard+" studio-reveal"} aria-label="3D product viewport">
     <div className={styles.viewportHeader}><div><span className={styles.viewportEyebrow}>LIVE VIEWPORT</span><strong>Hushfree M / Concept scene</strong></div><div className={styles.viewSwitch}><button type="button" className={view==="exterior"?styles.viewSelected:""} onClick={()=>setView("exterior")}>Exterior</button><button type="button" className={view==="interior"?styles.viewSelected:""} onClick={()=>setView("interior")}>Interior</button></div></div>
     <div className={styles.sceneWrap} data-testid="studio-viewport"><StudioScene finish={finish} view={view}/><div className={styles.sceneOverlay}><span className={styles.sceneLiveDot}/> INTERACTIVE 3D / WEBGL</div><div className={styles.sceneDisclaimer}>ILLUSTRATIVE GEOMETRY · NOT MANUFACTURER CAD</div><div className={styles.sceneControls}><span>Drag to orbit</span><span>Scroll to zoom</span><span>Right click to pan</span></div></div>
     <div className={styles.viewportFooter}><div><span>VISUAL FINISH</span><strong>{selectedFinish.label}</strong></div><div><span>GEOMETRY</span><strong>Protected / demo only</strong></div><div><span>SCENE SOURCE</span><strong>Procedural preview</strong></div></div>
    </section>
    <section className={styles.aiPanel+" studio-reveal"}>
     <div className={styles.aiHeading}><div><p className={styles.kicker}>DESIGN INTELLIGENCE</p><h2>Describe the experience you want.</h2></div><span className={styles.aiStatus}>RULES FIRST</span></div>
     <div className={styles.promptTools}><label className={styles.srOnly} htmlFor="studio-prompt">Design request</label><textarea id="studio-prompt" value={prompt} maxLength={4000} onChange={event=>setPrompt(event.target.value)}/>
      <div className={styles.promptActions}><div className={styles.voiceGroup}><select aria-label="Language" value={locale} onChange={event=>setLocale(event.target.value)}><option value="pl">PL</option><option value="en">EN</option><option value="de">DE</option><option value="fr">FR</option></select><button type="button" onClick={startVoiceInput} className={listening?styles.voiceActive:styles.voiceButton}>{listening?"Listening…":"Mic / dictate"}</button></div><button type="button" className={styles.reviewButton} disabled={busy||prompt.trim().length<3} onClick={runReview}>{busy?"Validating…":"Validate request"} <span aria-hidden="true">↗</span></button></div>
      {voiceMessage&&<p className={styles.inlineHint} role="status">{voiceMessage}</p>}{error&&<p className={styles.errorMessage} role="alert">Review unavailable: {error}. The current workspace remains in demo mode.</p>}
     </div>
     <AnimatePresence>{review&&<motion.div className={styles.reviewResult} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}>
      <div className={styles.reviewResultTop}><strong>Rules Engine result</strong><span className={styles.reviewStatus}>{review.validation?.status||"REVIEW_REQUIRED"}</span></div><p>{review.proposal?.summary||"The request was evaluated against the current Sandbox catalogue."}</p>
      <ul>{(review.validation?.evidence||[]).slice(0,4).map(item=><li key={item.code}><b>{item.code}</b><span>{item.message}</span></li>)}</ul>
      <div className={styles.reviewFoot}>DETERMINISTIC SANDBOX SIMULATION · NO DATABASE WRITE · NO GEOMETRY MUTATION</div><Link href="/design-agent" className={styles.reviewLink}>Open AI Design Agent and approval queue ↗</Link>
     </motion.div>}</AnimatePresence>
    </section>
   </section>
   <aside className={styles.inspector}>
    <div className={styles.inspectorHeader}><div><p className={styles.kicker}>PROPERTIES</p><h2>Scene inspector</h2></div><span className={styles.inspectorDots}>•••</span></div>
    <div className={styles.inspectorTabs}><button type="button" className={activePanel==="materials"?styles.tabActive:""} onClick={()=>setActivePanel("materials")}>Materials</button><button type="button" className={activePanel==="lighting"?styles.tabActive:""} onClick={()=>setActivePanel("lighting")}>Lighting</button><button type="button" className={activePanel==="info"?styles.tabActive:""} onClick={()=>setActivePanel("info")}>Info</button></div>
    {activePanel==="materials"&&<div className={styles.inspectorBody}><div className={styles.propertyTitle}>Visual finish <span>DEMO PRESET</span></div><div className={styles.swatches}>{FINISHES.map(item=><button key={item.id} type="button" aria-label={item.label+" finish"} aria-pressed={finish===item.id} className={finish===item.id?styles.swatchSelected:styles.swatch} style={{"--swatch":item.color}} onClick={()=>changeFinish(item.id)}><span/></button>)}</div><div className={styles.finishDetails}><strong>{selectedFinish.label}</strong><span>{selectedFinish.code}</span></div><p className={styles.propertyNote}>These presets affect only the illustrative browser scene. They are not manufacturer-approved finishes or orderable catalogue options.</p><div className={styles.propertyDivider}/><div className={styles.propertyTitle}>Scene composition <span>LOCKED</span></div><div className={styles.lockedRow}><span>Enclosure</span><b>Protected</b></div><div className={styles.lockedRow}><span>Door & glazing</span><b>Protected</b></div><div className={styles.lockedRow}><span>Dimensions</span><b>Protected</b></div><div className={styles.propertyNote}>Geometry editing is intentionally unavailable in HO-3D-01.</div></div>}
    {activePanel==="lighting"&&<div className={styles.inspectorBody}><div className={styles.propertyTitle}>Lighting preset <span>LOCAL VIEW</span></div><div className={styles.lightCard}><span className={styles.lightIcon}>☼</span><div><strong>Soft studio</strong><small>Ambient + key + fill</small></div><span className={styles.activePill}>ACTIVE</span></div><div className={styles.lightCard}><span className={styles.lightIcon}>◐</span><div><strong>Neutral daylight</strong><small>Concept-only preset</small></div></div><div className={styles.lightCard}><span className={styles.lightIcon}>◑</span><div><strong>Warm interior</strong><small>Concept-only preset</small></div></div><p className={styles.propertyNote}>Lighting controls are local presentation presets. They do not change product specifications.</p></div>}
    {activePanel==="info"&&<div className={styles.inspectorBody}><div className={styles.propertyTitle}>Asset provenance <span>STATUS</span></div><div className={styles.lockedRow}><span>Scene geometry</span><b>Illustrative</b></div><div className={styles.lockedRow}><span>Manufacturer CAD</span><b>Not supplied</b></div><div className={styles.lockedRow}><span>Usage rights</span><b>Unverified</b></div><div className={styles.lockedRow}><span>Persistence</span><b>Disabled</b></div><div className={styles.propertyNote}>The scene descriptor is {descriptor.geometryClass}. No manufacturer certification is implied.</div></div>}
    <div className={styles.inspectorBottom}><span className={styles.inspectorLock}>◈</span><div><strong>Protected geometry layer</strong><small>AI cannot alter structural interfaces.</small></div><span className={styles.guardrailTag}>ACTIVE</span></div>
   </aside>
  </div>
  <footer className={styles.footer}><span>HUSHOFFICE AI VISUAL STUDIO · HO-3D-01</span><span>AI proposes · Rules validate · Human approves · Geometry remains protected</span></footer>
 </main>;
}
