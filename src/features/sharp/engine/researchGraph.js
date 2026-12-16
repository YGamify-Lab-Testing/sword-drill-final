import {ARCHAEOLOGY,TEXTUAL_STUDIES} from '../data/historicalIntelligence';
import {FACTS,CONTEXTS} from '../data/reasoningFacts';
import {COMPARISONS,CONDITIONALS} from '../data/reasoningStudies';
import {BIBLICAL_LOCATIONS} from '../../../data/biblicalGeography';
import {GOSPEL_HARMONY} from '../../../data/gospelHarmony';
import {NT_QUOTES_OT} from '../../../data/ntUsesOT';
import {TOPICAL_CHAINS} from '../../../data/topicalChains';
import {THEMATIC_CROSS_REFS} from '../../../data/thematicCrossRefs';
import {PASSAGE_OUTLINES} from '../../../data/passageOutlines';
import {CHRISTOLOGICAL_PROPHECIES} from '../../../data/christologicalProphecies';
import {RESEARCH_CASES} from '../../../data/researchIntelligenceCases';
const norm=s=>String(s??'').toLowerCase().replace(/[–—]/g,'-').replace(/\bpsalms\b/g,'psalm').replace(/\s+/g,' ').trim();
const clean=arr=>[...new Set(arr.filter(x=>typeof x==='string'&&x.trim()).flatMap(s=>s.split(';').map(x=>x.trim()).filter(Boolean)))];
const key=(kind,value)=>kind+':'+norm(value);
const words=s=>norm(s).split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>1);
function interval(s){const m=norm(s).match(/^(.+?) (\d+):(\d+)(?:-(\d+))?$/);if(!m)return null;const a=+m[3],b=+(m[4]||m[3]);return a>0&&b>=a?{book:m[1],ch:+m[2],a,b}:null;}
function overlap(a,b){if(norm(a)===norm(b))return true;const x=interval(a),y=interval(b);return Boolean(x&&y&&x.book===y.book&&x.ch===y.ch&&x.a<=y.b&&y.a<=x.b);}
export function buildResearchGraph(){
 const nodes=new Map(),edges=new Map(),adj=new Map(),refsByChapter=new Map(),searchIndex=new Map();
 const node=(kind,label)=>{const id=key(kind,label);if(!nodes.has(id)){nodes.set(id,{id,kind,label});for(const w of new Set(words(label))){if(!searchIndex.has(w))searchIndex.set(w,new Set());searchIndex.get(w).add(id);}if(kind==='reference'){const r=interval(label);if(r){const k=r.book+':'+r.ch;if(!refsByChapter.has(k))refsByChapter.set(k,[]);refsByChapter.get(k).push(id);}}}return id;};
 const edge=(from,relation,to,refs,source,scope,classification)=>{const rr=clean(refs);if(!rr.length||from===to)return;const id=JSON.stringify([from,relation,to,source,scope]);const old=edges.get(id);if(old){old.refs=clean([...old.refs,...rr]);return;}const e={id,from,relation,to,refs:rr,source,scope,classification};edges.set(id,e);for(const n of [from,to]){if(!adj.has(n))adj.set(n,[]);adj.get(n).push(e);} };
 const study=(kind,title,refs,source,scope,description='')=>{const r=clean(refs);if(!title||!r.length)return;const a=node(kind,title);const n=nodes.get(a);if(description&&!n.description)n.description=String(description).slice(0,1200);for(const ref of r)edge(a,'study reference',node('reference',ref),[ref],source,scope,'editorial link');};
 for(const f of FACTS)edge(node('entity',f.subject),f.relation,node('entity',f.object),[f.reference,...(f.extraReferences||[])],'SHARP narrative facts',f.scope,'narrative record');
 for(const [id,l] of Object.entries(BIBLICAL_LOCATIONS))study('place',l.biblicalName||id,l.keyVerses||[],'Biblical geography','editorial location index',l.description);
 for(const g of GOSPEL_HARMONY)study('event',g.event,[g.matthew,g.mark,g.luke,g.john],'Gospel harmony','parallel accounts; suggested chronology',g.category);
 for(const q of NT_QUOTES_OT){const nt=clean([q.nt]),ot=clean([q.ot]);for(const a of nt)for(const b of ot)edge(node('reference',a),q.type==='quote'?'indexed quotation':'indexed allusion',node('reference',b),[a,b],'NT uses OT','editorial classification; compare actual wording','editorial link');}
 for(const [id,t] of Object.entries(TOPICAL_CHAINS))study('topic',t.title||id,(t.verses||[]).map(v=>v.ref),'Topical chains','editorial topic association',t.description);
 for(const [id,t] of Object.entries(THEMATIC_CROSS_REFS))study('theme',id.replaceAll('-',' '),t.verses||[],'Thematic cross references','editorial theme association',t.description);
 for(const [id,t] of Object.entries(PASSAGE_OUTLINES))study('outline',t.title||id,[id,...(t.keyVerses||[])],'Passage outlines','editorial literary context',t.literaryType);
 for(const p of CHRISTOLOGICAL_PROPHECIES){study('prophecy',p.title,[...p.ot,...p.nt],'Christological prophecy studies',p.kind,p.explanation+' '+p.context);for(const a of p.ot)for(const b of p.nt)edge(node('reference',a),'prophecy study connection',node('reference',b),[a,b],'Christological prophecy studies',p.kind,'editorial link');}
 for(const c of RESEARCH_CASES)study('research case',c.title,c.refs,'Research Intelligence cases',c.kind,c.limits);
 for(const c of CONTEXTS)study('context',c[0],c.slice(2),'SHARP passage context','editorial context',c[1]);
 for(const x of ARCHAEOLOGY)study('historical source',x.title,x.refs,x.source,'external corroboration; not proof of every biblical detail',x.observation+' '+x.limits);
 for(const x of TEXTUAL_STUDIES)study('textual study',x.title,x.refs,x.source,'documented variant; no verdict on originality',x.observation+' '+x.limits);
 for(const x of COMPARISONS)study('comparison study',x.id,x.parts.flatMap(p=>p.refs),'SHARP comparison notes','editorial contextual comparison',x.conclusion+' '+x.qualification);
 for(const x of CONDITIONALS)study('conditional study',x.id,x.refs,'SHARP conditional notes','textual conditional; no inverse inference',x.condition+' — '+x.consequence);
 const all=[...edges.values()],counts={nodes:nodes.size,edges:all.length,narrative:all.filter(e=>e.classification==='narrative record').length,editorial:all.filter(e=>e.classification==='editorial link').length,referenceNodes:[...nodes.values()].filter(n=>n.kind==='reference').length,comparisons:COMPARISONS.length,conditionals:CONDITIONALS.length,curatedResearchCases:RESEARCH_CASES.length};
 function find(query,limit=18){const q=norm(query);if(!q)return [];const ids=new Set();for(const n of nodes.values())if(norm(n.label)===q)ids.add(n.id);const r=interval(q);if(r)for(const id of refsByChapter.get(r.book+':'+r.ch)||[])if(overlap(nodes.get(id).label,q))ids.add(id);
 if(!ids.size){const tokens=words(q);if(tokens.length){const first=searchIndex.get(tokens[0])||new Set();for(const id of first)if(tokens.every(t=>searchIndex.get(t)?.has(id)))ids.add(id);}}
 return [...ids].slice(0,limit).map(id=>nodes.get(id));}
 function neighborhood(id,limit=30){return (adj.get(id)||[]).slice(0,limit).map(e=>({...e,fromNode:nodes.get(e.from),toNode:nodes.get(e.to)}));}
 function path(from,to,relation,scope,maxDepth=8){if(!from||!to||from===to||!['parent','lineage','before'].includes(relation)||!scope)return [];const start=key('entity',from),end=key('entity',to),visited=new Set([start]),queue=[{id:start,edges:[]}];let i=0;while(i<queue.length&&i<2000){const item=queue[i++];if(item.edges.length>=maxDepth)continue;for(const e of adj.get(item.id)||[]){if(e.classification!=='narrative record'||e.from!==item.id||e.relation!==relation||e.scope!==scope)continue;const p=[...item.edges,e];if(e.to===end)return p.map(x=>({...x,fromNode:nodes.get(x.from),toNode:nodes.get(x.to)}));if(!visited.has(e.to)){visited.add(e.to);queue.push({id:e.to,edges:p});}}}return [];}
 function benchmark(){let passed=0,total=0;const failures=[];const check=(ok,label)=>{total++;if(ok)passed++;else if(failures.length<20)failures.push(label);};for(const e of all){check((adj.get(e.from)||[]).some(x=>x.id===e.id),'outbound '+e.id);check((adj.get(e.to)||[]).some(x=>x.id===e.id),'inbound '+e.id);check(e.refs.length>0&&nodes.has(e.from)&&nodes.has(e.to),'provenance '+e.id);}return {passed,total,failures,kind:'structural graph invariants; not independent reasoning benchmark questions'};}
 return {counts,find,neighborhood,path,benchmark};
}
let graph;export const researchGraph=()=>graph||(graph=buildResearchGraph());
