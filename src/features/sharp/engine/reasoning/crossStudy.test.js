import {runCrossAudit,buildCrossStudy,crossRoute} from './crossStudy';
test('72 scoped cross-disciplinary checks',()=>{const a=runCrossAudit();expect(a.total).toBe(72);expect(a.cases.filter(c=>!c.pass)).toEqual([]);});
test('unmatched topic is not a verdict',()=>expect(buildCrossStudy('Cross study Atlantis').status).toBe('insufficient evidence'));
test('ordinary question remains on normal route',()=>expect(crossRoute('Explain John 1:1')).toBeNull());
