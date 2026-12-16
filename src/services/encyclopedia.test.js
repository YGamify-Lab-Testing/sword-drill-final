import {CHRISTOLOGICAL_PROPHECIES} from '../data/christologicalProphecies';
import {KNOWLEDGE_INDEX,searchKnowledge} from './knowledgeIndex';
import {flattenGenealogy,readerReference,searchLexicon,compareManuscripts} from './encyclopedia';

test('Christological studies have unique IDs, both references and original context',()=>{
 const rows=CHRISTOLOGICAL_PROPHECIES;
 expect(new Set(rows.map(p=>p.id)).size).toBe(rows.length);
 expect(rows.every(p=>p.ot.length&&p.nt.length&&p.context&&p.explanation)).toBe(true);
 expect(rows.every(p=>[...p.ot,...p.nt].every(r=>readerReference(r)===r))).toBe(true);
 expect(KNOWLEDGE_INDEX.filter(n=>n.kind==='Christological prophecy').length).toBe(rows.length);
 expect(searchKnowledge(KNOWLEDGE_INDEX,'Isaiah 7:14','Christological prophecy').some(n=>n.id==='prophecy:immanuel')).toBe(true);
 expect(new Set(KNOWLEDGE_INDEX.map(n=>n.id)).size).toBe(KNOWLEDGE_INDEX.length);
});
test('broader references open at their beginning, same-chapter ranges remain intact',()=>{
 expect(readerReference('Matthew 1:1–17')).toBe('Matthew 1:1-17');
 expect(readerReference('Genesis 2–5')).toBe('Genesis 2');
 expect(readerReference('Genesis 1:1-2:3')).toBe('Genesis 1:1');
});
test('genealogy does not merge same-name tree entries or invent a relationship',()=>{
 expect(flattenGenealogy({name:'Root',children:[{name:'Nathan'},{name:'Nathan'}]},'sample').length).toBe(3);
 expect(flattenGenealogy([{id:'a',name:'A',children:['b']},{id:'b',name:'B',father:'a'}],'x')[1].links[0]).toBe('Father field: A');
});
test('lexical queries match Strong’s numbers; locked manuscripts return no content',async()=>{
 expect(searchLexicon({G3056:{lemma:'λόγος',strongs_def:'word'}},'g3056')[0].code).toBe('G3056');
 expect((await compareManuscripts('Isaiah 7:14',{})).every(r=>r.status==='locked')).toBe(true);
});
