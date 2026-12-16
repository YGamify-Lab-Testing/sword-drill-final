// Explicit two-step relationships only. No inference through marriage, names or editorial associations.
export function kinshipProof(facts,a,b,relation){
 if(!a||!b||a===b)return [];
 const rows=facts.filter(f=>f.scope==='biblical narrative'&&f.relation==='parent');
 const parents=n=>rows.filter(f=>f.object===n),children=n=>rows.filter(f=>f.subject===n);
 const sib=(x,y)=>{if(x===y)return [];const proof=[];for(const p of parents(x))for(const q of parents(y))if(p.subject===q.subject)proof.push(p,q);return proof;};
 const dedup=rs=>[...new Map(rs.map(f=>[JSON.stringify(f),f])).values()];
 if(relation==='parent-sibling'){for(const p of parents(b)){const s=sib(a,p.subject);if(s.length&&!parents(b).some(x=>x.subject===a))return dedup([...s,p]);}}
 if(relation==='sibling-child')return kinshipProof(facts,b,a,'parent-sibling');
 if(relation==='first-cousin'){if(sib(a,b).length||parents(a).some(p=>p.subject===b)||parents(b).some(p=>p.subject===a))return [];for(const p of parents(a))for(const q of parents(b)){const s=sib(p.subject,q.subject);if(s.length)return dedup([p,q,...s]);}}
 return [];
}
