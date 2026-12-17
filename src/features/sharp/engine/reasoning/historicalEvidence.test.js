import {runHistoricalAudit,historicalEvidenceAnswer,evidenceForReference,compareEvidenceDates,findEvidence} from './historicalEvidence';
test('historical evidence 200 structural checks',()=>{const r=runHistoricalAudit();expect(r.total).toBe(200);expect(r.cases.filter(x=>!x.pass)).toEqual([]);});
test('cross reference and explicit limits',()=>{expect(evidenceForReference('Numbers 6:25')[0].id).toBe('ketef-hinnom');const r=historicalEvidenceAnswer('Historical evidence Pilate stone');expect(r.text).toContain('not the details');expect(r.citations).toEqual([]);expect(r.text).toContain('Context not fully retrieved');});
test('unknown topic never asserted false',()=>expect(historicalEvidenceAnswer('Historical evidence Atlantis').text).toContain('coverage limitation'));
test('overlapping dates not ranked',()=>expect(compareEvidenceDates(findEvidence('pilate stone')[0],findEvidence('caiaphas')[0])).toContain('overlapping'));

test('undated data, biblical testimony and Essenes anchor boundaries',()=>{expect(historicalEvidenceAnswer('Compare historical dates Exodus route; Persia').text).toContain('date not assigned');expect(historicalEvidenceAnswer('Historical evidence Sabbath custom').text).toContain('Evidence class: biblical testimony');expect(historicalEvidenceAnswer('Historical evidence Essenes').text).toContain('No direct scripture anchors assigned');});
