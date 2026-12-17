/** @jest-environment node */
import fs from 'fs';
import {parseExtraText,extraTextRequest,formatExtraText} from './extraTexts';
const raw=id=>fs.readFileSync('public/sharp-corpus/'+id+'.md','utf8');
test('source gaps and duplicate labels remain explicit',()=>{expect(new Set(parseExtraText(raw('enoch')).map(x=>x.chapter)).size).toBe(107);expect(new Set(parseExtraText(raw('jubilees')).map(x=>x.chapter)).size).toBe(50);expect(formatExtraText(extraTextRequest('Extra text Enoch 44:1'),raw('enoch')).lines[0]).toContain('No matching');expect(formatExtraText(extraTextRequest('Extra text Jubilees 24:1'),raw('jubilees')).lines[0]).toContain('Ambiguous');});
test('source wording and ordinary lookup',()=>{expect(formatExtraText(extraTextRequest('Extra text Enoch 1:9'),raw('enoch')).lines[0]).toContain('ten thousands');expect(extraTextRequest('Show John 1:1')).toBeNull();});

test('unnumbered Enoch 44 is separately available without invented verse labels',()=>{const result=formatExtraText(extraTextRequest('Extra text Enoch 44'),raw('enoch'));expect(result.lines[0]).toContain('another phenomenon');expect(result.lines.join(' ')).toContain('no verse number assigned');expect(result.lines.join(' ')).toContain('gutenberg.org');expect(formatExtraText(extraTextRequest('Extra text Enoch 44:1'),raw('enoch')).lines[0]).toContain('No matching');});

test('ambiguous labels expose all readings rather than silently selecting one',()=>{const raw='# Sample\n[24:1] First reading.\n[24:1] Second reading.';const lines=formatExtraText(extraTextRequest('Extra text Jubilees 24:1'),raw).lines;expect(lines[0]).toContain('Ambiguous');expect(lines[1]).toContain('First reading');expect(lines[2]).toContain('Second reading');});

test.each([['Tobit','tobit',14],['Judith','judith',16],['Wisdom of Solomon','wisdom',19],['Sirach','sirach',51]])('historical English %s source coverage',(name,id,chapters)=>{const req=extraTextRequest('Extra text '+name+' 1:1');expect(req.source.id).toBe(id);expect(new Set(parseExtraText(raw(id)).map(x=>x.chapter)).size).toBe(chapters);expect(formatExtraText(req,raw(id)).lines.join(' ')).toContain('King James');});
