import {runHistoricalAudit,historicalEvidenceAnswer,evidenceForReference,compareEvidenceDates,findEvidence} from './historicalEvidence';
test('historical evidence 40 structural checks',()=>{const r=runHistoricalAudit();expect(r.total).toBe(40);expect(r.cases.filter(x=>!x.pass)).toEqual([]);});
test('cross reference and explicit limits',()=>{expect(evidenceForReference('Numbers 6:25')[0].id).toBe('ketef-hinnom');const r=historicalEvidenceAnswer('Historical evidence Pilate stone');expect(r.text).toContain('not the details');expect(r.citations).toEqual([]);expect(r.text).toContain('Context not fully retrieved');});
test('unknown topic never asserted false',()=>expect(historicalEvidenceAnswer('Historical evidence Atlantis').text).toContain('coverage limitation'));
test('overlapping dates not ranked',()=>expect(compareEvidenceDates(findEvidence('pilate stone')[0],findEvidence('caiaphas')[0])).toContain('overlapping'));
