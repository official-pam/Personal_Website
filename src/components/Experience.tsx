'use client';

import Link from 'next/link';
import Image from 'next/image';
import {useEffect,useRef,useState} from 'react';
import SocialLinks from './SocialLinks';
import MechanicalStudy from './MechanicalStudy';
import CinematicCoupe from './CinematicCoupe';
import WorldClass,{LiveDetails} from './WorldClass';
import type {GithubRepo} from '../lib/github-activity';
import {playLanding,playTick,playWhoosh,restoreSoundPreference,setSoundEnabled,updateHum} from './soft-sound';

type Locale='en'|'de';
type ChatMessage={role:'user'|'assistant';content:string};
const copy={
 en:{
  nav:['Point of view','Selected work','Experience','Beyond'],
  eyebrow:'MECHATRONICS ENGINEERING · ARTIFICIAL INTELLIGENCE · CREATIVE WORK',
  name:'John Pam',surname:'Emmanuel',position:'Engineering intelligent systems. Building ideas into reality.',
  descriptor:'Final-year Mechatronics Engineering student at FUT Minna (500 level) and ML/AI engineer. PTDF scholar. I lead the machine-learning work on a pipeline leak-detection robot and build RAG and computer-vision systems.',
  work:'View my work',about:'Get to know me',scroll:'SCROLL TO BEGIN',portrait:'PORTRAIT / OWNER-SUPPLIED PHOTOGRAPH',index:'INDEPENDENT ENGINEER & CREATIVE · NIGERIA',
  beyond:'Beyond the interface',beyondText:'The mind behind the machines.',
  manifesto:'Machines that\nlisten, see, decide.',manifestoText:'My final-year project teaches a robot to hear a pipeline leak and work out where it is. My rover work teaches a machine to spot crop disease early. Different problems, same discipline: sensors in, evidence out, decisions a person can trust.',
  engineering:'Sensors in.\nEvidence out.',systems:'What I actually do',engineeringCopy:'Acoustic sensing and localisation, computer vision, RAG pipelines and the full-stack apps that put them in front of people. Each discipline below is one I have shipped or am building with now.',
  disciplines:['Mechatronics engineering','Machine learning & AI','Computer vision','Full stack app development','Intelligent systems','Product development'],
  visualResearch:'VISUAL RESEARCH · INDUSTRIAL FORMS',visualResearchNote:'Stock reference images for the visual language. They do not depict my projects or workplaces.',
  imageLabels:['Industrial robot arm','Robotic welding','Precision robotics','Automated production','Humanoid robotics','Workshop systems','Industrial processes','Automation in motion'],
  workEyebrow:'A SELECTION OF WORK · 01—06',workTitle:'Work, with\nthe receipts.',workCopy:'Real projects, my exact role in each, and what is live versus still being built. No invented numbers.',
  caseNote:'Academic Success was built for my community. It reflects my belief that technology should support people around me.',githubTitle:'RECENTLY SHIPPED ON GITHUB',githubNote:'Public repositories, refreshed daily from GitHub.',backToTop:'BACK TO TOP',pickerLabel:'Pick a character',pickerAuto:'AUTO',pickerFace:'FACE',pickerRobot:'ROBOT',pickerTwin:'TWIN',
  projectLinkLabel:'Open project',
  projects:['PipeSpider — Pipeline Leak Detection','Agricultural Rover','Academic Success','Selective Smart Surveillance','Meta Market Assistant','Aqualife'],
  journey:'A documentary timeline',journeyTitle:'Where I have\nactually been.',journeyCopy:'Education and internships, with dates. Everything here is verifiable on my LinkedIn and GitHub.',
  education:'EDUCATION',experience:'EXPERIENCE',
  institutions:['Federal University of Technology, Minna','National Centre for Artificial Intelligence and Robotics','Jam-Forte','Green Commodity Stores and Investments','Nous-Allons','MoP-the-market'],
  beyondTitle:'There is more to\nbuilding than code.',beyondCopy:'The things I return to outside the workbench are part of how I see the work itself: rhythm, teamwork, storytelling and the courage to begin.',
  interests:['Football','Music · singing · rap','Content creation','Entrepreneurship','Leadership & collaboration'],
  twinLabel:'PRIVATE KNOWLEDGE. PUBLIC CONVERSATION.',twinTitle:'Meet the mind\nbehind the work.',twinCopy:'An AI representation grounded in my verified professional profile. Ask about the work, the ideas, or what I am building toward.',
  twinAI:'AI TWIN · NOT JOHN PAM',twinDisclosure:'AI-generated replies can be mistaken. It can discuss the profile and answer general questions, but it will not guess personal facts.',twinPrompt:'Ask me anything',send:'Send',twinPlaceholder:'Ask about my work, apps, or anything else…',
  answer:'Hi, I’m the AI Twin for official_pam. Ask me about John’s work, full stack app building, or the projects here. I can also help with general questions.',twinUnavailable:'The AI Twin is not connected yet. Please try again later.',twinBusy:'Thinking…',listen:'Listen',speaking:'Speaking…',voiceUnavailable:'Voice could not start. Please try again.',
  unknown:'That detail is not in the verified profile material available to me yet. I won’t guess. Please get in touch if you need a confirmed answer.',
  contactLabel:'OPEN CHANNEL · 08',contactTitle:'Building something\nthat senses or thinks?',contactCopy:'I take on RAG/LLM and ML engineering work, and I am applying for fully funded Masters programmes for 2027. The fastest way to reach me is LinkedIn.',connect:'Start a conversation',footer:'FUT MINNA · ABUJA, NIGERIA · PTDF SCHOLAR',
  language:'DE',menu:'Menu',close:'Close',scrollDown:'SCROLL TO EXPLORE',portraitSlot:'YOUR PORTRAIT\nGOES HERE',portraitHint:'The image you provide will anchor this frame.'
 },
 de:{
  nav:['Haltung','Ausgewählte Arbeit','Erfahrung','Mehr als Technik'],
  eyebrow:'MECHATRONIK · KÜNSTLICHE INTELLIGENZ · KREATIVES SCHAFFEN',
  name:'John Pam',surname:'Emmanuel',position:'Intelligente Systeme entwickeln. Ideen Wirklichkeit werden lassen.',
  descriptor:'Mechatronik-Student im letzten Studienjahr an der FUT Minna (500 Level) und ML/KI-Ingenieur. PTDF-Stipendiat. Ich leite die Machine-Learning-Arbeit an einem Roboter zur Pipeline-Leckerkennung und baue RAG- und Computer-Vision-Systeme.',
  work:'Arbeiten ansehen',about:'Mich kennenlernen',scroll:'ZUM ANFANG SCROLLEN',portrait:'PORTRÄT / FOTO VOM INHABER',index:'INGENIEUR & KREATIVER · NIGERIA',
  beyond:'Jenseits der Oberfläche',beyondText:'Der Kopf hinter den Maschinen.',
  manifesto:'Über das\nOffensichtliche hinaus.',manifestoText:'Mich interessiert, wie Dinge funktionieren, welche Probleme es sich zu lösen lohnt und wie aus Ideen praktische Systeme werden. Technik und künstliche Intelligenz, Unternehmertum und kreativer Ausdruck verbindet für mich ein Ziel: Dinge schaffen, die etwas bedeuten.',
  engineering:'Verstehen, wie es funktioniert.\nGestalten, was möglich ist.',systems:'Zusammenhängende Denkweisen',engineeringCopy:'Eine Praxis, geprägt von Neugier, praktischer Problemlösung und der Überzeugung, dass gute Technologie bei einem menschlichen Bedürfnis beginnt.',
  disciplines:['Mechatronik','Maschinelles Lernen & KI','Computer Vision','Full Stack App-Entwicklung','Intelligente Systeme','Produktentwicklung'],
  visualResearch:'VISUELLE RECHERCHE · INDUSTRIELLE FORMEN',visualResearchNote:'Stock-Referenzbilder für die visuelle Gestaltung. Sie zeigen weder meine Projekte noch meine Arbeitsorte.',
  imageLabels:['Industrieroboterarm','Roboterschweißen','Präzisionsrobotik','Automatisierte Fertigung','Humanoide Robotik','Werkstattsysteme','Industrielle Prozesse','Automatisierung in Bewegung'],
  workEyebrow:'AUSGEWÄHLTE ARBEIT · 01—06',workTitle:'Ideen werden\nWirklichkeit.',workCopy:'Ich entwickle Full Stack Apps, die praktische Bedürfnisse in nutzbare Produkte verwandeln. Meine Arbeit umfasst intelligente Systeme, Software und gemeinschaftsorientierte Tools; jede Fallstudie zeigt Aufgabe, Beitrag und Belege.',
  caseNote:'Academic Success wurde für meine Community entwickelt. Das Projekt zeigt, dass Technologie Menschen in meinem Umfeld unterstützen sollte.',githubTitle:'ZULETZT AUF GITHUB',githubNote:'Öffentliche Repositories, täglich von GitHub aktualisiert.',backToTop:'NACH OBEN',pickerLabel:'Figur wählen',pickerAuto:'AUTO',pickerFace:'GESICHT',pickerRobot:'ROBOTER',pickerTwin:'TWIN',
  projectLinkLabel:'Projekt öffnen',
  projects:['PipeSpider — Pipeline-Leckerkennung','Landwirtschafts-Rover','Academic Success','Selective Smart Surveillance','Meta Market Assistant','Aqualife'],
  journey:'Eine dokumentarische Zeitleiste',journeyTitle:'Jede Erfahrung\nerweitert den Blick.',journeyCopy:'Menschen, Orte und Aufgaben, die meine Denk- und Arbeitsweise geprägt haben.',
  education:'AUSBILDUNG',experience:'ERFAHRUNG',
  institutions:['Federal University of Technology, Minna','National Centre for Artificial Intelligence and Robotics','Jam-Forte','Green Commodity Stores and Investments','Nous-Allons','MoP-the-market'],
  beyondTitle:'Zum Gestalten gehört\nmehr als Code.',beyondCopy:'Was mich außerhalb der Werkstatt begleitet, prägt auch meine Arbeit: Rhythmus, Teamgeist, Geschichten und der Mut, anzufangen.',
  interests:['Fußball','Musik · Gesang · Rap','Content Creation','Unternehmertum','Führung & Zusammenarbeit'],
  twinLabel:'VERIFIZIERTES WISSEN. OFFENES GESPRÄCH.',twinTitle:'Lerne den Kopf\nhinter der Arbeit kennen.',twinCopy:'Eine KI-Darstellung auf Grundlage meines bestätigten beruflichen Profils. Frag nach meiner Arbeit, meinen Ideen oder meinen Zielen.',
  twinAI:'KI-ZWILLING · NICHT JOHN PAM',twinDisclosure:'KI-generierte Antworten können Fehler enthalten. Fragen zum Profil beantworte ich nur mit bestätigten Angaben; allgemeine Fragen sind ebenfalls willkommen.',twinPrompt:'Stell mir eine Frage',send:'Senden',twinPlaceholder:'Frag nach meiner Arbeit, meinen Apps oder etwas anderem …',
  answer:'Hallo, ich bin der AI Twin von official_pam. Frag mich nach Johns Arbeit, Full Stack App-Entwicklung oder den Projekten auf dieser Seite. Allgemeine Fragen kann ich ebenfalls beantworten.',twinUnavailable:'Der AI Twin ist noch nicht verbunden. Bitte versuch es später erneut.',twinBusy:'Ich denke nach …',listen:'Anhören',speaking:'Spricht …',voiceUnavailable:'Die Sprachausgabe konnte nicht starten. Bitte versuch es erneut.',
  unknown:'Diese Information ist noch nicht im bestätigten Profil enthalten. Ich werde nichts vermuten. Für eine verbindliche Auskunft nutze bitte den Kontakt.',
  contactLabel:'DIREKTER KONTAKT · 08',contactTitle:'Die nächste Idee\nist schon unterwegs.',contactCopy:'Ein spannendes Projekt, eine knifflige Frage oder eine Idee, die es weiterzudenken lohnt? Lass uns etwas bewegen.',
  connect:'Kontakt aufnehmen',footer:'TECHNISCHE NEUGIER. MENSCHLICHER SINN.',
  language:'EN',menu:'Menü',close:'Schließen',scrollDown:'WEITERSCHROLLEN',portraitSlot:'HIER ERSCHEINT\nDEIN PORTRÄT',portraitHint:'Das von dir bereitgestellte Foto prägt diesen Bildausschnitt.'
 }
} satisfies Record<Locale,Record<string,string|string[]>>;

function splitLines(text:string){return text.split('\n').map((line,i)=><span key={i}>{line}</span>)}
function MachineStudy(){return <div className="machine" aria-hidden="true"><div className="machine-orbit orbit-a"/><div className="machine-orbit orbit-b"/><div className="machine-core"><div className="core-face"/><div className="core-pin"/></div><div className="machine-caption">FORM STUDY&nbsp; / &nbsp;01</div></div>}
// The journey: eight stops the visitor travels through, in order. The rail
// on the right edge is the path — it fills as you move and names the stop
// you are at. No map, no globe: the journey is the scroll itself.
const journeyStops=[
 {id:'top',en:'Identity',de:'Identität'},
 {id:'philosophy',en:'Philosophy',de:'Haltung'},
 {id:'engineering',en:'Engineering',de:'Technik'},
 {id:'work',en:'Work',de:'Arbeit'},
 {id:'journey',en:'Timeline',de:'Zeitleiste'},
 {id:'beyond',en:'Creative',de:'Kreativ'},
 {id:'ai-twin',en:'AI Twin',de:'AI Twin'},
 {id:'contact',en:'Contact',de:'Kontakt'},
];
const projectDetails:Record<Locale,Record<string,string>>={
 en:{
  'PipeSpider — Pipeline Leak Detection':'Head of ML. Acoustic-emission sensing + calibrated time-difference-of-arrival localisation on a mobile crawler; pressure/flow confirmation, LoRa alerts. Final-year project, FUT Minna.',
  'Agricultural Rover':'ML/AI lead. Autonomous rover for Middle Belt Nigeria: early fall-armyworm detection on maize and soybean, soil sensing, multimodal fusion.',
  'Academic Success':'Live study app I built for my student community — handout-to-quiz generation (Quiz Me), built with Next.js and Supabase.',
  'Selective Smart Surveillance':'Team project — I work with Williams, Abubakar, Ugochukwu, Josiah and Joseph on detection, storage, dashboard and alerting.',
  'Meta Market Assistant':'AI market assistant with a voice-calling layer in progress for the Twilio Voice AI hackathon.',
  'Aqualife':'Earlier product work, from before the current robotics and ML focus.',
 },
 de:{
  'PipeSpider — Pipeline-Leckerkennung':'ML-Leitung. Akustische Emission + kalibrierte Laufzeit-Lokalisierung auf einem mobilen Crawler; Druck-/Durchfluss-Bestätigung, LoRa-Alarme. Abschlussprojekt, FUT Minna.',
  'Landwirtschafts-Rover':'ML/KI-Leitung. Autonomer Rover für Nigerias Middle Belt: frühe Erkennung von Fall Armyworm an Mais und Soja, Bodensensorik, multimodale Fusion.',
  'Academic Success':'Live-Lern-App für meine Studierenden-Community — Quiz-Generierung aus Skripten (Quiz Me), Next.js und Supabase.',
  'Selective Smart Surveillance':'Teamprojekt mit Williams, Abubakar, Ugochukwu, Josiah und Joseph: Erkennung, Speicherung, Dashboard, Alarme.',
  'Meta Market Assistant':'KI-Markassistent; Sprach-Anrufebene für den Twilio Voice AI Hackathon in Arbeit.',
  'Aqualife':'Frühere Produktarbeit, vor dem heutigen Fokus auf Robotik und ML.',
 },
};
// Verified public links only (checked 26 Dec 2026). No env-var links: an
// unset var silently rendered placeholders. Projects without a verified
// public link carry an honest status and no link. Order matches
// copy.en.projects / copy.de.projects.
const projectMeta:{href?:string;status:Record<Locale,string>}[]=[
 {status:{en:'IN BUILD — FINAL-YEAR PROJECT',de:'IM AUFBAU — ABSCHLUSSPROJEKT'}},
 {status:{en:'IN BUILD — ML/AI LEAD',de:'IM AUFBAU — ML/KI-LEITUNG'}},
 {href:'https://academic-success.vercel.app',status:{en:'LIVE APP',de:'LIVE-APP'}},
 {href:'https://github.com/official-pam/Selective-smart-surviellance-',status:{en:'PUBLIC REPO',de:'ÖFFENTLICHES REPO'}},
 {href:'https://github.com/official-pam/Meta_market_assistant',status:{en:'PUBLIC REPO',de:'ÖFFENTLICHES REPO'}},
 {status:{en:'EARLIER PRODUCT WORK',de:'FRÜHERE PRODUKTARBEIT'}},
];

export default function Experience({locale,githubActivity=[]}:{locale:Locale;githubActivity?:GithubRepo[]}){
 const t=copy[locale];const [menuOpen,setMenuOpen]=useState(false);const [question,setQuestion]=useState('');const [messages,setMessages]=useState<ChatMessage[]>([]);const [pending,setPending]=useState(false);const [chatError,setChatError]=useState('');const [voiceIndex,setVoiceIndex]=useState<number|null>(null);const [voiceError,setVoiceError]=useState('');const voiceAudio=useRef<HTMLAudioElement|null>(null);
 const voiceObjectUrl=useRef<string|null>(null);const feedRef=useRef<HTMLDivElement|null>(null);const [scrolled,setScrolled]=useState(false);const [activeSection,setActiveSection]=useState('top');const journeyFillRef=useRef<HTMLSpanElement|null>(null);const journeyDotRef=useRef<HTMLSpanElement|null>(null);
 const [theme,setTheme]=useState<'dark'|'light'>('dark');const [soundOn,setSoundOn]=useState(false);const [character,setCharacter]=useState<'auto'|'face'|'robot'>('auto');
 useEffect(()=>{setTheme(document.documentElement.dataset.theme==='light'?'light':'dark');setSoundOn(restoreSoundPreference())},[]);
 const toggleTheme=()=>{const next=theme==='dark'?'light':'dark';setTheme(next);document.documentElement.dataset.theme=next;document.documentElement.style.colorScheme=next;/* session-only: not persisted, next open starts dark */const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',next==='light'?'#f3f3f3':'#000000');window.dispatchEvent(new CustomEvent('pam-theme',{detail:next}));playTick()};
 const toggleSound=()=>{setSoundOn(setSoundEnabled(!soundOn))};
 const pickCharacter=(next:'auto'|'face'|'robot')=>{setCharacter(next);if(next==='face'&&theme==='light'){setTheme('dark');document.documentElement.dataset.theme='dark';document.documentElement.style.colorScheme='dark';const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content','#000000');window.dispatchEvent(new CustomEvent('pam-theme',{detail:'dark'}))}playTick()};
 const stopVoice=()=>{voiceAudio.current?.pause();voiceAudio.current?.removeAttribute('src');voiceAudio.current?.load();if(voiceObjectUrl.current)URL.revokeObjectURL(voiceObjectUrl.current);voiceObjectUrl.current=null;setVoiceIndex(null)};
 useEffect(()=>()=>{if(voiceObjectUrl.current)URL.revokeObjectURL(voiceObjectUrl.current)},[]);
 useEffect(()=>{const feed=feedRef.current;if(feed)feed.scrollTo({top:feed.scrollHeight,behavior:'smooth'})},[messages,pending]);
 useEffect(()=>{
  // Flight scroll: sliding between stops feels like a plane coming in to
  // land — sections approach with forward depth, a gentle bank/roll and
  // pitch, then settle level at touchdown when the stop becomes active.
  // Scrolling back up reverses it into take-off/climb. Transform/opacity
  // only, a few degrees, passive listener + rAF; fully static under
  // prefers-reduced-motion. The rail traveller is the plane on its route.
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData===true;
  const sections=Array.from(document.querySelectorAll<HTMLElement>('.experience > .section'));
  // Stability ("clip, damp, stabilise"): the Engineering stop is very tall
  // and holds five WebGL cards. Tilting the whole section while sliding
  // through it made the models wobble, crop and feel unstable, so the
  // flight transform is damped to zero whenever the 3D studies are anywhere
  // near the viewport — the cards sit rock-steady — while every other stop
  // banks a little more strongly than before so the flight stays readable.
  const engineering=document.getElementById('engineering');
  const motionZone=document.querySelector<HTMLElement>('.motion-zone');
  let lastY=window.scrollY;let velocity=0;let nitro=0;let frame=0;let running=false;
  const clamp=(value:number,min:number,max:number)=>Math.min(Math.max(value,min),max);
  const renderFlight=()=>{
    running=false;
    const y=window.scrollY;const dy=y-lastY;lastY=y;
    // Critically-damped velocity: no jitter feeding the bank angle.
    velocity+=(dy-velocity)*0.16;
    setScrolled(y>24);
    const max=document.documentElement.scrollHeight-window.innerHeight;
    const progress=max>0?Math.min(y/max,1):0;
    if(journeyFillRef.current)journeyFillRef.current.style.transform=`scaleY(${progress})`;
    const bank=reduceMotion?0:clamp(velocity*0.02,-1.1,1.1);
    // Nitro follows speed with its own smoothing so the flame grows and
    // dies like a throttle, not a switch.
    const nitroTarget=reduceMotion?0:clamp((Math.abs(velocity)-2.2)/26,0,1);
    nitro+=(nitroTarget-nitro)*0.14;
    if(journeyDotRef.current){
      journeyDotRef.current.style.transform=`translateY(${progress*100}%)`;
      journeyDotRef.current.style.setProperty('--plane-bank',`${clamp(velocity*0.7,-30,30)}deg`);
      journeyDotRef.current.style.setProperty('--plane-heading',velocity<-0.6?'-90deg':'90deg');
      journeyDotRef.current.style.setProperty('--nitro',nitro.toFixed(3));
    }
    updateHum(velocity);
    if(Math.abs(velocity)>17)playWhoosh(clamp(Math.abs(velocity)/42,0,1));
    if(!reduceMotion){
      const vh=window.innerHeight;
      // How close the 3D studies are: 1 = in/near view (fully damped).
      let damp=0;
      if(motionZone){
        const zone=motionZone.getBoundingClientRect();
        const distance=zone.bottom<0?-zone.bottom:zone.top>vh?zone.top-vh:0;
        damp=clamp(1-distance/(vh*0.85),0,1);
        damp=damp*damp*(3-2*damp);
      }
      // Read every rect first, then write transforms: no layout thrash.
      const rects=sections.map(section=>section.getBoundingClientRect());
      sections.forEach((section,index)=>{
        const rect=rects[index];
        const d=clamp((rect.top+rect.height/2-vh/2)/vh,-1.6,1.6);
        if(Math.abs(d)>=1.55){if(section.style.transform)section.style.transform='';return}
        const falloff=Math.max(0,1-Math.abs(d)/1.45);
        const stable=section===engineering?1-damp:1;
        if(stable<0.02){if(section.style.transform)section.style.transform='';return}
        const pitch=(clamp(d,-1,1)*1.1*(1-Math.abs(d)*0.22)*stable).toFixed(3);
        const roll=(bank*falloff*stable).toFixed(3);
        const scale=(1-Math.abs(d)*0.004*stable).toFixed(4);
        const lift=(d*6*falloff*stable).toFixed(2);
        section.style.transform=`perspective(1300px) translateY(${lift}px) rotateX(${pitch}deg) rotateZ(${roll}deg) scale(${scale})`;
      });
    }
    if(Math.abs(velocity)>0.08||nitro>0.01){running=true;frame=requestAnimationFrame(renderFlight)}
  };
  const onScroll=()=>{if(!running){running=true;frame=requestAnimationFrame(renderFlight)}};
  renderFlight();window.addEventListener('scroll',onScroll,{passive:true});
  const ids=journeyStops.map(stop=>stop.id);
  let landedId='top';
  const spy=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   setActiveSection(entry.target.id);
   if(entry.target.id!==landedId){
     landedId=entry.target.id;
     playLanding();
   }
  }),{rootMargin:'-38% 0px -55% 0px'});
  ids.forEach(id=>{const el=document.getElementById(id);if(el)spy.observe(el)});
  const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenuOpen(false)};
  window.addEventListener('keydown',onKey);
  return()=>{window.removeEventListener('scroll',onScroll);cancelAnimationFrame(frame);spy.disconnect();window.removeEventListener('keydown',onKey);sections.forEach(section=>{section.style.transform=''})};
 },[]);
 useEffect(()=>{
  document.documentElement.lang=locale;
  const scenes=Array.from(document.querySelectorAll<HTMLElement>('.experience > .section'));
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduceMotion){scenes.forEach(scene=>scene.classList.add('scene-visible'));return()=>{}}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('scene-visible');observer.unobserve(entry.target)}
  }),{threshold:.12,rootMargin:'0px 0px -8% 0px'});
  scenes.forEach((scene,index)=>{scene.style.setProperty('--scene-order',String(index));scene.classList.add('scene-entering');observer.observe(scene)});
  return()=>observer.disconnect();
 },[locale]);
 useEffect(()=>{
  // Calm hero: no pinned GSAP scrub. Past 45% of the hero, the face-to-robot
  // layer crossfades in via CSS; everything else stays put.
  const onScroll=()=>document.documentElement.classList.toggle('hero-scrolled',window.scrollY>window.innerHeight*0.45);
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  return()=>{window.removeEventListener('scroll',onScroll);document.documentElement.classList.remove('hero-scrolled')};
 },[locale]);
 const navIds=['philosophy','work','journey','beyond'];
 async function speak(text:string,index:number){if(!text.trim()||text.length>6000)return;stopVoice();setVoiceError('');setVoiceIndex(index);try{const response=await fetch('/api/ai-twin/voice-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});if(!response.ok)throw new Error(t.voiceUnavailable);const blob=await response.blob();const url=URL.createObjectURL(blob);if(voiceObjectUrl.current)URL.revokeObjectURL(voiceObjectUrl.current);voiceObjectUrl.current=url;const audio=voiceAudio.current;if(!audio)throw new Error(t.voiceUnavailable);audio.src=url;await audio.play().catch(()=>{})}catch{stopVoice();setVoiceError(t.voiceUnavailable)}}
 async function ask(preset?:string){const value=(preset??question).trim();if(!value||pending)return;setQuestion('');setChatError('');setPending(true);setMessages(current=>[...current,{role:'user',content:value},{role:'assistant',content:''}]);let answer='';
  try{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),45000);let response:Response;try{response=await fetch('/api/ai-twin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:value,history:messages.slice(-10),locale}),signal:controller.signal})}catch{throw new Error(locale==='en'?'Network problem — check your connection and try again.':'Netzwerkproblem — bitte Verbindung prüfen und erneut versuchen.')}finally{clearTimeout(timer)}if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(typeof data.error==='string'?data.error:t.twinUnavailable)}if(!response.body)throw new Error(t.twinUnavailable);const reader=response.body.getReader();const decoder=new TextDecoder();let buffer='';
   const consume=(block:string)=>{const data=block.split(/\r?\n/).filter(line=>line.startsWith('data:')).map(line=>line.slice(5).trim()).join('\n');if(!data||data==='[DONE]')return;try{const event=JSON.parse(data);let delta='';if(event.type==='response.output_text.delta'&&typeof event.delta==='string')delta=event.delta;else if(Array.isArray(event.candidates)){delta=event.candidates.flatMap((candidate:{content?:{parts?:Array<{text?:string}>}})=>candidate.content?.parts||[]).map(part=>typeof part.text==='string'?part.text:'').join('')}if(delta){answer+=delta;setMessages(current=>{const next=[...current];const last=next[next.length-1];if(last?.role==='assistant')next[next.length-1]={role:'assistant',content:answer};return next})}else if(event.type==='error'||event.type==='response.failed'||event.error)throw new Error(t.twinUnavailable)}catch(error){if(error instanceof SyntaxError)return;throw error}};
   while(true){const {value:chunk,done}=await reader.read();buffer+=decoder.decode(chunk||new Uint8Array(),{stream:!done});const blocks=buffer.split(/\r?\n\r?\n/);buffer=blocks.pop()||'';for(const block of blocks)consume(block);if(done)break}if(!answer)throw new Error(t.twinUnavailable)
  }catch(error){setChatError(error instanceof Error?error.message:t.twinUnavailable);setMessages(current=>current[current.length-1]?.role==='assistant'?current.slice(0,-1):current)}finally{setPending(false)}}
 const activeStop=Math.max(journeyStops.findIndex(stop=>stop.id===activeSection),0);
 return <main className="experience" lang={locale} data-journey-stop={activeSection} style={{'--stop-index':activeStop} as React.CSSProperties}>
  <a className="skip-link" href="#philosophy">{locale==='en'?'Skip to content':'Zum Inhalt springen'}</a><div className="scroll-progress" aria-hidden="true"/><div className="journey-ambient" aria-hidden="true"/>
  <nav className="journey-rail" aria-label={locale==='en'?'Journey stops':'Stationen der Reise'}>
   <span className="journey-path" aria-hidden="true"><span className="journey-fill" ref={journeyFillRef}/><span className="journey-traveller" ref={journeyDotRef}><span className="journey-plane-wrap" aria-hidden="true"><svg className="journey-plane" viewBox="-46 -26 112 52" aria-hidden="true"><g className="nitro-flame"><path className="nitro-layer nitro-outer" d="M2 0 L-44 -7.5 Q-30 0 -44 7.5 Z" fill="#727272"/><path className="nitro-layer nitro-mid" d="M2 0 L-32 -4.6 Q-22 0 -32 4.6 Z" fill="#c3c3c3" opacity=".85"/><path className="nitro-layer nitro-core" d="M2 0 L-19 -2.4 Q-13 0 -19 2.4 Z" fill="#ffffff" opacity=".95"/><circle className="nitro-spark spark-1" cx="-14" cy="-5" r="1.6" fill="#c3c3c3"/><circle className="nitro-spark spark-2" cx="-20" cy="4" r="1.3" fill="#999999"/><circle className="nitro-spark spark-3" cx="-27" cy="-2" r="1.1" fill="#898989"/><circle className="nitro-spark spark-4" cx="-10" cy="6" r="1.2" fill="#dcdcdc"/></g><g className="plane-body"><path d="M14 -3 L2 -17 Q0 -19.5 3 -19 L16 -6 Z" fill="#555555"/><path d="M8 -4 L-3 -14 Q-5 -16.5 -1.5 -16 L10 -6 Z" fill="#434343"/><path d="M4 0 Q6 -6.5 18 -7.5 L44 -4.5 Q60 -2.5 63 0 Q60 2.5 44 4.5 L18 7.5 Q6 6.5 4 0 Z" fill="#e6e6e6"/><path d="M10 -5.6 Q30 -7.6 48 -4.2 Q30 -5.4 12 -3.4 Z" fill="#ffffff" opacity=".75"/><path d="M42 -4.6 Q52 -3.6 57 -1.2 L46 -0.6 Q42 -2.4 42 -4.6 Z" fill="#1d1d1d"/><path d="M44 -4.2 Q50 -3.4 54 -1.8 L47 -1.4 Q44.5 -2.8 44 -4.2 Z" fill="#e3e3e3" opacity=".85"/><circle cx="36" cy="-1.6" r="1.35" fill="#2d2d2d"/><circle cx="30" cy="-1.9" r="1.35" fill="#2d2d2d"/><circle cx="24" cy="-2.1" r="1.35" fill="#2d2d2d"/><circle cx="18" cy="-2.2" r="1.35" fill="#2d2d2d"/><path d="M6 1.8 L40 3.4 L40 4.6 L8 4.2 Z" fill="#555555" opacity=".8"/><path d="M26 3 L8 19 Q5.5 21.5 9 21.8 L34 6 Z" fill="#555555"/><path d="M26 3 L14 15.5 L20 15.8 L32 5 Z" fill="#303030" opacity=".55"/><rect x="1" y="-3.4" width="6" height="6.8" rx="2.4" fill="#343434"/><ellipse cx="2.4" cy="0" rx="1.7" ry="2.9" fill="#161616"/><ellipse className="nitro-glow" cx="1.6" cy="0" rx="2.6" ry="3.6" fill="#a2a2a2"/></g></svg></span></span></span>
   {journeyStops.map((stop,i)=><a key={stop.id} href={'#'+stop.id} className={activeSection===stop.id?'journey-stop is-active':'journey-stop'} aria-current={activeSection===stop.id?'true':undefined} aria-label={`${String(i+1).padStart(2,'0')} — ${locale==='en'?stop.en:stop.de}`}><span className="journey-stop-label">{String(i+1).padStart(2,'0')} · {locale==='en'?stop.en:stop.de}</span><i/></a>)}
  </nav>
  <header className={scrolled?'topbar is-scrolled':'topbar'}><Link className="wordmark" href="/en" aria-label="official_pam homepage">official_pam</Link><nav className={menuOpen?'nav-links nav-open':'nav-links'} aria-label="Main navigation">{t.nav.map((item,i)=><a key={item} href={'#'+navIds[i]} className={activeSection===navIds[i]?'is-active':undefined} aria-current={activeSection===navIds[i]?'true':undefined} onClick={()=>setMenuOpen(false)}>{item}</a>)}<a href="#ai-twin" className={activeSection==='ai-twin'?'nav-ai is-active':'nav-ai'}>AI Twin <span>↗</span></a></nav><div className="top-actions"><button type="button" className="top-toggle palette-open" onClick={()=>window.dispatchEvent(new CustomEvent('pam-palette'))} aria-label={locale==='en'?'Open command palette (Ctrl K)':'Befehlspalette öffnen (Strg K)'} title={locale==='en'?'Search · Ctrl K':'Suchen · Strg K'}><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></g></svg></button><button type="button" className="top-toggle theme-toggle" onClick={toggleTheme} aria-pressed={theme==='light'} aria-label={theme==='dark'?(locale==='en'?'Switch to light mode':'Zum hellen Modus wechseln'):(locale==='en'?'Switch to dark mode':'Zum dunklen Modus wechseln')} title={theme==='dark'?(locale==='en'?'Light mode':'Heller Modus'):(locale==='en'?'Dark mode':'Dunkler Modus')}><svg viewBox="0 0 24 24" aria-hidden="true">{theme==='dark'?<g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19"/></g>:<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>}</svg></button><button type="button" className={soundOn?'top-toggle sound-toggle is-on':'top-toggle sound-toggle'} onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn?(locale==='en'?'Turn soft sound off':'Leise Klänge ausschalten'):(locale==='en'?'Turn soft sound on':'Leise Klänge einschalten')} title={soundOn?(locale==='en'?'Sound on':'Klang an'):(locale==='en'?'Soft sound':'Leise Klänge')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor"/>{soundOn?<g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M15.5 9.5a3.6 3.6 0 0 1 0 5"/><path d="M18 7a7 7 0 0 1 0 10"/></g>:<g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M15.5 9.8l5 4.4M20.5 9.8l-5 4.4"/></g>}</svg></button><Link className="locale-switch" href={locale==='en'?'/de':'/en'} aria-label={locale==='en'?'Auf Deutsch':'Switch to English'}>{t.language}</Link><button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen?t.close:t.menu}><span/><span/></button></div></header>

  <section className="hero" id="top" data-character={character}><div className="hero-image"><div className="portrait-mat"><div className="portrait-inner">{theme==='dark'&&<Image className="portrait-dark-img" src="/images/pam-portrait.png" alt="John Pam Emmanuel" fill priority fetchPriority="high" quality={82} sizes="(max-width: 700px) 92vw, 58vw"/>}<div className="hero-helmet-layer" aria-hidden="true">{theme==='dark'?<Image className="helmet-dark-img" src="/images/pam-cyborg-reference.jpg" alt="" fill loading="lazy" fetchPriority="low" quality={72} sizes="(max-width: 700px) 69vw, 43vw"/>:<Image className="helmet-light-img" src="/images/pam-cyborg-light.webp" alt="Robot" fill priority fetchPriority="high" quality={80} sizes="(max-width: 700px) 92vw, 58vw"/>}</div><div className="portrait-annotation"><span>OFFICIAL_PAM / THE MIND BEHIND THE MACHINES</span><span>01 — IDENTITY</span></div><span className="hero-model-credit">HUMAN × MACHINE · SUPPLIED ART REFERENCE</span></div></div><span className="hero-index">{t.index}</span></div><div className="hero-copy"><p className="overline"><i/> {t.eyebrow}</p><h1>{t.name}<br/><em>{t.surname}</em></h1><p className="hero-position">{t.position}</p><p className="hero-desc">{t.descriptor}</p><div className="hero-actions"><a className="button button-light" href="#work">{t.work}<span>↗</span></a><a className="text-link" href="#philosophy">{t.about}<span>↓</span></a></div><div className="character-picker" role="group" aria-label={t.pickerLabel}>{(['auto','face','robot'] as const).map(option=><button key={option} type="button" className={character===option?'character-option is-active':'character-option'} aria-pressed={character===option} onClick={()=>pickCharacter(option)}>{option==='auto'?t.pickerAuto:option==='face'?t.pickerFace:t.pickerRobot}</button>)}<a className="character-option" href="#ai-twin">{t.pickerTwin}<span aria-hidden="true"> ↗</span></a></div><LiveDetails locale={locale}/><a className="scroll-cue" href="#philosophy"><span className="scroll-line"/>{t.scroll}</a></div><div className="hero-transition" aria-hidden="true"><span>_P&nbsp; / &nbsp;THE MIND BEHIND THE MACHINES</span><p>{locale==='en'?'THINK BEYOND THE OBVIOUS.':'DENKE ÜBER DAS OFFENSICHTLICHE HINAUS.'}</p><span>ENGINEERING&nbsp; · &nbsp;INTELLIGENCE&nbsp; · &nbsp;CREATIVITY</span></div><span className="hero-counter">01 <b>/</b> 08</span><span className="hero-side-note">OFFICIAL_PAM&nbsp; / &nbsp;BEYOND THE INTERFACE</span></section>

  <section className="manifesto section" id="philosophy"><div className="section-index"><span>01</span><span>{t.beyond}</span></div><div className="manifesto-content"><p className="kicker">{t.beyondText}</p><h2>{splitLines(t.manifesto)}</h2><div className="manifesto-bottom"><span className="side-mark">_P / 01</span><p className="manifesto-words">{t.manifestoText.split(' ').map((w,i)=><span className="manifesto-word" key={i}>{w} </span>)}</p></div></div></section>

  <section className="engineering section" id="engineering"><div className="section-index"><span>02</span><span>{t.systems}</span></div><div className="engineering-heading"><p className="kicker">A WAY OF SEEING</p><h2>{splitLines(t.engineering)}</h2><p className="section-copy">{t.engineeringCopy}</p></div><div className="discipline-layout"><div className="discipline-list">{t.disciplines.map((item,i)=><div className="discipline" key={item}><span className="discipline-num">0{i+1}</span><span>{item}</span><span className="discipline-cross">↗</span></div>)}</div></div><div className="motion-zone"><div className="motion-intro"><p className="kicker">{locale==='en'?'SELECTED 3D STUDIES':'AUSGEWÄHLTE 3D-STUDIEN'}</p><p>{locale==='en'?'Animated systems, aerial robotics and electric mobility.':'Animierte Systeme, Luftrobotik und Elektromobilität.'}</p></div><MechanicalStudy locale={locale}/></div><div className="visual-research-head"><span>{t.visualResearch}</span><p>{t.visualResearchNote}</p></div><div className="visual-research">{['robot-laboratory.webp','robot-welding.jpg','robot-arm-close.jpg','robotic-conveyor.jpg','humanoid-robot-workshop.jpg','cnc-engineer.webp','factory-machine.webp','assembly-line.webp'].map((name,i)=><figure className={'research-frame research-'+(i+1)} key={name}><Image src={'/images/industrial/'+name} alt={t.imageLabels[i]} fill loading="lazy" quality={70} sizes="(max-width:700px) 48vw, 22vw"/><figcaption>0{i+1}&nbsp; / &nbsp;{t.imageLabels[i]}</figcaption></figure>)}</div></section>

  <CinematicCoupe locale={locale}/>

  <section className="work-section section" id="work"><div className="section-index"><span>03</span><span>{t.workEyebrow}</span></div><div className="work-heading"><h2>{splitLines(t.workTitle)}</h2><p>{t.workCopy}</p></div><div className="project-list">{t.projects.map((project,i)=>{const meta=projectMeta[i];const detail=projectDetails[locale][project]??'';return <article className="project-row" key={project}><span className="project-number">0{i+1}</span><div className="project-title-group"><h3>{project}</h3>{detail&&<p className="project-detail">{detail}</p>}</div><span className="project-status">{meta.status[locale]}</span>{meta.href?<a className="project-arrow" href={meta.href} target="_blank" rel="noopener noreferrer" aria-label={`${t.projectLinkLabel}: ${project}`}>↗</a>:<span className="project-arrow project-arrow-none" aria-hidden="true">—</span>}</article>})}</div>{githubActivity.length>0&&<div className="github-activity"><p className="github-activity-title">{t.githubTitle}</p><ul>{githubActivity.map(repo=><li key={repo.name}><a href={repo.url} target="_blank" rel="noopener noreferrer">{repo.name}<span aria-hidden="true"> ↗</span></a><span className="github-activity-meta">{[repo.language,repo.pushedAt?new Intl.DateTimeFormat(locale==='en'?'en-GB':'de-DE',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(repo.pushedAt)):null].filter(Boolean).join(' · ')}</span></li>)}</ul><p className="github-activity-note">{t.githubNote}</p></div>}<p className="project-note">{t.caseNote}</p></section>

  <section className="journey section" id="journey"><div className="section-index"><span>04</span><span>{t.journey}</span></div><div className="journey-heading"><h2>{splitLines(t.journeyTitle)}</h2><p>{t.journeyCopy}</p></div><div className="timeline"><div className="timeline-group"><div className="timeline-label"><span>01</span><span>{t.education}</span></div><article className="timeline-entry"><span className="timeline-dot"/><div><h3>{t.institutions[0]}</h3><p>Mechatronics Engineering, 500 level · PTDF scholar</p></div><span className="timeline-date">2022 — 2027</span></article></div><div className="timeline-group"><div className="timeline-label"><span>02</span><span>{t.experience}</span></div>{t.institutions.slice(1).map((name,i)=>{const roles:Record<string,[string,string]>={'National Centre for Artificial Intelligence and Robotics':['SIWES intern','May — Nov 2026'],'Jam-Forte':['Intern (parallel with NCAIR)','May — Oct 2026']};const role=roles[name];return <article className="timeline-entry" key={name}><span className="timeline-dot"/><div><h3>{name}</h3>{role&&<p>{role[0]}</p>}</div>{role&&<span className="timeline-date">{role[1]}</span>}</article>})}</div></div></section>

  <section className="beyond-section section" id="beyond"><div className="section-index"><span>05</span><span>THE CREATIVE / THE HUMAN</span></div><div className="beyond-heading"><h2>{splitLines(t.beyondTitle)}</h2><p>{t.beyondCopy}</p></div><div className="interest-grid">{t.interests.map((item,i)=><div className={'interest interest-'+i} key={item}><span>0{i+1} / PERSONAL PRACTICE</span><strong>{item}</strong><span className="interest-symbol">{['◌','♫','▧','↗','⌘'][i]}</span></div>)}</div></section>

  <section className="twin-section section" id="ai-twin"><div className="section-index"><span>06</span><span>{t.twinLabel}</span></div><div className="twin-layout"><div className="twin-copy"><p className="kicker">THE DIGITAL WORKSPACE</p><h2>{splitLines(t.twinTitle)}</h2><p>{t.twinCopy}</p><div className="twin-disclosure"><span className="status-dot"/><div><strong>{t.twinAI}</strong><p>{t.twinDisclosure}</p></div></div></div><div className="twin-console"><div className="console-top"><span><i/> _P / ASSISTANT</span><span>EN&nbsp;·&nbsp;DE</span></div><div className="console-feed" aria-live="polite" ref={feedRef}><div className="console-message"><span>_P AI</span><p>{t.answer}</p></div>{messages.map((message,index)=>message.role==='user'?<div className="console-user" key={index}><p>{message.content}</p></div>:<div className="console-message" key={index}><span>_P AI</span><p>{message.content|| (pending&&index===messages.length-1?<span className="typing" role="status" aria-label={t.twinBusy}><i/><i/><i/></span>:'')}</p>{message.content&&<div className="voice-actions"><button type="button" className="voice-button" disabled={message.content.length>6000} onClick={()=>void speak(message.content,index)}>{voiceIndex===index?t.speaking:t.listen}<span aria-hidden="true">{voiceIndex===index?'Ⅱ':'▶'}</span></button>{voiceIndex===index&&<><audio ref={voiceAudio} controls autoPlay aria-label={t.speaking} onEnded={stopVoice}/><button type="button" className="voice-stop" onClick={stopVoice}>{locale==='en'?'Stop':'Stopp'}</button></>}</div>}</div>)}</div>{(chatError||voiceError)&&<p className="twin-error" role="status">{chatError||voiceError}</p>}{messages.length===0&&<div className="console-chips">{(locale==='en'?['What are you building?','Tell me about Academic Success','What is your engineering background?']:['Woran arbeitest du gerade?','Erzähl mir von Academic Success','Was ist dein technischer Hintergrund?']).map(chip=><button type="button" key={chip} className="console-chip" disabled={pending} onClick={()=>void ask(chip)}>{chip}</button>)}</div>}<form className="console-input" onSubmit={e=>{e.preventDefault();void ask()}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder={t.twinPlaceholder} aria-label={t.twinPrompt} maxLength={1000} disabled={pending} autoComplete="off" enterKeyHint="send"/><button aria-label={t.send} disabled={pending||!question.trim()}>↑</button></form></div></div></section>

  <section className="closing section" id="contact"><div className="section-index"><span>07</span><span>{t.contactLabel}</span></div><div className="closing-content"><p className="kicker">_P / ALWAYS IN PROGRESS</p><h2>{splitLines(t.contactTitle)}</h2><p>{t.contactCopy}</p><a className="button button-light" href="https://www.linkedin.com/in/emmanueljohn8/" target="_blank" rel="noopener noreferrer">{t.connect}<span>↗</span></a><SocialLinks/></div></section>

  <footer className="footer"><Link className="wordmark" href="/en">official_pam</Link><span>{t.footer}</span><a href="#top">{t.backToTop} ↑</a><span>© 2026</span></footer>
  <WorldClass locale={locale} theme={theme} soundOn={soundOn} onToggleTheme={toggleTheme} onToggleSound={toggleSound}/>
 </main>
}
