
const key=uid=>'language-vocabulary-v1:'+JSON.stringify(uid||'guest');
export function readVocabulary(uid){try{const rows=JSON.parse(localStorage.getItem(key(uid))||'[]');return Array.isArray(rows)?rows:[];}catch{return [];}}
export function mergeVocabulary(rows,entry){
 const code=String(entry?.code||'').toUpperCase();
 const lemma=String(entry?.lemma||'').trim();
 const definition=String(entry?.definition||'').trim();
 if(!/^[HG]\d+$/.test(code)||!lemma||!definition||definition==='Definition not available')return rows;
 const clean={code,lemma,definition,translit:String(entry.translit||''),pronunciation:String(entry.pronunciation||''),reference:String(entry.reference||''),savedAt:Date.now()};
 return [clean,...rows.filter(x=>x.code!==code)].slice(0,300);
}
export function saveVocabulary(uid,entry){try{const rows=readVocabulary(uid),next=mergeVocabulary(rows,entry);if(next===rows)return false;localStorage.setItem(key(uid),JSON.stringify(next));return true;}catch{return false;}}
export function removeVocabulary(uid,code){try{localStorage.setItem(key(uid),JSON.stringify(readVocabulary(uid).filter(x=>x.code!==code)));return true;}catch{return false;}}
export function vocabularyForLanguage(uid,id){const prefix=/greek/i.test(id)?'G':/hebrew/i.test(id)&&id!=='paleoHebrew'?'H':null;return prefix?readVocabulary(uid).filter(x=>x.code.startsWith(prefix)):[];}
