import {summarizeObservations,compareExplanations,EVIDENCE_EXAMPLE} from './evidenceLogic';
test('counterexamples remain visible',()=>expect(summarizeObservations([{ref:'John 9:3',status:'counter'}]).counter).toBe(1));
test('duplicate sources rejected',()=>expect(()=>summarizeObservations([{ref:'John 9:3',status:'support'},{ref:' john 9:3 ',status:'support'}])).toThrow());
test('unknown observations remain unknown',()=>expect(summarizeObservations([{ref:'John 9:3',status:'unknown'}]).assessment).toBe('insufficient evidence'));
test('example ranks fewer conflicts first',()=>expect(compareExplanations(EVIDENCE_EXAMPLE.observations,EVIDENCE_EXAMPLE.hypotheses)[0].conflicts).toBe(0));
test('missing coverage is unknown',()=>expect(compareExplanations(['x'],[{name:'a'}])[0].unknown).toBe(1));
test('invalid coverage rejected',()=>expect(()=>compareExplanations(['x'],[{name:'a',coverage:{x:'yes'}}])).toThrow());
