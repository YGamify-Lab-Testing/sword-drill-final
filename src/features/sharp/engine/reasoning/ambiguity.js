import {IDENTITIES} from "../../data/identityStudies";
// Only unqualified identity questions are ambiguous here. Explicit research comparisons remain available.
export function ambiguousIdentity(question){
 const q=String(question??"").trim().replace(/[?.!]+$/,"");
 const m=q.match(/^(?:(?:who (?:is|was)|tell me about|which person is|which) )?([a-z]+)$/i);
 if(!m)return null;
 const r=IDENTITIES.find(x=>x.name.toLowerCase()===m[1].toLowerCase()&&!["Elijah","Eli"].includes(x.name));
 if(!r)return null;
 return {name:r.name,options:[r.a,r.b],message:"Which "+r.name+" do you mean: "+r.a+" or "+r.b+"? You can also ask to identify the different people named "+r.name+". The listed examples are not exhaustive."};
}
