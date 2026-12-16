import {runReasoningBenchmark} from './reasoning/benchmark';
import {findHistoricalStudy,HISTORICAL_FACTS} from '../data/historicalIntelligence';
test('authored benchmark expands and passes',()=>{const b=runReasoningBenchmark();expect(b.total).toBe(76);expect(b.passed).toBe(b.total);});
test('historical sources preserve limitations and unknown records',()=>{expect(findHistoricalStudy('archaeology','Cyrus Cylinder').limits).toContain('does not mention');expect(findHistoricalStudy('textual','Mark ending').source).toContain('ESV');expect(findHistoricalStudy('archaeology','unknown')).toBeNull();expect(HISTORICAL_FACTS.every(f=>f.extraReferences.length&&f.scope==='narrative order')).toBe(true);});
