
import {profileVocabulary,saveProfileVocabulary,deleteProfileVocabulary} from './languageProfile';
export function readVocabulary(uid){return profileVocabulary(uid);}
export function mergeVocabulary(rows,entry){
 const code=String(entry?.code||'').toUpperCase();
 const lemma=String(entry?.lemma||'').trim();
 const definition=String(entry?.definition||'').trim();
 if(!/^[HG]\d+$/.test(code)||!lemma||!definition||definition==='Definition not available')return rows;
 const clean={code,lemma,definition,translit:String(entry.translit||''),pronunciation:String(entry.pronunciation||''),reference:String(entry.reference||''),savedAt:Date.now()};
 return [clean,...rows.filter(x=>x.code!==code)].slice(0,300);
}
export function saveVocabulary(uid,entry){const rows=mergeVocabulary([],entry);return rows.length>0&&saveProfileVocabulary(uid,rows[0]);}
export function removeVocabulary(uid,code){return deleteProfileVocabulary(uid,String(code||'').toUpperCase());}
export function vocabularyForLanguage(uid,id){const prefix=/greek/i.test(id)?'G':/hebrew/i.test(id)&&id!=='paleoHebrew'?'H':null;return prefix?readVocabulary(uid).filter(x=>x.code.startsWith(prefix)):[];}
