import {runPhase12HAudit,advancedAnswer} from './advancedInvestigation';
test('all 181 Phase 12H checks',()=>{const r=runPhase12HAudit();expect(r.total).toBe(181);expect(r.reports.flatMap(x=>x.cases.filter(c=>!c.pass))).toEqual([]);});
test('inconsistent premises cannot produce a proof',()=>{const r=advancedAnswer('Deduce: A; !A; therefore B');expect(r.researchAnalysis.status).toBe('inconsistent premises');expect(r.researchAnalysis.proof).toEqual([]);});
