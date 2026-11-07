'use client';

import SketchfabModel from './SketchfabModel';

const studies=[
 {id:'e6151273e4974faca26728eba40c0066',title:'Animated humanoid robot',label:'01 / AUTONOMOUS SYSTEMS',credit:'HUMANOID ROBOT 01 · VAVTRUDNER · CC BY',source:'https://sketchfab.com/3d-models/humanoid-robot-01-e6151273e4974faca26728eba40c0066'},
 {id:'3d24cf2b6c5d4dc78bbaca4fcdce5c0a',title:'Animated inspection drone',label:'02 / AERIAL ROBOTICS',credit:'FLYING DRONE · NE0NS · CC BY',source:'https://sketchfab.com/3d-models/flying-drone-animation-3d24cf2b6c5d4dc78bbaca4fcdce5c0a'},
 {id:'60d4a042a6eb4a1e944b1af2d4e9368b',title:'Mavic 3 Cine drone',label:'03 / AERIAL SYSTEMS',credit:'MAVIC 3 CINE · AURUMJUDA747 · CC BY',source:'https://sketchfab.com/3d-models/mavic-3-cine-60d4a042a6eb4a1e944b1af2d4e9368b'},
];
const bmwEmbed='https://sketchfab.com/models/1a5333e7ffec4eaaba597c58719cee15/embed?autostart=1&autospin=0.12&ui_theme=dark&ui_infos=0&ui_controls=0&ui_hint=0&transparent=1&dnt=1';

function ModelCard({model}:{model:typeof studies[number]}){
 return <article className="motion-study motion-interactive">
  <div className="motion-view">
   <SketchfabModel uid={model.id} title={model.title} autospin={0.1} fallbackUrl={`https://sketchfab.com/models/${model.id}/embed?autostart=1&autospin=0.1&ui_theme=dark&ui_infos=0&ui_controls=0&ui_hint=0&transparent=1&dnt=1`}/>
   <span className="motion-state"><i/> LIVE 3D · ANIMATION</span>
  </div>
  <div className="motion-caption"><span>{model.label}</span><a href={model.source} target="_blank" rel="noreferrer">{model.credit} ↗</a></div>
 </article>
}

export default function MechanicalStudy({locale}:{locale:'en'|'de'}){
 const german=locale==='de';
 return <div className="motion-studies" aria-label={german?'Interaktive 3D-Studien zu Robotik und Mobilität':'Interactive 3D studies in robotics and mobility'}>
  {studies.map(model=><ModelCard key={model.id} model={model}/>)}
  <article className="motion-study motion-car">
   <div className="motion-view">
    <SketchfabModel uid="1a5333e7ffec4eaaba597c58719cee15" title="BMW iX3 3D model, rotating" autospin={0.12} fallbackUrl={bmwEmbed}/>
    <span className="motion-state"><i/> {german?'DREHENDE STUDIE':'ROTATING STUDY'}</span>
   </div>
   <div className="motion-caption"><span>04 / {german?'MOBILITÄT':'MOBILITY'}</span><a href="https://sketchfab.com/3d-models/bmw-ix3-1a5333e7ffec4eaaba597c58719cee15" target="_blank" rel="noreferrer">BMW iX3 · MATTDOESBLENDER · CC BY ↗</a></div>
  </article>
 </div>
}
