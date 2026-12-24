'use client';

import Link from 'next/link';
import Image from 'next/image';
import {useEffect,useRef,useState} from 'react';
import SocialLinks from './SocialLinks';
import MechanicalStudy from './MechanicalStudy';

type Locale='en'|'de';
type ChatMessage={role:'user'|'assistant';content:string};
const copy={
 en:{
  nav:['Point of view','Selected work','Experience','Beyond'],
  eyebrow:'MECHATRONICS ENGINEERING · ARTIFICIAL INTELLIGENCE · CREATIVE WORK',
  name:'John Pam',surname:'Emmanuel',position:'Engineering intelligent systems. Building ideas into reality.',
  descriptor:'A full stack app builder working at the intersection of engineering, intelligence and creativity.',
  work:'View my work',about:'Get to know me',scroll:'SCROLL TO BEGIN',portrait:'PORTRAIT / OWNER-SUPPLIED PHOTOGRAPH',index:'INDEPENDENT ENGINEER & CREATIVE · NIGERIA',
  beyond:'Beyond the interface',beyondText:'The mind behind the machines.',
  manifesto:'Think beyond\nthe obvious.',manifestoText:'I am interested in understanding how things work, identifying problems worth solving and building systems that turn ideas into practical outcomes. From engineering and artificial intelligence to entrepreneurship and creative expression, my interests are connected by one objective: creating things that matter.',
  engineering:'Built to understand.\nDriven to create.',systems:'Connected ways of thinking',engineeringCopy:'A practice shaped by curiosity, practical problem-solving and the belief that good technology starts with a human need.',
  disciplines:['Mechatronics engineering','Machine learning & AI','Computer vision','Full stack app development','Intelligent systems','Product development'],
  visualResearch:'VISUAL RESEARCH · INDUSTRIAL FORMS',visualResearchNote:'Stock reference images for the visual language. They do not depict my projects or workplaces.',
  imageLabels:['Industrial robot arm','Robotic welding','Precision robotics','Automated production','Humanoid robotics','Workshop systems','Industrial processes','Automation in motion'],
  workEyebrow:'A SELECTION OF WORK · 01—06',workTitle:'Ideas made\ntangible.',workCopy:'I build full stack apps that turn practical needs into usable products. My work spans intelligent systems, software and community-focused tools; each case study will show the problem, my contribution and the evidence behind it.',
  caseLabel:'CASE FILE',caseStatus:'PROJECT MATERIALS BEING PREPARED',caseNote:'Academic Success was built for my community. It reflects my belief that technology should support people around me. Project links and further details will be added when confirmed.',
  marketAssistantNote:'A full stack app project. Ask the AI Twin about the work; the public demo link will be added when supplied.',academicSuccessNote:'Built for my community, because I care about making useful support more accessible.',projectLinkLabel:'Open project',projectLinkPending:'PUBLIC LINK TO BE ADDED',
  projects:['Selective Smart Surveillance','Aqualife','Meta Market Assistant','Academic Success','AI & Data Science','Product design'],
  journey:'A documentary timeline',journeyTitle:'Every experience\nbuilds perspective.',journeyCopy:'The people, places and responsibilities that have shaped how I think and work.',
  education:'EDUCATION',experience:'EXPERIENCE',roleStatus:'DATES & RESPONSIBILITIES TO FOLLOW FROM SOURCE MATERIAL',
  institutions:['Federal University of Technology, Minna','National Centre for Artificial Intelligence and Robotics','Jam-Forte','Green Commodity Stores and Investments','Nous-Allons','MoP-the-market'],
  beyondTitle:'There is more to\nbuilding than code.',beyondCopy:'The things I return to outside the workbench are part of how I see the work itself: rhythm, teamwork, storytelling and the courage to begin.',
  interests:['Football','Music · singing · rap','Content creation','Entrepreneurship','Leadership & collaboration'],
  twinLabel:'PRIVATE KNOWLEDGE. PUBLIC CONVERSATION.',twinTitle:'Meet the mind\nbehind the work.',twinCopy:'An AI representation grounded in my verified professional profile. Ask about the work, the ideas, or what I am building toward.',
  twinAI:'AI TWIN · NOT JOHN PAM',twinDisclosure:'AI-generated replies can be mistaken. It can discuss the profile and answer general questions, but it will not guess personal facts.',twinPrompt:'Ask me anything',send:'Send',twinPlaceholder:'Ask about my work, apps, or anything else…',
  answer:'Hi, I’m the AI Twin for official_pam. Ask me about John’s work, full stack app building, or the projects here. I can also help with general questions.',twinUnavailable:'The AI Twin is not connected yet. Please try again later.',twinBusy:'Thinking…',listen:'Listen',speaking:'Speaking…',voiceUnavailable:'Voice could not start. Please try again.',
  unknown:'That detail is not in the verified profile material available to me yet. I won’t guess. Please get in touch if you need a confirmed answer.',
  contactLabel:'OPEN CHANNEL · 08',contactTitle:'The next idea is\nalways in motion.',contactCopy:'Have a thoughtful project, an interesting problem or an idea worth exploring? Let’s make something matter.',connect:'Start a conversation',linksPending:'EMAIL CONTACT WILL BE ADDED WHEN PROVIDED',footer:'MECHANICAL CURIOSITY. HUMAN PURPOSE.',
  language:'DE',menu:'Menu',close:'Close',scrollDown:'SCROLL TO EXPLORE',portraitSlot:'YOUR PORTRAIT\nGOES HERE',portraitHint:'The image you provide will anchor this frame.'
 },
 de:{
  nav:['Haltung','Ausgewählte Arbeit','Erfahrung','Mehr als Technik'],
  eyebrow:'MECHATRONIK · KÜNSTLICHE INTELLIGENZ · KREATIVES SCHAFFEN',
  name:'John Pam',surname:'Emmanuel',position:'Intelligente Systeme entwickeln. Ideen Wirklichkeit werden lassen.',
  descriptor:'Full Stack App-Entwickler an der Schnittstelle von Technik, Intelligenz und Kreativität.',
  work:'Arbeiten ansehen',about:'Mich kennenlernen',scroll:'ZUM ANFANG SCROLLEN',portrait:'PORTRÄT / FOTO VOM INHABER',index:'INGENIEUR & KREATIVER · NIGERIA',
  beyond:'Jenseits der Oberfläche',beyondText:'Der Kopf hinter den Maschinen.',
  manifesto:'Über das\nOffensichtliche hinaus.',manifestoText:'Mich interessiert, wie Dinge funktionieren, welche Probleme es sich zu lösen lohnt und wie aus Ideen praktische Systeme werden. Technik und künstliche Intelligenz, Unternehmertum und kreativer Ausdruck verbindet für mich ein Ziel: Dinge schaffen, die etwas bedeuten.',
  engineering:'Verstehen, wie es funktioniert.\nGestalten, was möglich ist.',systems:'Zusammenhängende Denkweisen',engineeringCopy:'Eine Praxis, geprägt von Neugier, praktischer Problemlösung und der Überzeugung, dass gute Technologie bei einem menschlichen Bedürfnis beginnt.',
  disciplines:['Mechatronik','Maschinelles Lernen & KI','Computer Vision','Full Stack App-Entwicklung','Intelligente Systeme','Produktentwicklung'],
  visualResearch:'VISUELLE RECHERCHE · INDUSTRIELLE FORMEN',visualResearchNote:'Stock-Referenzbilder für die visuelle Gestaltung. Sie zeigen weder meine Projekte noch meine Arbeitsorte.',
  imageLabels:['Industrieroboterarm','Roboterschweißen','Präzisionsrobotik','Automatisierte Fertigung','Humanoide Robotik','Werkstattsysteme','Industrielle Prozesse','Automatisierung in Bewegung'],
  workEyebrow:'AUSGEWÄHLTE ARBEIT · 01—06',workTitle:'Ideen werden\nWirklichkeit.',workCopy:'Ich entwickle Full Stack Apps, die praktische Bedürfnisse in nutzbare Produkte verwandeln. Meine Arbeit umfasst intelligente Systeme, Software und gemeinschaftsorientierte Tools; jede Fallstudie zeigt Aufgabe, Beitrag und Belege.',
  caseLabel:'PROJEKTAKTE',caseStatus:'PROJEKTUNTERLAGEN WERDEN VORBEREITET',caseNote:'Academic Success wurde für meine Community entwickelt. Das Projekt zeigt, dass Technologie Menschen in meinem Umfeld unterstützen sollte. Links und weitere bestätigte Details folgen.',
  marketAssistantNote:'Ein Full Stack App-Projekt. Der öffentliche Link folgt, sobald er vorliegt.',academicSuccessNote:'Für meine Community entwickelt, weil mir zugängliche Unterstützung wichtig ist.',projectLinkLabel:'Projekt öffnen',projectLinkPending:'ÖFFENTLICHER LINK FOLGT',
  projects:['Selective Smart Surveillance','Aqualife','Meta Market Assistant','Academic Success','KI & Data Science','Produktdesign'],
  journey:'Eine dokumentarische Zeitleiste',journeyTitle:'Jede Erfahrung\nerweitert den Blick.',journeyCopy:'Menschen, Orte und Aufgaben, die meine Denk- und Arbeitsweise geprägt haben.',
  education:'AUSBILDUNG',experience:'ERFAHRUNG',roleStatus:'ZEITRÄUME & AUFGABEN FOLGEN AUS DEN QUELLEN',
  institutions:['Federal University of Technology, Minna','National Centre for Artificial Intelligence and Robotics','Jam-Forte','Green Commodity Stores and Investments','Nous-Allons','MoP-the-market'],
  beyondTitle:'Zum Gestalten gehört\nmehr als Code.',beyondCopy:'Was mich außerhalb der Werkstatt begleitet, prägt auch meine Arbeit: Rhythmus, Teamgeist, Geschichten und der Mut, anzufangen.',
  interests:['Fußball','Musik · Gesang · Rap','Content Creation','Unternehmertum','Führung & Zusammenarbeit'],
  twinLabel:'VERIFIZIERTES WISSEN. OFFENES GESPRÄCH.',twinTitle:'Lerne den Kopf\nhinter der Arbeit kennen.',twinCopy:'Eine KI-Darstellung auf Grundlage meines bestätigten beruflichen Profils. Frag nach meiner Arbeit, meinen Ideen oder meinen Zielen.',
  twinAI:'KI-ZWILLING · NICHT JOHN PAM',twinDisclosure:'KI-generierte Antworten können Fehler enthalten. Fragen zum Profil beantworte ich nur mit bestätigten Angaben; allgemeine Fragen sind ebenfalls willkommen.',twinPrompt:'Stell mir eine Frage',send:'Senden',twinPlaceholder:'Frag nach meiner Arbeit, meinen Apps oder etwas anderem …',
  answer:'Hallo, ich bin der AI Twin von official_pam. Frag mich nach Johns Arbeit, Full Stack App-Entwicklung oder den Projekten auf dieser Seite. Allgemeine Fragen kann ich ebenfalls beantworten.',twinUnavailable:'Der AI Twin ist noch nicht verbunden. Bitte versuch es später erneut.',twinBusy:'Ich denke nach …',listen:'Anhören',speaking:'Spricht …',voiceUnavailable:'Die Sprachausgabe konnte nicht starten. Bitte versuch es erneut.',
  unknown:'Diese Information ist noch nicht im bestätigten Profil enthalten. Ich werde nichts vermuten. Für eine verbindliche Auskunft nutze bitte den Kontakt.',
  contactLabel:'DIREKTER KONTAKT · 08',contactTitle:'Die nächste Idee\nist schon unterwegs.',contactCopy:'Ein spannendes Projekt, eine knifflige Frage oder eine Idee, die es weiterzudenken lohnt? Lass uns etwas bewegen.',
  connect:'Kontakt aufnehmen',linksPending:'E-MAIL-KONTAKT FOLGT, SOBALD ER VORLIEGT',footer:'TECHNISCHE NEUGIER. MENSCHLICHER SINN.',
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
const projectLinks:{[key:string]:string|undefined}={'Meta Market Assistant':process.env.NEXT_PUBLIC_META_MARKET_ASSISTANT_URL,'Academic Success':process.env.NEXT_PUBLIC_ACADEMIC_SUCCESS_URL};

export default function Experience({locale}:{locale:Locale}){
 const t=copy[locale];const [menuOpen,setMenuOpen]=useState(false);const [question,setQuestion]=useState('');const [messages,setMessages]=useState<ChatMessage[]>([]);const [pending,setPending]=useState(false);const [chatError,setChatError]=useState('');const [voiceIndex,setVoiceIndex]=useState<number|null>(null);const [voiceError,setVoiceError]=useState('');const voiceAudio=useRef<HTMLAudioElement|null>(null);
 const voiceObjectUrl=useRef<string|null>(null);const feedRef=useRef<HTMLDivElement|null>(null);const [scrolled,setScrolled]=useState(false);const [activeSection,setActiveSection]=useState('top');const journeyFillRef=useRef<HTMLSpanElement|null>(null);const journeyDotRef=useRef<HTMLSpanElement|null>(null);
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
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sections=Array.from(document.querySelectorAll<HTMLElement>('.experience > .section'));
  let lastY=window.scrollY;let velocity=0;let frame=0;let running=false;
  const clamp=(value:number,min:number,max:number)=>Math.min(Math.max(value,min),max);
  const renderFlight=()=>{
    running=false;
    const y=window.scrollY;const dy=y-lastY;lastY=y;
    velocity=velocity*0.82+dy*0.18;
    setScrolled(y>24);
    const max=document.documentElement.scrollHeight-window.innerHeight;
    const progress=max>0?Math.min(y/max,1):0;
    if(journeyFillRef.current)journeyFillRef.current.style.transform=`scaleY(${progress})`;
    const bank=reduceMotion?0:clamp(velocity*0.045,-2.4,2.4);
    if(journeyDotRef.current){
      journeyDotRef.current.style.transform=`translateY(${progress*100}%)`;
      journeyDotRef.current.style.setProperty('--plane-bank',`${clamp(velocity*0.55,-26,26)}deg`);
      journeyDotRef.current.style.setProperty('--plane-heading',velocity<-0.6?'-45deg':'135deg');
    }
    if(!reduceMotion){
      const vh=window.innerHeight;
      sections.forEach(section=>{
        const rect=section.getBoundingClientRect();
        const d=clamp((rect.top+rect.height/2-vh/2)/vh,-1.6,1.6);
        if(Math.abs(d)>=1.55){section.style.transform='';return}
        const falloff=Math.max(0,1-Math.abs(d)/1.45);
        const pitch=(d*2.7).toFixed(3);
        const roll=(bank*falloff).toFixed(3);
        const scale=(1-Math.abs(d)*0.013).toFixed(4);
        const lift=(d*16*falloff).toFixed(2);
        section.style.transform=`perspective(1300px) translateY(${lift}px) rotateX(${pitch}deg) rotateZ(${roll}deg) scale(${scale})`;
      });
    }
    if(Math.abs(velocity)>0.08){running=true;frame=requestAnimationFrame(renderFlight)}
  };
  const onScroll=()=>{if(!running){running=true;frame=requestAnimationFrame(renderFlight)}};
  renderFlight();window.addEventListener('scroll',onScroll,{passive:true});
  const ids=journeyStops.map(stop=>stop.id);
  let landedId='top';
  const spy=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   setActiveSection(entry.target.id);
   if(!reduceMotion&&entry.target.id!==landedId){
     landedId=entry.target.id;
     const el=entry.target as HTMLElement;
     el.classList.remove('just-landed');void el.offsetWidth;el.classList.add('just-landed');
     window.setTimeout(()=>el.classList.remove('just-landed'),980);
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
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduceMotion){const onScroll=()=>document.documentElement.classList.toggle('hero-scrolled',window.scrollY>24);onScroll();window.addEventListener('scroll',onScroll,{passive:true});return()=>{window.removeEventListener('scroll',onScroll);document.documentElement.classList.remove('hero-scrolled')}}
  const root=document.querySelector('.experience');
  if(!root)return;
  let context:{revert:()=>void}|undefined;let cancelled=false;
  // GSAP + ScrollTrigger are only needed for the pinned hero scrub, so they
  // load as a separate chunk after first paint instead of blocking it.
  void Promise.all([import('gsap'),import('gsap/ScrollTrigger')]).then(([{gsap},{ScrollTrigger}])=>{
   if(cancelled)return;
   gsap.registerPlugin(ScrollTrigger);
   context=gsap.context(()=>{
    const intro=gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:window.innerWidth>700?'+=100%':'+=58%',scrub:1.2,pin:window.innerWidth>700,anticipatePin:1}});
   intro.to('.hero-copy',{y:-42,autoAlpha:0,ease:'none'},0)
    .to('.portrait-mat',{scale:.92,x:'-4vw',y:'1vh',clipPath:'inset(2% 2% 3% 2% round 2px)',ease:'none'},0)
     .fromTo('.hero-helmet-layer',{clipPath:'inset(0 0 0 100%)',autoAlpha:0},{clipPath:'inset(0)',autoAlpha:1,duration:1.1,ease:'none'},0)
     .fromTo('.hero-model-credit',{autoAlpha:0},{autoAlpha:1,duration:.48,ease:'none'},.48)
    .to('.hero-transition',{autoAlpha:1,y:0,ease:'none'},.24)
    .to('.hero-counter',{autoAlpha:0,ease:'none'},.12)
    .to('.hero',{backgroundColor:'#000',ease:'none'},.35);
   },root);
  });
  return()=>{cancelled=true;context?.revert()};
 },[locale]);
 const navIds=['philosophy','work','journey','beyond'];
 async function speak(text:string,index:number){if(!text.trim()||text.length>6000)return;stopVoice();setVoiceError('');setVoiceIndex(index);try{const response=await fetch('/api/ai-twin/voice-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});if(!response.ok)throw new Error(t.voiceUnavailable);const blob=await response.blob();const url=URL.createObjectURL(blob);if(voiceObjectUrl.current)URL.revokeObjectURL(voiceObjectUrl.current);voiceObjectUrl.current=url;const audio=voiceAudio.current;if(!audio)throw new Error(t.voiceUnavailable);audio.src=url;await audio.play().catch(()=>{})}catch{stopVoice();setVoiceError(t.voiceUnavailable)}}
 async function ask(preset?:string){const value=(preset??question).trim();if(!value||pending)return;setQuestion('');setChatError('');setPending(true);setMessages(current=>[...current,{role:'user',content:value},{role:'assistant',content:''}]);let answer='';
  try{const response=await fetch('/api/ai-twin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:value,history:messages.slice(-10),locale})});if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(typeof data.error==='string'?data.error:t.twinUnavailable)}if(!response.body)throw new Error(t.twinUnavailable);const reader=response.body.getReader();const decoder=new TextDecoder();let buffer='';
   const consume=(block:string)=>{const data=block.split(/\r?\n/).filter(line=>line.startsWith('data:')).map(line=>line.slice(5).trim()).join('\n');if(!data||data==='[DONE]')return;try{const event=JSON.parse(data);let delta='';if(event.type==='response.output_text.delta'&&typeof event.delta==='string')delta=event.delta;else if(Array.isArray(event.candidates)){delta=event.candidates.flatMap((candidate:{content?:{parts?:Array<{text?:string}>}})=>candidate.content?.parts||[]).map(part=>typeof part.text==='string'?part.text:'').join('')}if(delta){answer+=delta;setMessages(current=>{const next=[...current];const last=next[next.length-1];if(last?.role==='assistant')next[next.length-1]={role:'assistant',content:answer};return next})}else if(event.type==='error'||event.type==='response.failed'||event.error)throw new Error(t.twinUnavailable)}catch(error){if(error instanceof SyntaxError)return;throw error}};
   while(true){const {value:chunk,done}=await reader.read();buffer+=decoder.decode(chunk||new Uint8Array(),{stream:!done});const blocks=buffer.split(/\r?\n\r?\n/);buffer=blocks.pop()||'';for(const block of blocks)consume(block);if(done)break}if(!answer)throw new Error(t.twinUnavailable)
  }catch(error){setChatError(error instanceof Error?error.message:t.twinUnavailable);setMessages(current=>current[current.length-1]?.role==='assistant'?current.slice(0,-1):current)}finally{setPending(false)}}
 const activeStop=Math.max(journeyStops.findIndex(stop=>stop.id===activeSection),0);
 return <main className="experience" lang={locale} data-journey-stop={activeSection} style={{'--stop-index':activeStop} as React.CSSProperties}>
  <a className="skip-link" href="#philosophy">{locale==='en'?'Skip to content':'Zum Inhalt springen'}</a><div className="scroll-progress" aria-hidden="true"/><div className="journey-ambient" aria-hidden="true"/>
  <nav className="journey-rail" aria-label={locale==='en'?'Journey stops':'Stationen der Reise'}>
   <span className="journey-path" aria-hidden="true"><span className="journey-fill" ref={journeyFillRef}/><span className="journey-traveller" ref={journeyDotRef}><svg className="journey-plane" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"/></svg></span></span>
   {journeyStops.map((stop,i)=><a key={stop.id} href={'#'+stop.id} className={activeSection===stop.id?'journey-stop is-active':'journey-stop'} aria-current={activeSection===stop.id?'true':undefined} aria-label={`${String(i+1).padStart(2,'0')} — ${locale==='en'?stop.en:stop.de}`}><span className="journey-stop-label">{String(i+1).padStart(2,'0')} · {locale==='en'?stop.en:stop.de}</span><i/></a>)}
  </nav>
  <header className={scrolled?'topbar is-scrolled':'topbar'}><Link className="wordmark" href="/en" aria-label="official_pam homepage">official_pam</Link><nav className={menuOpen?'nav-links nav-open':'nav-links'} aria-label="Main navigation">{t.nav.map((item,i)=><a key={item} href={'#'+navIds[i]} className={activeSection===navIds[i]?'is-active':undefined} aria-current={activeSection===navIds[i]?'true':undefined} onClick={()=>setMenuOpen(false)}>{item}</a>)}<a href="#ai-twin" className={activeSection==='ai-twin'?'nav-ai is-active':'nav-ai'}>AI Twin <span>↗</span></a></nav><div className="top-actions"><Link className="locale-switch" href={locale==='en'?'/de':'/en'} aria-label={locale==='en'?'Auf Deutsch':'Switch to English'}>{t.language}</Link><button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen?t.close:t.menu}><span/><span/></button></div></header>

  <section className="hero" id="top"><div className="hero-image"><div className="portrait-mat"><div className="portrait-inner"><Image src="/images/pam-portrait.png" alt="John Pam Emmanuel" fill priority fetchPriority="high" quality={82} sizes="(max-width: 700px) 92vw, 58vw"/><div className="hero-helmet-layer" aria-hidden="true"><Image src="/images/pam-cyborg-reference.jpg" alt="" fill loading="lazy" fetchPriority="low" quality={72} sizes="(max-width: 700px) 69vw, 43vw"/></div><div className="portrait-annotation"><span>OFFICIAL_PAM / THE MIND BEHIND THE MACHINES</span><span>01 — IDENTITY</span></div><span className="hero-model-credit">HUMAN × MACHINE · SUPPLIED ART REFERENCE</span></div></div><span className="hero-index">{t.index}</span></div><div className="hero-copy"><p className="overline"><i/> {t.eyebrow}</p><h1>{t.name}<br/><em>{t.surname}</em></h1><p className="hero-position">{t.position}</p><p className="hero-desc">{t.descriptor}</p><div className="hero-actions"><a className="button button-light" href="#work">{t.work}<span>↗</span></a><a className="text-link" href="#philosophy">{t.about}<span>↓</span></a></div><a className="scroll-cue" href="#philosophy"><span className="scroll-line"/>{t.scroll}</a></div><div className="hero-transition" aria-hidden="true"><span>_P&nbsp; / &nbsp;THE MIND BEHIND THE MACHINES</span><p>{locale==='en'?'THINK BEYOND THE OBVIOUS.':'DENKE ÜBER DAS OFFENSICHTLICHE HINAUS.'}</p><span>ENGINEERING&nbsp; · &nbsp;INTELLIGENCE&nbsp; · &nbsp;CREATIVITY</span></div><span className="hero-counter">01 <b>/</b> 08</span><span className="hero-side-note">OFFICIAL_PAM&nbsp; / &nbsp;BEYOND THE INTERFACE</span></section>

  <section className="manifesto section" id="philosophy"><div className="section-index"><span>01</span><span>{t.beyond}</span></div><div className="manifesto-content"><p className="kicker">{t.beyondText}</p><h2>{splitLines(t.manifesto)}</h2><div className="manifesto-bottom"><span className="side-mark">_P / 01</span><p>{t.manifestoText}</p></div></div></section>

  <section className="engineering section" id="engineering"><div className="section-index"><span>02</span><span>{t.systems}</span></div><div className="engineering-heading"><p className="kicker">A WAY OF SEEING</p><h2>{splitLines(t.engineering)}</h2><p className="section-copy">{t.engineeringCopy}</p></div><div className="discipline-layout"><div className="discipline-list">{t.disciplines.map((item,i)=><div className="discipline" key={item}><span className="discipline-num">0{i+1}</span><span>{item}</span><span className="discipline-cross">↗</span></div>)}</div></div><div className="motion-zone"><div className="motion-intro"><p className="kicker">{locale==='en'?'SELECTED 3D STUDIES':'AUSGEWÄHLTE 3D-STUDIEN'}</p><p>{locale==='en'?'Animated systems, aerial robotics and electric mobility.':'Animierte Systeme, Luftrobotik und Elektromobilität.'}</p></div><MechanicalStudy locale={locale}/></div><div className="visual-research-head"><span>{t.visualResearch}</span><p>{t.visualResearchNote}</p></div><div className="visual-research">{['robot-laboratory.webp','robot-welding.jpg','robot-arm-close.jpg','robotic-conveyor.jpg','humanoid-robot-workshop.jpg','cnc-engineer.webp','factory-machine.webp','assembly-line.webp'].map((name,i)=><figure className={'research-frame research-'+(i+1)} key={name}><Image src={'/images/industrial/'+name} alt={t.imageLabels[i]} fill loading="lazy" quality={70} sizes="(max-width:700px) 48vw, 22vw"/><figcaption>0{i+1}&nbsp; / &nbsp;{t.imageLabels[i]}</figcaption></figure>)}</div></section>

  <section className="work-section section" id="work"><div className="section-index"><span>03</span><span>{t.workEyebrow}</span></div><div className="work-heading"><h2>{splitLines(t.workTitle)}</h2><p>{t.workCopy}</p></div><p className="work-archive-note">PROJECT ARCHIVE&nbsp; / &nbsp;DETAILS AND EVIDENCE IN PROGRESS</p><div className="project-list">{t.projects.map((project,i)=>{const projectHref=projectLinks[project];const detail=project==='Meta Market Assistant'?t.marketAssistantNote:project==='Academic Success'?t.academicSuccessNote:'';return <article className="project-row" key={project}><span className="project-number">0{i+1}</span><div className="project-title-group"><h3>{project}</h3>{detail&&<p className="project-detail">{detail}</p>}</div><span className="project-status">{projectHref?t.projectLinkLabel:detail?t.projectLinkPending:t.caseStatus}</span>{projectHref?<a className="project-arrow" href={projectHref} target="_blank" rel="noopener noreferrer" aria-label={`${t.projectLinkLabel}: ${project}`}>↗</a>:<span className="project-arrow" aria-hidden="true">↗</span>}</article>})}</div><p className="project-note">{t.caseNote}</p></section>

  <section className="journey section" id="journey"><div className="section-index"><span>04</span><span>{t.journey}</span></div><div className="journey-heading"><h2>{splitLines(t.journeyTitle)}</h2><p>{t.journeyCopy}</p></div><div className="timeline"><div className="timeline-group"><div className="timeline-label"><span>01</span><span>{t.education}</span></div><article className="timeline-entry"><span className="timeline-dot"/><div><h3>{t.institutions[0]}</h3><p>Mechatronics Engineering</p></div><span className="timeline-date">—</span></article></div><div className="timeline-group"><div className="timeline-label"><span>02</span><span>{t.experience}</span></div>{t.institutions.slice(1).map((name,i)=><article className="timeline-entry" key={name}><span className="timeline-dot"/><div><h3>{name}</h3><p>{t.roleStatus}</p></div><span className="timeline-date">0{i+1}</span></article>)}</div></div></section>

  <section className="beyond-section section" id="beyond"><div className="section-index"><span>05</span><span>THE CREATIVE / THE HUMAN</span></div><div className="beyond-heading"><h2>{splitLines(t.beyondTitle)}</h2><p>{t.beyondCopy}</p></div><div className="interest-grid">{t.interests.map((item,i)=><div className={'interest interest-'+i} key={item}><span>0{i+1} / PERSONAL PRACTICE</span><strong>{item}</strong><span className="interest-symbol">{['◌','♫','▧','↗','⌘'][i]}</span></div>)}</div></section>

  <section className="twin-section section" id="ai-twin"><div className="section-index"><span>06</span><span>{t.twinLabel}</span></div><div className="twin-layout"><div className="twin-copy"><p className="kicker">THE DIGITAL WORKSPACE</p><h2>{splitLines(t.twinTitle)}</h2><p>{t.twinCopy}</p><div className="twin-disclosure"><span className="status-dot"/><div><strong>{t.twinAI}</strong><p>{t.twinDisclosure}</p></div></div></div><div className="twin-console"><div className="console-top"><span><i/> _P / ASSISTANT</span><span>EN&nbsp;·&nbsp;DE</span></div><div className="console-feed" aria-live="polite" ref={feedRef}><div className="console-message"><span>_P AI</span><p>{t.answer}</p></div>{messages.map((message,index)=>message.role==='user'?<div className="console-user" key={index}><p>{message.content}</p></div>:<div className="console-message" key={index}><span>_P AI</span><p>{message.content|| (pending&&index===messages.length-1?<span className="typing" role="status" aria-label={t.twinBusy}><i/><i/><i/></span>:'')}</p>{message.content&&<div className="voice-actions"><button type="button" className="voice-button" disabled={message.content.length>6000} onClick={()=>void speak(message.content,index)}>{voiceIndex===index?t.speaking:t.listen}<span aria-hidden="true">{voiceIndex===index?'Ⅱ':'▶'}</span></button>{voiceIndex===index&&<><audio ref={voiceAudio} controls autoPlay aria-label={t.speaking} onEnded={stopVoice}/><button type="button" className="voice-stop" onClick={stopVoice}>{locale==='en'?'Stop':'Stopp'}</button></>}</div>}</div>)}</div>{(chatError||voiceError)&&<p className="twin-error" role="status">{chatError||voiceError}</p>}{messages.length===0&&<div className="console-chips">{(locale==='en'?['What are you building?','Tell me about Academic Success','What is your engineering background?']:['Woran arbeitest du gerade?','Erzähl mir von Academic Success','Was ist dein technischer Hintergrund?']).map(chip=><button type="button" key={chip} className="console-chip" disabled={pending} onClick={()=>void ask(chip)}>{chip}</button>)}</div>}<form className="console-input" onSubmit={e=>{e.preventDefault();void ask()}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder={t.twinPlaceholder} aria-label={t.twinPrompt} maxLength={1000} disabled={pending} autoComplete="off" enterKeyHint="send"/><button aria-label={t.send} disabled={pending||!question.trim()}>↑</button></form></div></div></section>

  <section className="closing section" id="contact"><div className="section-index"><span>07</span><span>{t.contactLabel}</span></div><div className="closing-content"><p className="kicker">_P / ALWAYS IN PROGRESS</p><h2>{splitLines(t.contactTitle)}</h2><p>{t.contactCopy}</p><a className="button button-light" href="https://www.linkedin.com/in/emmanueljohn8/" target="_blank" rel="noopener noreferrer">{t.connect}<span>↗</span></a><SocialLinks/><p className="links-pending">{t.linksPending}</p></div></section>

  <footer className="footer"><Link className="wordmark" href="/en">official_pam</Link><span>{t.footer}</span><a href="#top">BACK TO TOP ↑</a><span>© 2026</span></footer>
 </main>
}
