// Coverage labels describe the existing catalog's scope, not newly inferred facts.
export const CONTEXT_DIMENSIONS=[
 ["speaker","Speaker"],["audience","Audience"],["referent","Referent"],["sequence","Narrative sequence"],
 ["argument","Argument"],["condition","Condition"],["genre","Genre"],["function","Instruction or narrative"],
 ["setting","Literary and historical setting"],["covenant","Covenantal scope"],["lexical","Word sense"],
 ["grammar","Grammar"],["intertext","Quotation and intertext"],["theology","Theological synthesis"],["theme","Theme"]
];
export function contextDimensions(row){
 const d=new Set();
 if(row.domain==="theology"){d.add("theology");if(row.kind==="covenant")d.add("covenant");}
 if(row.domain==="discourse"){
  if(row.kind==="speaker"){d.add("speaker");d.add("audience");d.add("setting");}
  else if(row.kind==="quotation")d.add("intertext");
  else d.add(row.kind);
 }
 if(row.domain==="hermeneutic"){
  if(row.kind==="genre"){d.add("genre");if(row.id==="pauline-letter")d.add("audience");}
  if(row.kind==="function")d.add("function");
  if(row.kind==="covenant"){d.add("covenant");d.add("audience");}
  if(row.kind==="context"){d.add("setting");d.add("argument");}
  if(row.kind==="framework"){d.add("theology");if(["israel-gentiles","sabbath-readings"].includes(row.id))d.add("covenant");}
  if(row.kind==="prooftext")d.add("argument");
 }
 if(row.domain==="intertext")d.add("intertext");
 if(row.domain==="semantic")d.add(row.kind);
 return [...d];
}
// Regression queries explicitly exercise contextual contrasts rather than new exegesis.
export const CONTEXT_FOCUS_CASES=[
 ["speaker","John 18:36","discourse:jesus-pilate"],["audience","Acts 17:22","discourse:paul-athens"],
 ["referent","John 1:14","discourse:word-made-flesh"],["referent","Galatians 3:16","discourse:seed-abraham"],
 ["sequence","Mark 5:35","discourse:jairus-daughter"],["argument","Romans 3:28","discourse:faith-boasting"],
 ["condition","Ezekiel 18:21","discourse:wicked-turns"],["genre","Psalms 23:1","hermeneutic:psalm-shepherd"],
 ["function","Judges 6:37","hermeneutic:gideon-fleece"],["setting","Jeremiah 29:11","hermeneutic:jeremiah-hope"],
 ["covenant","Exodus 31:13","hermeneutic:sabbath-scope"],["covenant","Jeremiah 31:31","hermeneutic:new-covenant-scope"],
 ["grammar","John 10:30","semantic:one-john"],["lexical","John 1:1","semantic:logos-john"],
 ["intertext","Matthew 3:3","intertext:wilderness-voice"],["theme","Jonah 4:2","discourse:jonah-mercy"],
 ["theology","John 17:5","theology:preexistence"],["audience","Philippians 1:1","hermeneutic:pauline-letter"]
];
export const CONTEXT_COMPARE_CASES=[
 ["John 18:36","Acts 17:22"],["John 1:1","Luke 8:11"],["John 10:30","John 17:21"],
 ["Jeremiah 31:31","Hebrews 8:8"],["Exodus 31:13","Mark 2:27"],["Genesis 4:1","Exodus 1:8"],
 ["Isaiah 7:14","Matthew 1:22"],["Romans 3:28","James 2:24"]
];
