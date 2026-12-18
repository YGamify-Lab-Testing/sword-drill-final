import React, { useState, useRef } from 'react';
import physical from '../data/geoAtlasPhysical.json';
import manifest from '../data/geoAtlasManifest.json';
import {WIDTH,HEIGHT,MAX_ZOOM,xy,coordinates,viewport,mapPoint,zoomAround,moveView,clamp,intersects,terrainTiles} from './geoAtlasGeometry.mjs';
import { ArrowLeft, MapPin, Compass, CheckCircle, XCircle, Trophy } from 'lucide-react';

// Approximate city centers; geographic reference: https://www.openbible.info/geo/ (CC BY 4.0).
// Scripture clues are original paraphrases. Sites with unresolved identifications are omitted.
const places = [["Jerusalem",31.78,35.23,"David captured this city and made it his capital.","2 Samuel 5:6–9","Hebron|Jericho|Bethlehem","Kings"],["Jericho",31.87,35.44,"Israel marched around the walls of this city before they fell.","Joshua 6:1–20","Ai|Gibeon|Hazor","Conquest"],["Bethlehem",31.7,35.2,"In which town of Judea was Jesus born?","Matthew 2:1","Nazareth|Hebron|Jericho","Gospels"],["Nazareth",32.7,35.3,"In which Galilean town did Jesus grow up?","Luke 2:39–40","Capernaum|Cana|Bethlehem","Gospels"],["Capernaum",32.88,35.58,"Jesus left Nazareth and settled in this lakeside town.","Matthew 4:13","Tiberias|Nazareth|Bethlehem","Gospels"],["Damascus",33.51,36.29,"Saul was traveling toward this city when he encountered Jesus.","Acts 9:1–9","Antioch|Tarsus|Jerusalem","Acts"],["Hebron",31.53,35.1,"Where was Abraham's burial cave of Machpelah?","Genesis 23:19","Shechem|Bethel|Beersheba","Patriarchs"],["Shechem",32.21,35.28,"At which place did Joshua gather all the tribes to renew their covenant?","Joshua 24:1","Shiloh|Hebron|Gilgal","Conquest"],["Beersheba",31.25,34.8,"Abraham and Abimelech made a covenant at this well-associated place.","Genesis 21:31–33","Hebron|Bethel|Shechem","Patriarchs"],["Bethel",31.93,35.22,"Jacob named this place after dreaming of a ladder reaching heaven.","Genesis 28:10–19","Shechem|Hebron|Haran","Patriarchs"],["Shiloh",32.06,35.29,"Where did Israel set up the tent of meeting after the conquest?","Joshua 18:1","Jericho|Bethel|Hebron","Conquest"],["Gaza",31.5,34.47,"In which Philistine city did Samson bring down the temple pillars?","Judges 16:21–30","Ashdod|Ashkelon|Ekron","Conquest"],["Ashdod",31.79,34.66,"The Philistines placed the captured ark in Dagon's temple in this city.","1 Samuel 5:1–2","Gath|Gaza|Ekron","Kings"],["Samaria",32.28,35.19,"Omri purchased a hill and built this capital of the northern kingdom.","1 Kings 16:24","Jerusalem|Tirzah|Jezreel","Kings"],["Jezreel",32.56,35.33,"Naboth's vineyard was beside Ahab's palace in which city?","1 Kings 21:1","Samaria|Megiddo|Jericho","Kings"],["Joppa",32.05,34.75,"From which port did Jonah board a ship to flee toward Tarshish?","Jonah 1:3","Tyre|Sidon|Caesarea","Prophets"],["Nineveh",36.36,43.15,"Which city was Jonah commanded to warn?","Jonah 1:2","Babylon|Susa|Damascus","Prophets"],["Babylon",32.54,44.42,"Nebuchadnezzar brought Daniel and other Judean captives to this city.","Daniel 1:1–6","Nineveh|Susa|Memphis","Exile"],["Susa",32.19,48.26,"Which citadel was the setting of Esther's royal story?","Esther 1:2","Babylon|Nineveh|Persepolis","Exile"],["Haran",36.86,39.03,"Terah and his family settled here before Abram went to Canaan.","Genesis 11:31; 12:4","Shechem|Damascus|Hebron","Patriarchs"],["Tyre",33.27,35.19,"Hiram, king of this coastal city, supplied David with cedar.","2 Samuel 5:11","Sidon|Joppa|Gaza","Kings"],["Sidon",33.56,35.37,"Jezebel's father Ethbaal was king of the people associated with this city.","1 Kings 16:31","Tyre|Gaza|Joppa","Kings"],["Caesarea",32.5,34.89,"Cornelius the centurion lived in this coastal city.","Acts 10:1","Joppa|Tyre|Tarsus","Acts"],["Tarsus",36.92,34.9,"Paul identified this Cilician city as his birthplace.","Acts 22:3","Antioch|Damascus|Ephesus","Acts"],["Antioch (Syria)",36.2,36.16,"Where were Jesus' disciples first called Christians?","Acts 11:26","Jerusalem|Tarsus|Corinth","Acts"],["Ephesus",37.94,27.34,"Demetrius the silversmith stirred up a riot over Artemis in which city?","Acts 19:23–41","Corinth|Athens|Philippi","Acts"],["Philippi",41.01,24.29,"Paul and Silas prayed and sang in prison here before an earthquake.","Acts 16:12–26","Thessalonica|Berea|Corinth","Acts"],["Thessalonica",40.64,22.94,"Paul reasoned in a synagogue for three Sabbaths in which city?","Acts 17:1–4","Philippi|Athens|Corinth","Acts"],["Berea",40.52,22.2,"The people of this city examined the Scriptures daily after hearing Paul.","Acts 17:10–11","Philippi|Thessalonica|Athens","Acts"],["Athens",37.97,23.72,"Paul spoke about an altar to an unknown god in this city.","Acts 17:22–23","Corinth|Ephesus|Rome","Acts"],["Corinth",37.91,22.88,"Paul met Aquila and Priscilla and worked as a tentmaker here.","Acts 18:1–3","Athens|Ephesus|Philippi","Acts"],["Rome",41.9,12.5,"Which city did Paul finally reach as a prisoner at the end of Acts?","Acts 28:14–16","Athens|Corinth|Jerusalem","Acts"],["Paphos",34.76,32.41,"On Cyprus, Paul confronted Elymas the magician in this city.","Acts 13:6–12","Salamis|Perga|Tarsus","Acts"],["Perga",36.96,30.85,"John Mark left Paul and Barnabas at this city in Pamphylia.","Acts 13:13","Paphos|Tarsus|Iconium","Acts"],["Iconium",37.87,32.48,"Paul and Barnabas fled this city for Lystra and Derbe.","Acts 14:1–6","Perga|Ephesus|Tarsus","Acts"],["Smyrna",38.42,27.14,"Which of the seven churches was warned of imprisonment and urged to remain faithful unto death?","Revelation 2:8–11","Ephesus|Sardis|Laodicea","Revelation"],["Pergamum",39.12,27.18,"Which church was told it dwelt where Satan's throne was?","Revelation 2:12–13","Smyrna|Sardis|Philadelphia","Revelation"],["Sardis",38.49,28.04,"Which church had a reputation for being alive but was described as dead?","Revelation 3:1","Smyrna|Pergamum|Laodicea","Revelation"],["Laodicea",37.84,29.11,"Which church was rebuked for being lukewarm?","Revelation 3:14–16","Sardis|Smyrna|Ephesus","Revelation"],["Philadelphia",38.35,28.52,"Which church was told an open door had been set before it?","Revelation 3:7–8","Sardis|Pergamum|Smyrna","Revelation"]];

const shuffle = (items) => {const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const rounds = 5;
export const distanceKm = (a,b) => {
  const r=Math.PI/180, dLat=(b[0]-a[0])*r,dLon=(b[1]-a[1])*r;
  const h=Math.sin(dLat/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLon/2)**2;
  return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));
};
export const geoPoints = (d) => d<=5?1000:d<=20?800:d<=50?600:d<=100?400:d<=250?200:0;
const fitResult=(pin,answer)=>{
 const a=xy(...pin),b=xy(...answer),spanX=Math.abs(a[0]-b[0]),spanY=Math.abs(a[1]-b[1]);
 const z=clamp(Math.min(WIDTH/Math.max(spanX*1.45,WIDTH/10),HEIGHT/Math.max(spanY*1.45,HEIGHT/10)),1,10);
 return viewport(z,(a[0]+b[0])/2,(a[1]+b[1])/2);
};
function Atlas({pin,setPin,answer,reveal}){
 const ref=useRef(null),[view,setView]=useState(()=>viewport()),[style,setStyle]=useState(manifest.relief?'relief':'physical'),[imageError,setImageError]=useState(false);
 const pointers=useRef(new Map()),gesture=useRef(null);
 const terrain=style==='relief'&&manifest.relief&&!imageError;
 const displayView=reveal&&pin?fitResult(pin,answer):view;
 const center=(v)=>[v.x+v.w/2,v.y+v.h/2];
 const fraction=(e)=>{const r=ref.current.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];};
 const pixelDistance=(a,b)=>{const r=ref.current.getBoundingClientRect();return Math.hypot((a[0]-b[0])*r.width,(a[1]-b[1])*r.height);};
 const midpoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const down=(e)=>{
  if(reveal||e.pointerType==='mouse'&&e.button!==0)return;
  const f=fraction(e);pointers.current.set(e.pointerId,f);e.currentTarget.setPointerCapture(e.pointerId);
  const points=[...pointers.current.values()];
  if(points.length===1)gesture.current={mode:'tap',start:f,base:view};
  else if(points.length===2){const mid=midpoint(...points);gesture.current={mode:'pinch',base:view,mid,dist:Math.max(1,pixelDistance(...points))};}
  else gesture.current={mode:'blocked'};
 };
 const move=(e)=>{
  if(reveal||!pointers.current.has(e.pointerId)||!gesture.current)return;
  const f=fraction(e);pointers.current.set(e.pointerId,f);const g=gesture.current,points=[...pointers.current.values()];
  if(g.mode==='pinch'&&points.length===2){
   const mid=midpoint(...points),z=clamp(g.base.z*pixelDistance(...points)/g.dist,1,MAX_ZOOM);
   const zoomed=zoomAround(g.base,z,...g.mid);setView(moveView(zoomed,(g.mid[0]-mid[0])*zoomed.w,(g.mid[1]-mid[1])*zoomed.h));
  }else if(points.length===1&&(g.mode==='tap'||g.mode==='drag')){
   if(g.mode==='tap'&&pixelDistance(f,g.start)>7)g.mode='drag';
   if(g.mode==='drag')setView(moveView(g.base,(g.start[0]-f[0])*g.base.w,(g.start[1]-f[1])*g.base.h));
  }
 };
 const finish=(e,cancel=false)=>{
  if(!pointers.current.has(e.pointerId))return;
  const g=gesture.current,f=fraction(e);pointers.current.delete(e.pointerId);
  if(!cancel&&!reveal&&g?.mode==='tap'&&pointers.current.size===0&&pixelDistance(f,g.start)<=7)setPin(coordinates(...mapPoint(g.base,...f)));
  if(pointers.current.size===0)gesture.current=null;else gesture.current={mode:'blocked'};
 };
 const key=(e)=>{
  if(reveal)return;
  const dx=view.w*.12,dy=view.h*.12;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','+','-'].includes(e.key))e.preventDefault();else return;
  if(e.key==='Enter'||e.key===' ')setPin(coordinates(...center(view)));
  else if(e.key==='+'||e.key==='-')setView(v=>zoomAround(v,e.key==='+'?v.z*2:v.z/2,.5,.5));
  else setView(v=>moveView(v,e.key==='ArrowLeft'?-dx:e.key==='ArrowRight'?dx:0,e.key==='ArrowUp'?-dy:e.key==='ArrowDown'?dy:0));
 };
 const changeZoom=(factor)=>setView(v=>zoomAround(v,v.z*factor,.5,.5));
 const scale=1/displayView.z;
 const mark=(p,color,label)=>{
  const [x,y]=xy(...p),d=scale;
  const labelX=clamp(x+13*d,displayView.x+5*d,displayView.x+displayView.w-62*d);
  return <g pointerEvents="none"><circle cx={x} cy={y} r={10*d} fill={color} opacity=".24"/><circle cx={x} cy={y} r={5.5*d} fill={color} stroke="white" strokeWidth={2*d}/>{label&&<text x={labelX} y={Math.max(y-11*d,displayView.y+14*d)} fill="white" stroke="#142b35" strokeWidth={3*d} paintOrder="stroke" fontSize={13*d} fontWeight="bold">{label}</text>}</g>;
 };
 const regions=[
 [34.8,18.5,'Mediterranean Sea',1,'water'],[42,34.2,'Black Sea',1,'water'],[27.7,35.2,'Red Sea',1,'water'],[28.4,48.4,'Persian Gulf',1,'water'],[36.8,23.4,'Aegean Sea',2,'water'],[35.1,33.1,'Cyprus',2,'land'],[38.3,33.5,'Anatolia',1,'land'],[31,28.5,'Egypt',1,'land'],[28.1,42.2,'Arabian Desert',1,'land'],[36.5,44.4,'Mesopotamia',2,'land'],[30.2,31.2,'Nile',3,'land'],[34.6,43.8,'Tigris',3,'land'],[35.2,39.8,'Euphrates',3,'land'],[32.84,35.61,'Sea of Galilee',6,'water'],[31.5,35.52,'Dead Sea',5,'water']
 ];
 const labels=regions.filter(([lat,lon,,min])=>{const [x,y]=xy(lat,lon);return displayView.z>=min&&x>displayView.x+20*scale&&x<displayView.x+displayView.w-20*scale&&y>displayView.y+12*scale&&y<displayView.y+displayView.h-12*scale;});
 const source=terrain?manifest.source:'Natural Earth physical geography';
 return <div className="space-y-2">
 <div className="flex flex-wrap items-center gap-2 text-xs"><div className="flex bg-slate-900 rounded-lg p-1 gap-1" role="group" aria-label="Map appearance"><button type="button" disabled={!manifest.relief||imageError} aria-pressed={terrain} onClick={()=>setStyle('relief')} className={'rounded-md px-3 py-2 min-h-[36px] '+(terrain?'bg-amber-600 text-slate-950 font-bold':'text-slate-300 disabled:opacity-40')}>Terrain</button><button type="button" aria-pressed={!terrain} onClick={()=>setStyle('physical')} className={'rounded-md px-3 py-2 min-h-[36px] '+(!terrain?'bg-slate-600 text-white font-bold':'text-slate-300')}>Physical</button></div><span className="flex-1 text-right text-slate-300">{Number(displayView.z.toFixed(1))}×</span></div>
 <div className="relative overflow-hidden rounded-xl border border-slate-600 bg-[#16475c]" data-no-pull-refresh="true">
 <svg ref={ref} viewBox={[displayView.x,displayView.y,displayView.w,displayView.h].join(' ')} preserveAspectRatio="none" role="img" aria-label="Interactive physical map of the Mediterranean and Near East. Tap to place a pin; drag or pinch to explore. Keyboard arrows pan, Enter drops a pin." tabIndex={reveal?-1:0} onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)} className="w-full cursor-crosshair focus:outline-none focus:ring-2 focus:ring-amber-300" style={{touchAction:reveal?'pan-y':'none',display:'block',aspectRatio:WIDTH+'/'+HEIGHT}}>
 <defs><linearGradient id="geo-water" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2d6984"/><stop offset="1" stopColor="#123f58"/></linearGradient><linearGradient id="geo-land" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#8ca47a"/><stop offset=".35" stopColor="#b5b796"/><stop offset=".72" stopColor="#d3b483"/><stop offset="1" stopColor="#c59d6a"/></linearGradient></defs>
 <rect width={WIDTH} height={HEIGHT} fill="url(#geo-water)"/>
 <g fill="url(#geo-land)" stroke="#486b72" strokeWidth=".4" fillRule="evenodd">{physical.land.map((d,i)=><path key={i} d={d}/>)}</g>
 <g fill="#326980" stroke="#376578" strokeWidth=".25" fillRule="evenodd">{physical.lakes.map((d,i)=><path key={i} d={d}/>)}</g>
 {terrain&&<><image href={(process.env.PUBLIC_URL||'')+'/geo-atlas/overview.jpg'} x="0" y="0" width={WIDTH} height={HEIGHT} preserveAspectRatio="none" onError={()=>setImageError(true)}/>{manifest.detail&&displayView.z>=2.5&&terrainTiles.filter(t=>intersects(displayView,t)).map(t=><image key={t.id} href={(process.env.PUBLIC_URL||'')+'/geo-atlas/tile-'+t.id+'.jpg'} x={t.x} y={t.y} width={t.w} height={t.h} preserveAspectRatio="none"/>)}</>}
 <g fill="none" stroke={terrain?'#79c4db':'#387e9c'} strokeWidth={Math.max(.14,.6*scale)} strokeLinecap="round" opacity={terrain ? .48 : .85}>{physical.rivers.map((d,i)=><path key={i} d={d}/>)}</g>
 {labels.map(([lat,lon,label,,kind])=>{const [x,y]=xy(lat,lon);return <text key={label} x={x} y={y} fontSize={11*scale} fill={kind==='water'?'#e4f3fb':'#f6edcf'} stroke="#253c42" strokeWidth={2.1*scale} paintOrder="stroke" textAnchor="middle" fontStyle="italic" pointerEvents="none">{label}</text>;})}
 {reveal&&pin&&<line x1={xy(...pin)[0]} y1={xy(...pin)[1]} x2={xy(...answer)[0]} y2={xy(...answer)[1]} stroke="#ffe8a6" strokeWidth={2*scale} strokeDasharray={5*scale+' '+4*scale}/>}
 {pin&&mark(pin,'#e55048',reveal?'Your pin':'')}{reveal&&mark(answer,'#18a85e','Target')}
 </svg>
 <div className="absolute top-2 right-2 bg-slate-950/70 rounded p-1.5 text-white text-xs font-semibold pointer-events-none" aria-hidden="true">N ↑</div>
 {!reveal&&<div className="absolute bottom-2 right-2 flex flex-col gap-1"><button type="button" disabled={view.z>=MAX_ZOOM} onClick={()=>changeZoom(2)} className="w-11 h-11 bg-slate-950/85 text-white rounded-lg text-xl font-bold border border-slate-500 disabled:opacity-40" aria-label="Zoom in">+</button><button type="button" disabled={view.z<=1} onClick={()=>changeZoom(.5)} className="w-11 h-11 bg-slate-950/85 text-white rounded-lg text-xl font-bold border border-slate-500 disabled:opacity-40" aria-label="Zoom out">−</button><button type="button" onClick={()=>setView(viewport())} className="w-11 h-11 bg-slate-950/85 text-white rounded-lg border border-slate-500 text-xs" aria-label="Reset map view">Reset</button></div>}
 <div className="absolute left-2 bottom-2 bg-slate-950/75 rounded px-1.5 py-1 text-[10px] text-white pointer-events-none text-center" style={{width:"20%"}}><div className="border-b-2 border-l-2 border-r-2 border-white h-1"/>{Math.round(distanceKm(coordinates(...mapPoint(displayView,.05,.9)),coordinates(...mapPoint(displayView,.25,.9))))} km</div>
 </div>
 {!reveal&&<p className="text-xs text-slate-300">Tap to drop or move your pin · Drag to pan · Pinch or use +/− to zoom.</p>}
 <p className="text-[11px] text-slate-400">{source} · Made with <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer" className="underline">Natural Earth</a>{terrain&&manifest.source.startsWith('NASA')&&<> · <a href="https://earthdata.nasa.gov/" target="_blank" rel="noreferrer" className="underline">NASA Earthdata</a></>} · Modern physical geography; approximate ancient sites. No modern borders or city answers.</p>
 </div>;
}
export default function BibleGeoGuesser({onBack,onComplete,onFeedback}){
 const [mode,setMode]=useState(null),[pool,setPool]=useState([]),[index,setIndex]=useState(0),[score,setScore]=useState(0),[choice,setChoice]=useState(null),[pin,setPin]=useState(null),[result,setResult]=useState(null),[finished,setFinished]=useState(false),[saving,setSaving]=useState(false),[saved,setSaved]=useState(null),[hint,setHint]=useState(false);
 const locked=useRef(false),claimed=useRef(false),session=useRef('');
 const start=(m)=>{setMode(m);setPool(shuffle(places).slice(0,rounds).map(p=>({p,options:shuffle([p[0],...p[5].split('|')])})));setIndex(0);setScore(0);setChoice(null);setPin(null);setResult(null);setFinished(false);setSaved(null);setHint(false);locked.current=false;claimed.current=false;session.current='geo-'+Date.now()+'-'+Math.random().toString(36).slice(2,10);};
 const q=pool[index],p=q?.p;
 const submit=()=>{if(locked.current||!p||(mode==='trivia'?!choice:!pin))return;locked.current=true;const d=mode==='map'?distanceKm(pin,[p[1],p[2]]):null;const raw=mode==='map'?geoPoints(d):choice===p[0]?1000:0;const pts=Math.floor(raw*(hint ? 0.8 : 1));setScore(s=>s+pts);setResult({pts,d,correct:mode==='map'?d<=20:choice===p[0]});onFeedback?.(mode==='map'?d<=20:choice===p[0]);};
 const next=async()=>{if(!result||claimed.current)return;if(index<rounds-1){setIndex(i=>i+1);setChoice(null);setPin(null);setResult(null);setHint(false);locked.current=false;return;}claimed.current=true;setFinished(true);setSaving(true);try{const response=await onComplete({score,points:Math.floor(score/100),sessionId:session.current,mode,correct:score>0});setSaved(response||{success:false,error:'Reward could not be confirmed.'});}catch(e){setSaved({success:false,error:'Reward could not be confirmed.'});}finally{setSaving(false);}};
 return <div className="space-y-4 max-w-3xl mx-auto pb-6">
 <div className="flex items-center gap-3"><button type="button" disabled={saving} onClick={onBack} className="p-2 rounded-lg bg-slate-800 text-amber-300" aria-label="Back to bonus quizzes"><ArrowLeft size={22}/></button><div><h2 className="font-bold text-xl text-amber-300 flex items-center gap-2"><Compass size={24}/> Bible GeoGuesser</h2><p className="text-xs text-slate-400">Explore the Scriptures. Discover the ancient world.</p></div></div>
 {!mode?<div className="rounded-2xl bg-gradient-to-br from-amber-900/40 to-slate-800 border border-amber-700 p-5 space-y-4"><h3 className="text-2xl font-bold text-amber-100">Choose your expedition</h3><p className="text-sm text-slate-300">Five randomized locations from 40 biblical places. Earn up to 5,000 geography points and 50 Sword Drill points per expedition before reward limits.</p><button onClick={()=>start('trivia')} className="w-full text-left rounded-xl bg-slate-700 p-4 hover:bg-slate-600"><strong className="text-amber-200">Geography Trivia</strong><p className="text-sm text-slate-200">Choose the city or location from four answers.</p></button><button onClick={()=>start('map')} className="w-full text-left rounded-xl bg-amber-800 p-4 hover:bg-amber-700"><strong className="text-amber-100 flex gap-2"><MapPin size={18}/> Pin the Location</strong><p className="text-sm text-amber-100">Drop a pin and earn points for geographical accuracy.</p></button></div>:finished?<div className="rounded-2xl border border-amber-600 p-6 bg-slate-800 text-center space-y-4"><Trophy className="mx-auto text-amber-300" size={48}/><h3 className="text-2xl text-amber-200 font-bold">Expedition complete!</h3><p className="text-3xl font-bold text-white">{score.toLocaleString()} / 5,000</p><p className="text-slate-300">{saving?'Saving rewards…':saved?.success?'+'+saved.points+' Sword Drill points earned':saved?.error||'No reward confirmed'}</p><button disabled={saving} onClick={()=>setMode(null)} className="rounded-xl bg-amber-500 text-slate-950 font-bold px-5 py-3 disabled:opacity-50">New expedition</button></div>:q&&<div className="space-y-3">
 <div className="flex justify-between text-xs font-bold text-amber-200"><span>ROUND {index+1} / {rounds}</span><span>{score.toLocaleString()} / 5,000</span></div><div className="h-2 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-amber-400" style={{width:((index+(result?1:0))/rounds*100)+'%'}}/></div>
 <div className="rounded-xl border border-amber-700 bg-slate-800 p-4"><p className="text-xs uppercase tracking-widest text-amber-400 mb-2">{p[6]}</p><p className="text-lg font-semibold text-white">{p[3]}</p></div>
 {mode==='trivia'?<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{q.options.map(o=><button key={o} disabled={!!result} onClick={()=>setChoice(o)} className={'text-left rounded-xl p-3 border-2 font-medium '+(result&&o===p[0]?'border-emerald-400 bg-emerald-900':result&&choice===o?'border-red-400 bg-red-900':choice===o?'border-amber-300 bg-amber-900':'border-slate-600 bg-slate-800')}>{o}</button>)}</div>:<Atlas key={index} pin={pin} setPin={setPin} answer={[p[1],p[2]]} reveal={!!result}/>}
 {!result&&<><button onClick={()=>setHint(true)} disabled={hint} className="text-sm text-amber-300 underline disabled:opacity-70">Scripture hint (20% score reduction)</button>{hint&&<p className="text-sm text-slate-300">{p[4]}</p>}<button disabled={mode==='map'?!pin:!choice} onClick={submit} className="w-full bg-amber-500 text-slate-950 font-bold p-3 rounded-xl disabled:opacity-40">Confirm {mode==='map'?'location':'answer'}</button></>}
 {result&&<div className="rounded-xl bg-slate-800 border border-slate-600 p-4 space-y-2"><div className="flex gap-2 items-center text-lg font-bold text-amber-100">{result.correct?<CheckCircle className="text-emerald-400"/>:<XCircle className="text-red-400"/>}{p[0]} <span className="ml-auto text-amber-300">+{result.pts}</span></div>{result.d!==null&&<p className="text-sm text-slate-300">{Math.round(result.d)} km from the approximate city center.</p>}<p className="text-sm text-slate-300">Read: {p[4]}</p><button onClick={next} className="w-full rounded-lg p-3 bg-amber-500 text-slate-950 font-bold">{index===rounds-1?'Finish expedition':'Next location'}</button></div>}
 </div>}
 <p className="text-xs text-slate-500">Geography reference: <a href="https://www.openbible.info/geo/" target="_blank" rel="noreferrer" className="underline">OpenBible.info Bible Geocoding</a>. Locations approximate.</p>
 </div>;
}

