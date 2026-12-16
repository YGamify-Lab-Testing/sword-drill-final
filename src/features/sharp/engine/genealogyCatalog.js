export const GENEALOGY_PATHS=[
 ...['nt/jesus_genealogy','israel/israel','shem/shem_abrahamic_and_aram','ham/ham','japheth/japheth','esau_edom/esau_edom','ishmael/ishmael_line','moab_ammon/moab_ammon','canaan/canaan','keturah_midain/keturah_midian','arameans/aram_arameans'].map(p=>'biblical_lineages_json/'+p.replace('keturah_midain','keturah_midian')+'.json'),
 ...['adamic_core','table_of_nations','abrahamic_family','israel_tribes_heads','judah_kings','priestly_levites','jesus_genealogy_matthew','jesus_genealogy_luke'].map(p=>'Exhaustive Bloodlines Add-On/biblical_genealogies_unabridged_core/genealogies/'+p+'.json')];
const strings=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()):typeof v==='string'&&v.trim()?[v]:[];
const norm=s=>String(s||'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
export function catalogRecords(raw,source){
 const rows=[],make=(p,id,links)=>({id:source+'#'+id,name:String(p.name),aliases:strings(p.alt_names||p.aka),refs:strings(p.refs||p.references||p.source_refs),notes:String(p.notes||'').slice(0,1200),links,source});
 if(Array.isArray(raw)){
 const byId=new Map();for(const p of raw)if(p?.id&&p.name){if(byId.has(p.id))byId.set(p.id,null);else byId.set(p.id,p);}
 for(const p of raw){if(!p?.id||!p.name||byId.get(p.id)!==p)continue;const links=[];for(const [field,ids] of [['father',[p.father]],['mother',[p.mother]],['child',strings(p.children)],['spouse',strings(p.spouses)]])for(const id of ids){const target=byId.get(id);if(target&&id!==p.id)links.push({field,target:source+'#'+id,name:target.name});}rows.push(make(p,p.id,links));}
 }else{
 const walk=(p,path,parent)=>{if(!p||typeof p!=='object'||path.split('.').length>60)return;const links=[];if(parent)links.push({field:'parent tree entry',target:source+'#'+parent.path,name:parent.name});
 for(const [i,x] of (Array.isArray(p.children)?p.children:[]).entries())if(x?.name)links.push({field:'nested tree entry',target:source+'#'+path+'.'+i,name:x.name});
 if(p.name)rows.push(make(p,path,links));
 for(const [i,x] of (Array.isArray(p.children)?p.children:[]).entries())walk(x,path+'.'+i,p.name?{path,name:p.name}:null);
 // Named interpretive branches are independent namespaces, not assertions of maternity/paternity.
 for(const k of ['legal_line_through_joseph','line_through_mary'])if(p[k])walk(p[k],path+'.'+k,null);
 };walk(raw,'root',null);
 }
 return rows;
}
export function lookupGenealogy(rows,query,limit=30){const q=norm(query);if(!q)return [];const matches=rows.filter(r=>[r.name,...r.aliases].some(n=>norm(n)===q));return (matches.length?matches:rows.filter(r=>[r.name,...r.aliases].some(n=>norm(n).includes(q)))).slice(0,limit);}
let cached;
export async function loadGenealogyCatalog(fetcher=fetch,base=process.env.PUBLIC_URL||''){
 if(cached)return cached;
 const results=await Promise.allSettled(GENEALOGY_PATHS.map(async path=>{const r=await fetcher(base+'/'+path.split('/').map(encodeURIComponent).join('/'));if(!r.ok)throw Error(path);return catalogRecords(await r.json(),path);}));
 const output={rows:results.flatMap(r=>r.status==='fulfilled'?r.value:[]),failed:GENEALOGY_PATHS.filter((_,i)=>results[i].status==='rejected')};
 if(!output.failed.length)cached=output;return output;
}
