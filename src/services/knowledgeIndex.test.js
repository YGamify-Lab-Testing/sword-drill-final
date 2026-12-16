import {KNOWLEDGE_INDEX,referencesOverlap,searchKnowledge,relatedKnowledge} from './knowledgeIndex';
import {learningRecommendations} from './academyWorkspace';
test('indexed nodes have unique identities and valid related results',()=>{
 expect(new Set(KNOWLEDGE_INDEX.map(n=>n.id)).size).toBe(KNOWLEDGE_INDEX.length);
 expect(KNOWLEDGE_INDEX.every(n=>relatedKnowledge(KNOWLEDGE_INDEX,n).every(r=>KNOWLEDGE_INDEX.includes(r.node)&&r.node!==n))).toBe(true);
});
test('scripture ranges overlap without conflating distinct verses',()=>{
 expect(referencesOverlap('Psalms 23:1-3','Psalm 23:2')).toBe(true);
 expect(referencesOverlap('Psalm 23:1-3','Psalm 23:4')).toBe(false);
 expect(searchKnowledge(KNOWLEDGE_INDEX,'Matthew 1:23').some(n=>n.refs.includes('Isaiah 7:14'))).toBe(true);
 expect(searchKnowledge(KNOWLEDGE_INDEX,'','Place').every(n=>n.kind==='Place')).toBe(true);
});
test('guide recommends measured weak areas and due assignments, ignoring deleted recitation targets',()=>{
 const verse={book:'John',chapter:1,verse:1,translation:'ESV'};
 const id='verse:'+JSON.stringify(['John',1,1,'ESV']);
 const data={personalMemoryVerses:[verse],personalRecitationProgress:{[id]:{master:{attempts:2,last:65}}},quizHistory:[{type:'bible-geoguesser',score:2000,timestamp:1},{type:'bible-geoguesser',score:2500,timestamp:2}],personalWorkspaceItems:[{type:'group',due:'2020-01-01'}]};
 const rec=learningRecommendations(data,Date.now(),{koineGreek:{grammar:{attempts:5,correct:2}}});
 expect(['Practice oral recitation','Strengthen biblical geography','1 study assignment due','Review grammar'].every(t=>rec.some(r=>r.title===t))).toBe(true);
 expect(learningRecommendations({...data,personalMemoryVerses:[]}).some(r=>r.title==='Practice oral recitation')).toBe(false);
});
