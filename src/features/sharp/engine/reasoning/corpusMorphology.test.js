/** @jest-environment node */
import fs from 'fs';
import path from 'path';
import {corpusCatalog,corpusRequest,formatCorpusVerse,parseHebrewVerse,parseGreekVerse} from './corpusMorphology';
import {ETHIOPIAN_OT,ETHIOPIAN_NT,ethiopianCanonAnswer} from './ethiopianCanon';
import counts from '../../data/corpusCoverage.json';
const read=s=>fs.readFileSync(path.join(process.cwd(),'public','sharp-corpus',s.file),'utf8');
test('pinned catalog has 39 Hebrew and 27 Greek books and consistent bundled sources',()=>{
 const c=corpusCatalog();expect(c.filter(x=>x.kind==='hebrew')).toHaveLength(39);expect(c.filter(x=>x.kind==='greek')).toHaveLength(27);expect(c.filter(x=>x.bundled)).toHaveLength(66);expect(counts).toHaveLength(66);expect(counts.reduce((n,r)=>n+r.verses,0)).toBe(31170);expect(new Set(c.map(x=>x.id)).size).toBe(66);
});
test.each(counts)('all source rows in $book match checked inventory',record=>{
 const s=corpusCatalog().find(x=>x.id===record.code),raw=read(s);let verses=0,words=0,irregular=0;
 if(s.kind==='hebrew'){for(const m of raw.matchAll(/<verse\b([^>]*)>[\s\S]*?<\/verse>/g)){const id=m[1].match(/osisID="([^"]+)"/)[1];const [,ch,v]=id.split('.');verses++;try{const rows=parseHebrewVerse('<osis>'+m[0]+'</osis>',s.id,+ch,+v);if(!rows)throw Error('Missing row');words+=rows.length;}catch{irregular++;const rendered=formatCorpusVerse({source:s,chapter:+ch,verse:+v,filter:''},'<osis>'+m[0]+'</osis>');expect(rendered.lines[0]).toContain('Irregular Hebrew token structure');expect(rendered.lines).toContain(m[0]);}}}
 else for(const l of raw.trim().split('\n').slice(1)){const [ch,v]=l.split(',');const row=parseGreekVerse('chapter,verse,text\n'+l,+ch,+v);expect(row).not.toBeNull();verses++;if(row.tokens===null)irregular++;else words+=row.tokens.length;}
 expect({verses,words,irregular}).toEqual({verses:record.verses,words:record.words,irregular:record.irregular});
});
test('John 10:30 token from actual source',()=>{const q=corpusRequest('Corpus morphology John 10:30; G1520');const r=formatCorpusVerse(q,read(q.source));expect(r.lines).toContain('εν — G1520 — A-NSN');});
test('Ruth variant notes are distinguished',()=>{const q=corpusRequest('Corpus morphology Ruth 1:8');const rows=parseHebrewVerse(read(q.source),q.source.id,1,8);expect(rows.some(x=>x.reading==='ketiv')).toBe(true);expect(rows.some(x=>x.reading==='variant note')).toBe(true);});
test('unknown passages and malformed sources are not inferred',()=>{const q=corpusRequest('Corpus morphology John 99:99');expect(formatCorpusVerse(q,read(q.source)).lines[0]).toContain('not uniquely present');expect(()=>parseHebrewVerse('<osis>','Gen',1,1)).toThrow();expect(corpusRequest('Show John 1:1')).toBeNull();});
test('Ethiopian grouped index and scope',()=>{expect(ETHIOPIAN_OT).toHaveLength(46);expect(ETHIOPIAN_NT).toHaveLength(35);const r=ethiopianCanonAnswer('Canon profile Ethiopian');expect(r.lines.join(' ')).toContain('not an installed Ge');expect(r.lines.join(' ')).toContain('Meqabyan');});

test('source alternatives are not resolved by guessing',()=>{const q=corpusRequest('Corpus morphology John 5:39');const r=parseGreekVerse(read(q.source),5,39);expect(r.tokens[0].analyses.map(a=>a.morph)).toEqual(['V-PAI-2P','V-PAM-2P']);expect(r.tokens[0].morph).toBeNull();expect(formatCorpusVerse(q,read(q.source)).lines[0]).toContain('source alternatives');});

test('source scribal marks remain visible without changing morphology',()=>{const q=corpusRequest('Corpus morphology Deuteronomy 6:4');const rows=parseHebrewVerse(read(q.source),q.source.id,6,4);expect(rows.filter(r=>r.segments.length)).toHaveLength(2);expect(rows[0].sourceMarkup).toContain('x-large');expect(formatCorpusVerse(q,read(q.source)).lines[0]).toContain('source scribal marks');});
