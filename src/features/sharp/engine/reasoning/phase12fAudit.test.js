import {runPhase12FAudit} from './phase12fAudit';
test('80 manuscript research regression checks',()=>{const r=runPhase12FAudit();expect(r.total).toBe(80);expect(r.cases.filter(c=>!c.pass)).toEqual([]);expect(r.passed).toBe(80);});
