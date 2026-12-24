'use client';

/* World-class interaction layer (2026-12): command palette, magnetic CTAs,
   cursor follower, spotlight/tilt cards, live Abuja clock + counters,
   copy-link toast, back-to-top plane, manifesto word scrub.
   Native/CSS/rAF only — zero new dependencies. Everything respects
   prefers-reduced-motion and fine-pointer checks; both themes readable. */

import {useEffect,useMemo,useRef,useState} from 'react';

type Locale='en'|'de';
type Props={locale:Locale;theme:'dark'|'light';soundOn:boolean;onToggleTheme:()=>void;onToggleSound:()=>void};

const stops=[
 {id:'top',en:'Identity',de:'Identität'},{id:'philosophy',en:'Philosophy',de:'Haltung'},
 {id:'engineering',en:'Engineering',de:'Technik'},{id:'work',en:'Work',de:'Arbeit'},
 {id:'journey',en:'Timeline',de:'Zeitleiste'},{id:'beyond',en:'Creative',de:'Kreativ'},
 {id:'ai-twin',en:'AI Twin',de:'AI Twin'},{id:'contact',en:'Contact',de:'Kontakt'},
];
const LINKEDIN='https://www.linkedin.com/in/emmanueljohn8/';

export function toast(message:string){window.dispatchEvent(new CustomEvent('pam-toast',{detail:message}));}

export function Marquee({locale}:{locale:Locale}){
 const items=locale==='en'
  ?['Mechatronics','Machine Learning','Computer Vision','RAG / LLMs','Robotics','Data Science','Full Stack Apps','Intelligent Systems']
  :['Mechatronik','Maschinelles Lernen','Computer Vision','RAG / LLMs','Robotik','Data Science','Full Stack Apps','Intelligente Systeme'];
 const row=[...items,...items];
 return (
  <div className="marquee" aria-hidden="true">
   <div className="marquee-track">
    {row.map((item,i)=><span className="marquee-item" key={i}>{item}<i>✦</i></span>)}
   </div>
  </div>
 );
}

export function LiveDetails({locale}:{locale:Locale}){
 const [time,setTime]=useState('');
 const [counts,setCounts]=useState([0,0,0]);
 const ref=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{
  const fmt=new Intl.DateTimeFormat(locale==='en'?'en-GB':'de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Africa/Lagos'});
  const tick=()=>setTime(fmt.format(new Date()));
  tick();const id=setInterval(tick,1000);return()=>clearInterval(id);
 },[locale]);
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  const targets=[8,6,6];
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setCounts(targets);return;}
  let raf=0;const io=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting)return;io.disconnect();
   const start=performance.now();
   const step=(now:number)=>{const p=Math.min(1,(now-start)/1100);const e=1-Math.pow(1-p,3);
    setCounts(targets.map(t=>Math.round(t*e)));if(p<1)raf=requestAnimationFrame(step);};
   raf=requestAnimationFrame(step);
  },{threshold:.4});
  io.observe(el);return()=>{io.disconnect();cancelAnimationFrame(raf);};
 },[]);
 const labels=locale==='en'?['journey stops','disciplines','projects']:['Stationen','Disziplinen','Projekte'];
 return (
  <div className="live-details" ref={ref}>
   <span className="live-clock"><i className="live-dot"/>Abuja, Nigeria · {time||'--:--:--'} WAT</span>
   <span className="live-stats">
    {counts.map((c,i)=><span key={i}><b>{String(c).padStart(2,'0')}</b> {labels[i]}</span>)}
   </span>
  </div>
 );
}

type Action={id:string;label:string;hint:string;run:()=>void};

export default function WorldClass({locale,theme,soundOn,onToggleTheme,onToggleSound}:Props){
 const de=locale==='de';
 const [open,setOpen]=useState(false);
 const [query,setQuery]=useState('');
 const [active,setActive]=useState(0);
 const [toastMsg,setToastMsg]=useState('');
 const [showTop,setShowTop]=useState(false);
 const inputRef=useRef<HTMLInputElement|null>(null);
 const lastFocus=useRef<Element|null>(null);

 const actions:Action[]=useMemo(()=>{
  const go=(id:string)=>()=>{document.getElementById(id)?.scrollIntoView({behavior:'smooth'});};
  const ext=(url:string)=>()=>{window.open(url,'_blank','noopener,noreferrer');};
  return [
   ...stops.map(s=>({id:'go-'+s.id,label:(de?'Fliegen zu: ':'Fly to: ')+(de?s.de:s.en),hint:de?'Station':'Stop',run:go(s.id)})),
   {id:'theme',label:theme==='dark'?(de?'Heller Modus':'Light mode'):(de?'Dunkler Modus':'Dark mode'),hint:de?'Design':'Theme',run:onToggleTheme},
   {id:'sound',label:soundOn?(de?'Leise Klänge aus':'Soft sound off'):(de?'Leise Klänge an':'Soft sound on'),hint:de?'Klang':'Sound',run:onToggleSound},
   {id:'lang',label:de?'Switch to English':'Auf Deutsch wechseln',hint:de?'Sprache':'Language',run:()=>{window.location.href=de?'/en':'/de';}},
   {id:'copy',label:de?'LinkedIn-Link kopieren':'Copy LinkedIn link',hint:de?'Kontakt':'Contact',run:()=>{
     void navigator.clipboard?.writeText(LINKEDIN).then(()=>toast(de?'LinkedIn-Link kopiert':'LinkedIn link copied')).catch(()=>toast(LINKEDIN));
   }},
   {id:'github',label:'GitHub — official-pam',hint:de?'Profil':'Profile',run:ext('https://github.com/official-pam')},
   {id:'linkedin',label:'LinkedIn — emmanueljohn8',hint:de?'Profil':'Profile',run:ext(LINKEDIN)},
   {id:'instagram',label:'Instagram — _official_pam',hint:de?'Profil':'Profile',run:ext('https://www.instagram.com/_official_pam/')},
   {id:'x',label:'X — official_pam8',hint:de?'Profil':'Profile',run:ext('https://x.com/official_pam8')},
  ];
 },[de,theme,soundOn,onToggleTheme,onToggleSound]);

 const filtered=useMemo(()=>{
  const q=query.trim().toLowerCase();if(!q)return actions;
  return actions.filter(a=>{
   const hay=(a.label+' '+a.hint).toLowerCase();let i=0;
   for(const ch of q){i=hay.indexOf(ch,i);if(i<0)return false;i++;}
   return true;
  });
 },[actions,query]);

 useEffect(()=>{setActive(0);},[query,open]);
 useEffect(()=>{
  const onKey=(e:KeyboardEvent)=>{
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setOpen(o=>!o);}
   if(e.key==='Escape')setOpen(false);
  };
  const onOpen=()=>setOpen(true);
  const onToast=(e:Event)=>{setToastMsg((e as CustomEvent<string>).detail);};
  window.addEventListener('keydown',onKey);
  window.addEventListener('pam-palette',onOpen);
  window.addEventListener('pam-toast',onToast);
  return()=>{window.removeEventListener('keydown',onKey);window.removeEventListener('pam-palette',onOpen);window.removeEventListener('pam-toast',onToast);};
 },[]);
 useEffect(()=>{
  if(!toastMsg)return;const id=setTimeout(()=>setToastMsg(''),2600);return()=>clearTimeout(id);
 },[toastMsg]);
 useEffect(()=>{
  if(open){lastFocus.current=document.activeElement;setQuery('');requestAnimationFrame(()=>inputRef.current?.focus());}
  else if(lastFocus.current instanceof HTMLElement)lastFocus.current.focus();
 },[open]);
 useEffect(()=>{
  const onScroll=()=>setShowTop(window.scrollY>window.innerHeight*1.2);
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  return()=>window.removeEventListener('scroll',onScroll);
 },[]);

 /* Magnetic CTAs + cursor follower + spotlight/tilt (fine pointer only) */
 useEffect(()=>{
  if(!window.matchMedia('(pointer: fine)').matches)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const dot=document.createElement('div');dot.className='cursor-follower';dot.setAttribute('aria-hidden','true');
  document.body.appendChild(dot);
  let mx=-100,my=-100,fx=-100,fy=-100,raf=0,hover=false;
  const loop=()=>{fx+=(mx-fx)*.16;fy+=(my-fy)*.16;
   dot.style.transform=`translate(${fx}px,${fy}px) translate(-50%,-50%) scale(${hover?2.1:1})`;
   raf=requestAnimationFrame(loop);};
  raf=requestAnimationFrame(loop);
  const magnetic=new WeakMap<HTMLElement,boolean>();
  const onMove=(e:PointerEvent)=>{
   mx=e.clientX;my=e.clientY;
   const t=e.target as HTMLElement;
   hover=!!t.closest('a,button,input,.project-row,.interest,.discipline');
   dot.classList.toggle('is-hover',hover);
   const mag=t.closest<HTMLElement>('.button,.top-toggle,.social-link,.locale-switch');
   if(mag){
    const r=mag.getBoundingClientRect();
    const dx=(e.clientX-(r.left+r.width/2))*.18,dy=(e.clientY-(r.top+r.height/2))*.28;
    mag.style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
    magnetic.set(mag,true);
   }
   const card=t.closest<HTMLElement>('.project-row,.interest');
   if(card){
    const r=card.getBoundingClientRect();
    const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
    card.style.setProperty('--mx',(px*100).toFixed(1)+'%');
    card.style.setProperty('--my',(py*100).toFixed(1)+'%');
    card.style.transform=`perspective(900px) rotateX(${((.5-py)*3).toFixed(2)}deg) rotateY(${((px-.5)*3).toFixed(2)}deg)`;
   }
  };
  const onOut=(e:PointerEvent)=>{
   const t=e.target as HTMLElement;
   const mag=t.closest<HTMLElement>('.button,.top-toggle,.social-link,.locale-switch');
   if(mag&&magnetic.get(mag)){mag.style.transform='';magnetic.delete(mag);}
   const card=t.closest<HTMLElement>('.project-row,.interest');
   if(card&&!card.contains(e.relatedTarget as Node))card.style.transform='';
  };
  window.addEventListener('pointermove',onMove,{passive:true});
  window.addEventListener('pointerout',onOut,{passive:true});
  return()=>{cancelAnimationFrame(raf);dot.remove();
   window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerout',onOut);};
 },[]);

 /* Manifesto word scrub */
 useEffect(()=>{
  const words=[...document.querySelectorAll<HTMLElement>('.manifesto-word')];
  if(!words.length)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   words.forEach(w=>{w.style.opacity='1';});return;
  }
  let raf=0;
  const update=()=>{
   const el=words[0].parentElement;if(!el)return;
   const r=el.getBoundingClientRect();
   const p=Math.min(1,Math.max(0,(window.innerHeight*.88-r.top)/(window.innerHeight*.62)));
   const lit=Math.floor(p*words.length);
   words.forEach((w,i)=>{w.style.opacity=i<lit?'1':'0.16';});
  };
  const onScroll=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(update);};
  update();window.addEventListener('scroll',onScroll,{passive:true});
  return()=>{window.removeEventListener('scroll',onScroll);cancelAnimationFrame(raf);};
 },[]);

 const run=(a:Action)=>{setOpen(false);a.run();};
 return (
  <>
   {open&&(
    <div className="palette-backdrop" onClick={()=>setOpen(false)}>
     <div className="palette" role="dialog" aria-modal="true" aria-label={de?'Befehlspalette':'Command palette'}
       onClick={e=>e.stopPropagation()}
       onKeyDown={e=>{
        if(e.key==='ArrowDown'){e.preventDefault();setActive(a=>Math.min(filtered.length-1,a+1));}
        if(e.key==='ArrowUp'){e.preventDefault();setActive(a=>Math.max(0,a-1));}
        if(e.key==='Enter'&&filtered[active]){e.preventDefault();run(filtered[active]);}
        if(e.key==='Tab'){e.preventDefault();inputRef.current?.focus();}
       }}>
      <input ref={inputRef} className="palette-input" value={query} onChange={e=>setQuery(e.target.value)}
        placeholder={de?'Station, Aktion oder Profil suchen …':'Search stops, actions, profiles …'}
        aria-label={de?'Suchen':'Search'}/>
      <ul className="palette-list" role="listbox">
       {filtered.map((a,i)=>(
        <li key={a.id}>
         <button type="button" role="option" aria-selected={i===active}
          className={i===active?'palette-item is-active':'palette-item'}
          onMouseEnter={()=>setActive(i)} onClick={()=>run(a)}>
          <span>{a.label}</span><small>{a.hint}</small>
         </button>
        </li>
       ))}
       {filtered.length===0&&<li className="palette-empty">{de?'Nichts gefunden':'Nothing found'}</li>}
      </ul>
      <p className="palette-foot">↑↓ {de?'wählen':'navigate'} · Enter {de?'öffnen':'open'} · Esc {de?'schließen':'close'}</p>
     </div>
    </div>
   )}
   {toastMsg&&<div className="pam-toast" role="status">{toastMsg}</div>}
   <button type="button" className={showTop?'to-top is-visible':'to-top'}
     aria-label={de?'Zurück nach oben':'Back to top'} title={de?'Zurück nach oben':'Back to top'}
     onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.2 5.2L21 10l-5 2.4 1 6.1-5-3.2-5 3.2 1-6.1L3 10l6.8-1.8z" fill="currentColor" transform="rotate(0 12 12)"/></svg>
    <span aria-hidden="true">↑</span>
   </button>
  </>
 );
}
