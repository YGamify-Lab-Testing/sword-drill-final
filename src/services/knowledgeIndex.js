import {BIBLICAL_LOCATIONS} from '../data/biblicalGeography';
import {GOSPEL_HARMONY} from '../data/gospelHarmony';
import {NT_QUOTES_OT} from '../data/ntUsesOT';
import {TOPICAL_CHAINS} from '../data/topicalChains';
import {CHRISTOLOGICAL_PROPHECIES} from '../data/christologicalProphecies';
import {THEMATIC_CROSS_REFS} from '../data/thematicCrossRefs';
import {PASSAGE_OUTLINES} from '../data/passageOutlines';
import {BIBLICAL_CONTEXT} from '../data/biblicalContext';
import {KNOWLEDGE_LINKS} from './academyWorkspace';

const normalize=s=>String(s||'').toLowerCase().replace(/[–—]/g,'-').replace(/\bpsalms?\b/g,'psalm').replace(/\s+/g,' ').trim();
const refs=values=>[...new Set(values.filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim()))];
const splitRef=s=>String(s||'').split(';').map(v=>v.trim()).filter(Boolean);
// Match overlapping verse intervals in the same book/chapter. No inferred cross-chapter ranges.
export function referenceInterval(value){
 const m=normalize(value).match(/^(.+?)\s+(\d+):(\d+)(?:-(\d+))?$/);
 if(!m)return null;
 const start=Number(m[3]),end=Number(m[4]||m[3]);
 return start>0&&end>=start?{book:m[1],chapter:Number(m[2]),start,end}:null;
}
export function referencesOverlap(a,b){
 if(normalize(a)===normalize(b))return true;
 const x=referenceInterval(a),y=referenceInterval(b);
 return Boolean(x&&y&&x.book===y.book&&x.chapter===y.chapter&&x.start<=y.end&&y.start<=x.end);
}
export function buildKnowledgeIndex({base=KNOWLEDGE_LINKS,locations=BIBLICAL_LOCATIONS,gospels=GOSPEL_HARMONY,quotes=NT_QUOTES_OT,topics=TOPICAL_CHAINS,prophecies=CHRISTOLOGICAL_PROPHECIES,themes=THEMATIC_CROSS_REFS,outlines=PASSAGE_OUTLINES,books=BIBLICAL_CONTEXT.books}={}){
 const nodes=base.map(n=>({...n,source:'Curated Sword Drill connections',refs:refs(n.refs||[])}));
 for(const [id,l] of Object.entries(locations||{}))nodes.push({id:'geo:'+id,name:l.biblicalName||id,kind:'Place',refs:refs(l.keyVerses||[]),description:l.description||'',aliases:l.aliases||[],source:'Existing biblical geography dataset',view:'bible-geoguesser',links:[]});
 for(const [i,g] of (gospels||[]).entries())nodes.push({id:'gospel:'+i,name:g.event,kind:'Gospel event',refs:refs([g.matthew,g.mark,g.luke,g.john]),description:g.category||'',order:g.chronology,source:'Existing Gospel harmony (suggested sequence)',view:'storyline-quiz',links:[]});
 for(const [i,q] of (quotes||[]).entries())nodes.push({id:'echo:'+i,name:q.context||q.nt,kind:q.type==='quote'?'OT quotation':'OT allusion',refs:refs([...splitRef(q.nt),...splitRef(q.ot)]),description:'NT: '+q.nt+' · OT: '+q.ot,source:'Existing NT quotations and allusions dataset; classifications are editorial',view:'sharp-assistant',links:[]});
 for(const [id,t] of Object.entries(topics||{}))nodes.push({id:'topic:'+id,name:t.title||id,kind:'Topical study',refs:refs((t.verses||[]).map(v=>v.ref)),description:t.description||'',source:'Existing topical chains (curated study themes)',view:'bible-study-plans',links:[]});
 for(const p of prophecies||[])nodes.push({id:'prophecy:'+p.id,name:p.title,kind:'Christological prophecy',refs:refs([...p.ot,...p.nt]),description:p.kind+' — '+p.explanation+' '+p.context,source:'Christological Prophecies Fulfilled · editorial study',view:'sharp-assistant',links:[]});
 for(const [id,t] of Object.entries(themes||{}))nodes.push({id:'theme:'+id,name:id.replaceAll('-',' '),kind:'Scripture cross-reference',refs:refs(t.verses||[]),description:t.description||'',source:'Existing thematic cross-reference dataset',view:'bible-study-plans',links:[]});
 for(const [id,t] of Object.entries(outlines||{}))nodes.push({id:'outline:'+id,name:t.title||id,kind:'Passage outline',refs:refs([id,...(t.keyVerses||[])]),description:[t.literaryType,...Object.values(t.structure||{})].filter(Boolean).join(' · '),source:'Existing passage outlines',view:'bible-reader',links:[]});
 for(const [id,t] of Object.entries(books||{}))nodes.push({id:'book:'+id,name:id,kind:'Book overview',refs:refs((t.keyVerses||[]).map(r=>id+' '+r)),description:[t.genre,t.purpose].filter(Boolean).join(' · '),source:'Existing book context dataset; editorial overview',view:'bible-reader',links:[]});
 return nodes.filter(n=>n.name&&n.refs.length);
}
export function searchKnowledge(nodes,query='',kind='all'){
 const words=normalize(query).split(' ').filter(Boolean);
 return nodes.filter(n=>kind==='all'||n.kind===kind).filter(n=>{
 const hay=normalize([n.name,n.kind,n.description,...(n.aliases||[]),...n.refs].join(' '));
 return words.every(w=>hay.includes(w))||Boolean(query&&n.refs.some(r=>referencesOverlap(r,query)));
 });
}
export function relatedKnowledge(nodes,active,limit=12){
 if(!active)return [];
 const explicit=new Set(active.links||[]);
 const result=[];
 for(const n of nodes){if(n.id===active.id)continue;
 const shared=n.refs.find(a=>active.refs.some(b=>referencesOverlap(a,b)));
 if(explicit.has(n.id)||(n.links||[]).includes(active.id)||shared)result.push({node:n,reason:explicit.has(n.id)||(n.links||[]).includes(active.id)?'Curated relationship':'Overlapping reference: '+shared,rank:explicit.has(n.id)?0:shared?2:1});
 }
 return result.sort((a,b)=>a.rank-b.rank||a.node.name.localeCompare(b.node.name)).slice(0,limit);
}
export const KNOWLEDGE_INDEX=buildKnowledgeIndex();
