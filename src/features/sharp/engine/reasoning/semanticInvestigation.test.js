import {runPhase12IAudit,semanticAnswer} from './semanticInvestigation';
test('all 272 semantic structural checks',()=>{const a=runPhase12IAudit();expect(a.total).toBe(272);expect(a.reports.flatMap(r=>r.cases.filter(c=>!c.pass))).toEqual([]);});
test('cross-language concept requires both contexts',()=>{const r=semanticAnswer('Compare concepts son of man');expect(r.semantic.missing).toHaveLength(2);expect(r.citations).toEqual([]);});
