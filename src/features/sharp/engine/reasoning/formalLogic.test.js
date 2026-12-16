import {logicBenchmark,evaluateArgument} from './formalLogic';
test('formal logic cases',()=>{const b=logicBenchmark();expect(b.passed).toBe(b.total);});
test('rejects malformed input',()=>expect(()=>evaluateArgument('A => B','B')).toThrow());
test('inconsistent premises do not entail arbitrary claims',()=>expect(evaluateArgument('A\n!A','B').status).toBe('inconsistent premises'));
