import {kinshipProof} from './reasoning/kinship';
import {runReasoningBenchmark} from './reasoning/benchmark';
import {catalogRecords,lookupGenealogy} from './genealogyCatalog';
import {indexInterlinearBook} from '../../../services/assistant/retrieval/interlinearProvider';
test('authored reasoning benchmark',()=>{const r=runReasoningBenchmark();expect(r.passed).toBe(r.total);});
test('source identities never merge',()=>{const rows=[...catalogRecords([{id:'a',name:'Nathan'}],'a'),...catalogRecords([{id:'a',name:'Nathan'}],'b')];expect(lookupGenealogy(rows,'Nathan').map(r=>r.id)).toEqual(['a#a','b#a']);});
test('book index rejects wrong book and ambiguous duplicate verses',()=>{const a={id:'43001001',verse:[{word:'x'}]},b={id:'42001001',verse:[{word:'y'}]};expect(indexInterlinearBook([a,b],'John').size).toBe(1);expect(indexInterlinearBook([a,a],'John').get('1:1')).toBeNull();});
test('kinship does not cross scope or convert genealogy to parent links',()=>{expect(kinshipProof([{subject:'p',object:'a',relation:'lineage',scope:'biblical narrative'},{subject:'p',object:'b',relation:'parent',scope:'biblical narrative'},{subject:'b',object:'c',relation:'parent',scope:'biblical narrative'}],'a','c','parent-sibling')).toEqual([]);});
