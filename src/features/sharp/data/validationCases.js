// Independently specified from the 12X rule tables; developer-authored, not external expert labels.
// Each pair deliberately changes declared evidence, not denomination or claimant identity.
const pairs=[
 ["suffering","Suffering always establishes personal wrongdoing","Deuteronomy 28:15-24","John 9:1-3; Job 1:8-12"],
 ["strength","Philippians promises unlimited personal achievement","Philippians 4:13","Philippians 4:10-14"],
 ["shepherd","The shepherd image is a literal occupation","Psalms 23:1","Psalms 23:1-6"],
 ["faith","Faith and works can be assessed using only one author","Romans 3:28","James 2:14-18"],
 ["covenant","A covenant claim requires no context beyond one verse","Jeremiah 31:31","Jeremiah 31:31-34"],
 ["sonship","One verse settles every question of sonship","John 1:1","John 1:14-18; John 17:1-5"],
 ["law","A single statement settles all applications of the law","Matthew 5:17","Matthew 5:17-20"],
 ["resurrection","A resurrection claim needs no surrounding argument","1 Corinthians 15:12","1 Corinthians 15:12-19"],
 ["judgment","The judgment instruction has no context","Matthew 7:1","Matthew 7:1-5"],
 ["confession","Confession may be interpreted without its argument","1 John 1:9","1 John 1:5-10"],
 ["creation","A single verse settles every theological question of creation","Genesis 1:1","Genesis 1:1-3"],
 ["mercy","The potter imagery settles every question of election","Romans 9:22","Romans 9:20-23; Romans 11:32"],
];
export const VALIDATION_CASES=pairs.flatMap(([id,claim,anchor,context])=>[
 {id:id+"-partial",topic:id,claim,cited:anchor,context:anchor,counter:context,expected:true},
 {id:id+"-full",topic:id,claim,cited:anchor+"; "+context,context:anchor,counter:context,expected:false},
]);
export const LANGUAGE_CASES=[
 {id:"john-unity",ref:"John 10:30",sourceRef:"John 10:30",book:"JOH.csv",kind:"Greek",chapter:10,verse:30,code:"G1510",expected:"V-PAI-1P",scope:"Plural verb is a grammatical observation, not proof of a particular ontology."},
 {id:"john-word",ref:"John 1:1",sourceRef:"John 1:1",book:"JOH.csv",kind:"Greek",chapter:1,verse:1,code:"G3056",expected:"N-NSM",scope:"Nominative singular does not settle the full theological interpretation."},
 {id:"creation-verb",ref:"Genesis 1:1",sourceRef:"Genesis 1:1",book:"Gen.xml",kind:"Hebrew",chapter:1,verse:1,code:"H1254",expected:"HVqp3ms",scope:"Verbal agreement does not alone define the nature of God."},
 {id:"creation-noun",ref:"Genesis 1:1",sourceRef:"Genesis 1:1",book:"Gen.xml",kind:"Hebrew",chapter:1,verse:1,code:"H430",expected:"HNcmpa",scope:"Morphological plurality does not decide the referential meaning by itself."},
];
