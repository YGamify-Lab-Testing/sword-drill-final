import {runLanguageBenchmark} from './languageBenchmark';
test('500 authored reasoning and language checks',()=>{const r=runLanguageBenchmark();expect(r.total).toBe(500);expect(r.results.filter(x=>!x.pass)).toEqual([]);expect(r.passed).toBe(500);});
