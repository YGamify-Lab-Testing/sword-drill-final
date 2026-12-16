/** @jest-environment node */
import fs from 'fs';
import {parseExtraText,extraTextRequest,formatExtraText} from './extraTexts';
const raw=id=>fs.readFileSync('public/sharp-corpus/'+id+'.md','utf8');
test('source gaps and duplicate labels remain explicit',()=>{expect(new Set(parseExtraText(raw('enoch')).map(x=>x.chapter)).size).toBe(107);expect(new Set(parseExtraText(raw('jubilees')).map(x=>x.chapter)).size).toBe(50);expect(formatExtraText(extraTextRequest('Extra text Enoch 44:1'),raw('enoch')).lines[0]).toContain('No matching');expect(formatExtraText(extraTextRequest('Extra text Jubilees 24:1'),raw('jubilees')).lines[0]).toContain('Ambiguous');});
test('source wording and ordinary lookup',()=>{expect(formatExtraText(extraTextRequest('Extra text Enoch 1:9'),raw('enoch')).lines[0]).toContain('ten thousands');expect(extraTextRequest('Show John 1:1')).toBeNull();});
