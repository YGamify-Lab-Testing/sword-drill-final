/** @jest-environment node */
import fs from 'fs';
import {cntrRequest,formatCntr} from './cntrCorpus';
import manifest from '../../data/cntrCoverage.json';
test('CNTR full source files and exact lookup',()=>{for(const w of manifest.witnesses){const raw=fs.readFileSync('public/sharp-corpus/cntr/'+w.id+'.txt','utf8');expect(raw.trimEnd().split(/\r?\n/)).toHaveLength(w.rows);}const q=cntrRequest('Manuscript text Sinaiticus; John 1:1');expect(q.code).toBe('43001001');const raw=fs.readFileSync('public/sharp-corpus/cntr/01.txt','utf8');const r=formatCntr(q,raw);expect(r.lines[0]).toMatch(/^43001001 /);expect(r.lines.join(' ')).toContain('CC BY-SA 4.0');expect(cntrRequest('John 1:1')).toBeNull();});
