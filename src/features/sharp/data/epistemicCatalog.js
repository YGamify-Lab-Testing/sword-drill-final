// Classifications concern the form of an existing claim, not independent verification.
// Direct-text paraphrases are not verbatim quotations; all classifications are editorial.
import {THEOLOGICAL_RECORDS} from "./theologicalStudies.js";
import {HERMENEUTIC_RECORDS} from "./hermeneuticStudies.js";
import {CLAIM_CASES,POSITION_STUDIES} from "./claimStudies.js";
const synthesis=new Set(["theology:holiness","theology:image","theology:kingdom","theology:grace-faith","theology:perseverance","theology:resurrection","theology:faith-works","hermeneutic:psalm-shepherd","hermeneutic:philippians-strength","hermeneutic:jeremiah-hope","hermeneutic:romans-context","hermeneutic:first-john-confession","hermeneutic:faith-works-readings","hermeneutic:sonship-readings","hermeneutic:judge-not","hermeneutic:two-three"]);
const interpretation=new Set(["theology:assurance-readings","hermeneutic:suffering-sin"]);
const form=(key,c)=>c.id!=="bounded"?"candidate assertion to test":interpretation.has(key)?"interpretive assessment":synthesis.has(key)?"contextual synthesis":"textual observation (paraphrase)";
export const EPISTEMIC_STUDIES=[...THEOLOGICAL_RECORDS.map(row=>({domain:"theology",row})),...HERMENEUTIC_RECORDS.map(row=>({domain:"hermeneutic",row}))].map(({domain,row})=>{
 const key=domain+":"+row.id;return {key,title:row.title,domain,id:row.id,contexts:row.contexts,scope:row.limit||row.rule,candidates:row.candidates.map(c=>({...c,form:form(key,c)}))};
});
export const EPISTEMIC_CHALLENGES=CLAIM_CASES;
export const EPISTEMIC_POSITIONS=POSITION_STUDIES;
