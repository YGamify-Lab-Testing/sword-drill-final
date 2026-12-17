/** @jest-environment node */
import fs from 'fs';
import {rahlfsRequest,formatRahlfs} from './rahlfsCorpus';
const base='public/sharp-corpus/lxx-rahlfs/';
const manifest=JSON.parse(fs.readFileSync(base+'manifest.json','utf8'));
test('all local Rahlfs books match row and token inventory',()=>{for(const b of manifest.books){const rows=JSON.parse(fs.readFileSync(base+b.id+'.json','utf8'));expect(rows.length).toBe(b.rows);expect(rows.reduce((n,r)=>n+r.words.length,0)).toBe(b.tokens);expect(new Set(rows.map(r=>r.ref)).size).toBe(rows.length);}});
test('Rahlfs lookup preserves word and confidence without guessing',()=>{const b=manifest.books.find(x=>x.id==='jonah');const rows=JSON.parse(fs.readFileSync(base+b.id+'.json','utf8'));const r=formatRahlfs(rahlfsRequest('Rahlfs morphology Jonah 1:1'),b,rows,manifest);expect(r.lines[0]).toContain('λόγος');expect(r.lines.join(' ')).toContain('confidence');expect(r.lines.join(' ')).toContain('CC BY 4.0');expect(formatRahlfs(rahlfsRequest('Rahlfs text Jonah 99:99'),b,rows,manifest).lines[0]).toContain('No exact');});
