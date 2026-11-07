'use client';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls,Stars,useTexture} from '@react-three/drei';
import {Component, Suspense,useEffect,useRef,useState} from 'react';
import {Vector3,SRGBColorSpace} from 'three';
import type {OrbitControls as Controls} from 'three-stdlib';
import gsap from 'gsap';
type Props={selected:string|null;onSelect:(name:string)=>void;paused:boolean};
const locations=[{name:'Nigeria',lat:9.082,lng:8.6753},{name:'Germany',lat:51.1657,lng:10.4515}];
function point(lat:number,lng:number,r=1.025){const a=lat*Math.PI/180,b=lng*Math.PI/180;return new Vector3(r*Math.cos(a)*Math.cos(b),r*Math.sin(a),-r*Math.cos(a)*Math.sin(b))}
function Earth(){const map=useTexture('/textures/earth.jpg');map.colorSpace=SRGBColorSpace;return <mesh><sphereGeometry args={[1,64,48]}/><meshStandardMaterial map={map} roughness={.85}/></mesh>}
function Scene({selected,onSelect,paused}:Props){const {camera}=useThree(),controls=useRef<Controls>(null);const [reduce,setReduce]=useState(true);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduce(q.matches);change();q.addEventListener('change',change);return()=>q.removeEventListener('change',change)},[]);
 useEffect(()=>{const loc=locations.find(x=>x.name===selected);const dest=loc?point(loc.lat,loc.lng,2.05):new Vector3(3.1,1.1,2.1);const tween=gsap.to(camera.position,{x:dest.x,y:dest.y,z:dest.z,duration:reduce?0:1.6,ease:'power3.inOut',onUpdate:()=>controls.current?.update()});return()=>{tween.kill()}},[selected,camera,reduce]);
 return <><ambientLight intensity={1.1}/><directionalLight position={[4,3,5]} intensity={3}/><Suspense fallback={<mesh><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color="#173c64"/></mesh>}><Earth/></Suspense><mesh scale={1.035}><sphereGeometry args={[1,48,32]}/><meshBasicMaterial color="#609fff" transparent opacity={.08} depthWrite={false}/></mesh>{locations.map(l=><mesh key={l.name} position={point(l.lat,l.lng)} onClick={e=>{e.stopPropagation();onSelect(l.name)}}><sphereGeometry args={[selected === l.name ? 0.032 : 0.022,16,16]}/><meshBasicMaterial color={selected===l.name?'#d7ff79':'#ffffff'}/></mesh>)}<Stars radius={60} count={900} factor={2} fade/><OrbitControls ref={controls} enablePan={false} minDistance={1.45} maxDistance={5} autoRotate={!selected&&!paused&&!reduce} autoRotateSpeed={.35}/></>
}
class Boundary extends Component<{children:React.ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?<p role="status">3D is unavailable. Use the chapter buttons below to explore.</p>:this.props.children}}
export default function Globe(props:Props){return <Boundary><Canvas camera={{position:[3.1,1.1,2.1],fov:38}} dpr={[1,1.5]} fallback={<p>Use the chapter buttons below to explore.</p>} aria-label="Interactive Earth with Nigeria and Germany markers"><Scene {...props}/></Canvas></Boundary>}

