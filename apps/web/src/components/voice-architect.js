"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import styles from "./voice-architect.module.css";

const EXAMPLES=[
 "Czarna budka hushHybrid z wnętrzem z naturalnego dębu",
 "Budka hushfree.L w spokojnym, szałwiowym wykończeniu",
 "Przygotuj jasną, minimalistyczną koncepcję do pracy dla dwóch osób"
];
function Speech(){return typeof window!=="undefined"?(window.SpeechRecognition||window.webkitSpeechRecognition):null;}
export function VoiceArchitect(){
 const recognition=useRef(null),[state,setState]=useState("ready"),[transcript,setTranscript]=useState("„Powiedz np.: Skonfiguruj czarną budkę hushHybrid z dębowym wnętrzem”"),[prompt,setPrompt]=useState(""),[result,setResult]=useState(null),[error,setError]=useState(""),[locale,setLocale]=useState("pl-PL");
 const listening=state==="listening";
 useEffect(()=>()=>{try{recognition.current?.stop?.()}catch{}},[]);
 function speak(text){if(!("speechSynthesis" in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang=locale;window.speechSynthesis.speak(utterance);}
 function start(){const Ctor=Speech();if(!Ctor){setError("Ta przeglądarka nie obsługuje rozpoznawania mowy. Wpisz polecenie tekstowo.");return;}setError("");const rec=new Ctor();rec.lang=locale;rec.interimResults=true;rec.continuous=false;rec.onresult=e=>{const value=Array.from(e.results).map(x=>x[0]?.transcript||"").join(" ");setTranscript(value);if(e.results[e.results.length-1]?.isFinal)setPrompt(value);};rec.onerror=e=>{setError("Rozpoznawanie mowy: "+e.error);setState("ready")};rec.onend=()=>setState("ready");recognition.current=rec;setState("listening");setTranscript("Słucham. Opisz produkt i oczekiwane zmiany.");try{rec.start()}catch{setState("ready");setError("Nie udało się uruchomić mikrofonu.")}}
 function stop(){try{recognition.current?.stop()}catch{}setState("ready")}
 async function submit(value=prompt){const text=value.trim();if(text.length<3)return;setPrompt(text);setTranscript("Analizuję polecenie i sprawdzam je z regułami projektu.");setState("processing");setError("");setResult(null);try{const response=await fetch("/api/v1/design/proposals/simulate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:text,locale:locale.slice(0,2)})});const data=await response.json();if(!response.ok)throw new Error(data.status||"simulation_unavailable");setResult(data);setState("response");const summary=data.proposal?.summary||"Polecenie zostało ocenione. Otwórz Studio, aby kontynuować konfigurację.";setTranscript(summary);speak(summary)}catch(e){setState("ready");setError("Nie udało się wykonać symulacji: "+(e.message||"błąd usługi"));setTranscript("Polecenie pozostało lokalne. Możesz spróbować ponownie lub przejść do Studio.")}}
 function demo(){const phrase=EXAMPLES[0];setPrompt(phrase);setTranscript(phrase);setState("processing");setTimeout(()=>{setState("ready");setTranscript("Przykładowa komenda została wstawiona. Wyślij ją do walidacji.");},450)}
 const bars=[44,152,114,74,26];
 return <main className={styles.screen}>
  <header className={styles.top}><div className={styles.brandline}><i/> <span>HUSHOFFICE VOICE ARCHITECT AI</span></div><Link href="/studio" className={styles.skip}>Przejdź bezpośrednio do Studia 3D <b>↗</b></Link></header>
  <section className={styles.center}>
   <div className={styles.logo}>
    <div className={styles.glow}/>
    <div className={styles.bars} aria-label="Hushoffice voice synthesizer logo">{bars.map((h,i)=><span key={i} style={{height:h+"px","--i":i}} className={listening||state==="processing"?styles.activeBar:styles.bar}/>)}</div>
    <div className={styles.wordmark}>hushoffice</div>
   </div>
   <div className={styles.statusWrap}><div className={styles.status}><i className={listening?styles.live:state==="processing"?styles.busy:styles.dot}/>{state==="ready"?"Gotowy do rozmowy głosowej":state==="listening"?"Nasłuchiwanie":state==="processing"?"Przetwarzanie polecenia":"Odpowiedź asystenta"}</div><p aria-live="polite">{transcript}</p></div>
   <div className={styles.controls}>
    <button className={styles.primary} onClick={listening?stop:start}><span>{listening?"■":"🎙"}</span>{listening?"Zakończ nasłuchiwanie":"Rozpocznij rozmowę głosową"}</button>
    <button className={styles.secondary} onClick={()=>speak("HushOffice Voice Architect. Test syntezatora mowy.")}>◖ Test syntezatora mowy</button>
    {result&&<Link className={styles.open3d} href="/studio">Otwórz wynik w 3D ↗</Link>}
   </div>
   <div className={styles.promptBox}><label htmlFor="voice-prompt">LUB WPISZ POLECENIE</label><textarea id="voice-prompt" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Opisz produkt, materiały i oczekiwaną atmosferę..." maxLength={4000}/><div className={styles.promptFoot}><select aria-label="Język" value={locale} onChange={e=>setLocale(e.target.value)}><option value="pl-PL">Polski</option><option value="en-US">English</option><option value="de-DE">Deutsch</option><option value="fr-FR">Français</option></select><button disabled={prompt.trim().length<3||state==="processing"} onClick={()=>submit()}>Waliduj polecenie ↗</button></div></div>
   {error&&<p className={styles.error} role="alert">{error}</p>}
   {result&&<div className={styles.result}><b>Wynik Rules Engine: {result.validation?.status||"REVIEW_REQUIRED"}</b><p>{result.proposal?.summary||"Symulacja zakończona. Wymagana kontrola w AI Design Agent."}</p><small>DETERMINISTIC SANDBOX SIMULATION · NO GEOMETRY MUTATION · HUMAN APPROVAL REQUIRED</small></div>}
  </section>
  <footer className={styles.bottom}><span>PRZYKŁADOWE KOMENDY GŁOSOWE</span><div>{EXAMPLES.map(x=><button key={x} onClick={()=>{setPrompt(x);setTranscript(x)}}>„{x}”</button>)}</div><small>Rozpoznawanie i synteza mowy działają w przeglądarce. Polecenia są walidowane w Sandbox, nie zmieniają automatycznie geometrii ani katalogu.</small></footer>
 </main>;
}
