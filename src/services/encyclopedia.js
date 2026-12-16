import {getLxxVerseByReference} from './assistant/retrieval/lxxProvider';
import {getWlcVerseByReference} from './assistant/retrieval/wlcProvider';
import {getSinaiticusVerseByReference} from './assistant/retrieval/sinaiticusProvider';
const core='biblical_lineages_json/';
const ext='Exhaustive Bloodlines Add-On/biblical_genealogies_unabridged_core/genealogies/';
export const GENEALOGY_FILES=[
 ...['nt/jesus_genealogy','israel/israel','shem/shem_abrahamic_and_aram','ham/ham','japheth/japheth','esau_edom/esau_edom','ishmael/ishmael_line','moab_ammon/moab_ammon','canaan/canaan','keturah_midian/keturah_midian','arameans/aram_arameans'].map(p=>core+p+'.json'),
 ...['adamic_core','table_of_nations','abrahamic_family','israel_tribes_heads','judah_kings','priestly_levites','jesus_genealogy_matthew','jesus_genealogy_luke'].map(p=>ext+p+'.json')
];
const strings=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()):typeof v==='string'&&v.trim()?[v]:[];
export function flattenGenealogy(raw,source){
 const result=[];
 if(Array.isArray(raw)){
 const names=new Map(raw.filter(x=>x?.id).map(x=>[x.id,x.name||x.id]));
 for(const [i,p] of raw.entries()){
 if(!p?.name)continue;
 const links=[['Father field',p.father],['Mother field',p.mother],...(p.children||[]).map(x=>['Child field',x]),...(p.spouses||[]).map(x=>['Spouse field',x])].filter(([,id])=>names.has(id)).map(([label,id])=>label+': '+names.get(id));
 result.push({id:source+':'+i,name:p.name,aliases:strings(p.alt_names),refs:strings(p.refs||p.references),notes:p.notes||'',links,source});
 }
 }else{
 const visit=(p,path,parent)=>{
 if(!p||typeof p!=='object')return;
 if(p.name)result.push({id:source+':'+path,name:p.name,aliases:strings(p.aka),refs:strings(p.source_refs||p.refs),notes:p.notes||'',links:[...(parent?['Parent tree entry: '+parent]:[]),...(p.children||[]).filter(x=>x?.name).map(x=>'Nested tree entry: '+x.name)],source});
 (p.children||[]).forEach((x,i)=>visit(x,path+'.'+i,p.name));
 for(const key of ['legal_line_through_joseph','line_through_mary'])if(p[key])visit(p[key],path+'.'+key,p.name);
 };
 visit(raw,'root',null);
 }
 return result;
}
export async function loadGenealogyIndex(fetcher=fetch,base=process.env.PUBLIC_URL||''){
 const datasets=await Promise.allSettled(GENEALOGY_FILES.map(async path=>{
 const res=await fetcher(base+'/'+path.split('/').map(encodeURIComponent).join('/'));
 if(!res.ok)throw Error(path);
 return flattenGenealogy(await res.json(),path);
 }));
 return {rows:datasets.flatMap(x=>x.status==='fulfilled'?x.value:[]),failed:GENEALOGY_FILES.filter((_,i)=>datasets[i].status==='rejected')};
}
export function searchLexicon(dictionary,query,limit=50){
 const q=String(query||'').normalize('NFC').toLowerCase().trim();
 if(!q)return [];
 return Object.entries(dictionary||{}).filter(([id,r])=>id.toLowerCase()===q||[r.lemma,r.translit,r.xlit,r.strongs_def,r.kjv_def].some(s=>String(s||'').normalize('NFC').toLowerCase().includes(q))).slice(0,limit).map(([code,r])=>({code,...r}));
}
export function readerReference(ref){
 const normalized=String(ref||'').replace(/[–—]/g,'-').trim();
 // Reader supports a chapter or a same-chapter verse range. Open the first verse/chapter for wider references.
 const m=normalized.match(/^([1-3]?\s*[A-Za-z][A-Za-z ]*?)\s+(\d+)(?::(\d+))?/);
 if(!m)return null;
 if(/^([1-3]?\s*[A-Za-z][A-Za-z ]*?)\s+\d+:\d+(?:-\d+)?$/.test(normalized))return normalized;
 return m[1]+' '+m[2]+(m[3]?':'+m[3]:'');
}
export const MANUSCRIPTS=[{id:'lxx',label:'Septuagint (LXX)',load:getLxxVerseByReference},{id:'masoretic',label:'Masoretic Text (WLC)',load:r=>getWlcVerseByReference(r,{stripDiacritics:false})},{id:'sinaiticus',label:'Codex Sinaiticus dataset',load:getSinaiticusVerseByReference}];
export async function compareManuscripts(reference,unlocks={}){
 if(!/^[1-3]?\s*[A-Za-z][A-Za-z ]*?\s+\d+:\d+$/.test(reference.trim()))throw Error('Enter one verse, such as Isaiah 7:14.');
 return Promise.all(MANUSCRIPTS.map(async source=>{
 if(!unlocks[source.id])return {id:source.id,label:source.label,status:'locked'};
 try{const r=await source.load(reference.trim());return {id:source.id,label:source.label,status:r?.text?.trim()?'available':'unavailable',text:r?.text||'',rtl:r?.rtl===true,reference:r?.reference||reference};}
 catch{return {id:source.id,label:source.label,status:'unavailable'};}
 }));
}
