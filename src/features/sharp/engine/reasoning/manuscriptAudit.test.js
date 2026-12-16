import {runManuscriptAudit} from './manuscriptAudit';
test('manuscript source and citation safeguards',()=>{const r=runManuscriptAudit();expect(r.total).toBe(25);expect(r.cases.filter(c=>!c.pass)).toEqual([]);});
