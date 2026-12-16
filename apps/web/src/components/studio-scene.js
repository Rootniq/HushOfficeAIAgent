"use client";
import {Canvas} from "@react-three/fiber";
import {ContactShadows,OrbitControls} from "@react-three/drei";
import {Suspense} from "react";
const FINISHES={forest:"#244c43",stone:"#b7b9b1",ocean:"#47788a",graphite:"#343a3a"};
function BoothModel({finish}){
 const panel=FINISHES[finish]||FINISHES.forest;
 return <group position={[0,-.02,0]}>
  <mesh position={[0,.08,0]} castShadow receiveShadow><boxGeometry args={[3.5,.16,2.7]}/><meshStandardMaterial color="#b9b7ac" roughness={.78}/></mesh>
  <mesh position={[0,2.5,0]} castShadow><boxGeometry args={[3.38,.18,2.58]}/><meshStandardMaterial color="#d5d4cb" roughness={.62}/></mesh>
  <mesh position={[-1.62,1.32,0]} castShadow receiveShadow><boxGeometry args={[.16,2.5,2.55]}/><meshStandardMaterial color={panel} roughness={.72}/></mesh>
  <mesh position={[1.62,1.32,0]} castShadow receiveShadow><boxGeometry args={[.16,2.5,2.55]}/><meshStandardMaterial color={panel} roughness={.72}/></mesh>
  <mesh position={[0,1.32,-1.2]} castShadow receiveShadow><boxGeometry args={[3.12,2.5,.14]}/><meshStandardMaterial color={panel} roughness={.78}/></mesh>
  <mesh position={[-.75,1.32,1.23]}><boxGeometry args={[1.52,2.38,.035]}/><meshPhysicalMaterial color="#b7d2d3" roughness={.08} metalness={.04} transmission={.22} transparent opacity={.32}/></mesh>
  <mesh position={[.82,1.32,1.23]}><boxGeometry args={[1.38,2.38,.035]}/><meshPhysicalMaterial color="#b7d2d3" roughness={.08} metalness={.04} transmission={.22} transparent opacity={.25}/></mesh>
  <mesh position={[.05,.64,-.82]} castShadow><boxGeometry args={[2.1,.82,.54]}/><meshStandardMaterial color="#477b82" roughness={.9}/></mesh>
  <mesh position={[.05,1.12,-.82]} castShadow><boxGeometry args={[2.1,.13,.56]}/><meshStandardMaterial color="#5c8c91" roughness={.88}/></mesh>
  <mesh position={[.05,1.18,.05]} castShadow><boxGeometry args={[1.45,.08,.72]}/><meshStandardMaterial color="#d8d0bd" roughness={.42}/></mesh>
  <mesh position={[.05,.72,.05]}><boxGeometry args={[.08,.84,.08]}/><meshStandardMaterial color="#777c76" metalness={.72} roughness={.3}/></mesh>
  <mesh position={[.05,1.62,-1.105]} castShadow><boxGeometry args={[.82,.48,.08]}/><meshStandardMaterial color="#202b2a" roughness={.28} metalness={.35}/></mesh>
  <mesh position={[.05,1.62,-1.055]}><boxGeometry args={[.72,.38,.018]}/><meshStandardMaterial color="#73999a" emissive="#244c4a" emissiveIntensity={.18} roughness={.22}/></mesh>
 </group>;
}
export function StudioScene({finish="forest",view="exterior"}){
 return <Canvas shadows dpr={[1,1.5]} camera={{position:[5.4,3.8,6.3],fov:34,near:.1,far:100}} gl={{antialias:true,alpha:false,powerPreference:"high-performance"}} fallback={<div className="studio-scene-fallback">WebGL jest niedostępny w tej przeglądarce. Użyj statycznego podglądu HTML.</div>} onCreated={({gl})=>gl.setClearColor("#111b19",1)}>
  <Suspense fallback={null}><ambientLight intensity={1.05}/><directionalLight position={[5,8,5]} intensity={2.2} castShadow shadow-mapSize={[1024,1024]}/><spotLight position={[-4,6,1]} intensity={1.2} angle={.5} penumbra={.6}/><pointLight position={[0,2.2,-.7]} intensity={.55} color="#c2e0d1"/>
   <BoothModel finish={finish}/><mesh rotation={[-Math.PI/2,0,0]} position={[0,-.015,0]} receiveShadow><planeGeometry args={[30,30]}/><meshStandardMaterial color="#111b19" roughness={.92}/></mesh><gridHelper args={[18,36,"#344b44","#263a34"]} position={[0,.005,0]}/><ContactShadows position={[0,.01,0]} opacity={.42} scale={9} blur={2.8} far={4}/>
   <OrbitControls makeDefault target={view==="interior"?[0,1.25,0]:[0,1.2,0]} enableDamping dampingFactor={.08} minDistance={4.2} maxDistance={10} maxPolarAngle={Math.PI/2.02}/>
  </Suspense>
 </Canvas>;
}
