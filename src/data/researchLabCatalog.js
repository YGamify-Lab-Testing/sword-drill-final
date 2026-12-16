// Original learning prompts; no copyrighted English Bible text.
const lab=(id,title,description,steps,tools,cases)=>({id,title,description,steps:steps.map(([key,label,hint])=>({key,label,hint})),tools,cases});
const exercise=(id,title,question,reference,prompt)=>({id,title,question,reference,prompt});
export const RESEARCH_LABS=[
lab('exegesis','Exegesis Lab','Move from textual observation to a defensible interpretation.',[
 ['observation','Textual observations','Identify speakers, repeated words, conjunctions, contrasts and structure.'],
 ['context','Literary and historical context','Describe the surrounding passage, genre and audience. Distinguish known facts from assumptions.'],
 ['language','Language and grammar','Record relevant original-language terms and grammatical relationships, with sources.'],
 ['interpretation','Interpretation','Explain how the evidence supports the interpretation; identify alternatives.'],
 ['application','Application and limitations','Distinguish original meaning from present-day application.']
],[['Greek lexicon','greek-lexicon'],['Hebrew lexicon','hebrew-lexicon'],['Connections','academy-workspace']],
[exercise('john1','The Word and creation','What does John 1:1-3 communicate about the Word and creation?','John 1:1-3','Examine the clause relationships; distinguish grammar from theological inference.'),
exercise('romans12','Renewal of the mind','How does Romans 12:1-2 relate to the preceding argument?','Romans 12:1-2','Investigate the opening transition, appeals and contrast between conformity and transformation.')]),
lab('manuscript','Manuscript Lab','Record actual readings, witness coverage and competing explanations.',[
 ['witnesses','Witness identification','Name the edition, manuscript or translation and its actual coverage.'],
 ['readings','Readings and differences','Transcribe or summarize the relevant readings, distinguishing gaps from omissions.'],
 ['external','External evidence','Consider witness dates, relationships, distribution and manuscript condition.'],
 ['internal','Internal evidence','Consider authorial usage, context and plausible scribal explanations.'],
 ['conclusion','Provisional textual judgment','State the limits and confidence of your conclusion. Do not assume age settles a variant.']
],[['Manuscript comparison','encyclopedia-manuscripts']],
[exercise('isaiah7','Isaiah 7:14 across witnesses','How do the Hebrew and Greek readings relate to Matthew 1:23?','Isaiah 7:14','Compare available Hebrew and Greek readings, noting that translation differences alone are not proof of a Hebrew textual variant.'),
exercise('john1text','Witness coverage in John','What do the available witnesses actually attest at John 1:1?','John 1:1','Check the witness labels and actual coverage before making a claim.')]),
lab('translation','Translation Lab','Practice original-language analysis and compare defensible renderings.',[
 ['parse','Morphology and syntax','Identify the forms and clause relationships.'],
 ['gloss','Lexical glosses','Record possible senses and select those supported by context.'],
 ['literal','Close translation','Write a close rendering of the original-language sentence.'],
 ['natural','Natural translation','Write a readable rendering and explain any changes.'],
 ['review','Translation comparison','Compare with published translations and explain alternatives.']
],[['Greek lexicon','greek-lexicon'],['Hebrew lexicon','hebrew-lexicon']],
[exercise('greek-john','Greek: John 1:14','Translate the following Greek clause and identify the subject and verb.','John 1:14','καὶ ὁ λόγος σὰρξ ἐγένετο'),
exercise('hebrew-psalm','Hebrew: Psalm 23:1','Translate the opening Hebrew clause and explain the nominal construction.','Psalm 23:1','יְהוָה רֹעִי'),
exercise('greek-romans','Greek: Romans 5:1','Translate the participial phrase and identify the case and number.','Romans 5:1','Δικαιωθέντες οὖν ἐκ πίστεως'),
exercise('hebrew-genesis','Hebrew: Genesis 1:1','Translate the opening clause; identify the verb, subject and objects.','Genesis 1:1','בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ')]),
lab('hermeneutics','Hermeneutics Lab','Evaluate competing interpretations without treating disagreement as error by default.',[
 ['genre','Genre and context','Identify genre, audience and immediate literary setting.'],
 ['readingA','Interpretation A','Present its strongest evidence fairly.'],
 ['readingB','Interpretation B','Present a genuine alternative and its strongest evidence.'],
 ['evaluation','Comparative evaluation','Assess explanatory power, assumptions and counterevidence.'],
 ['conclusion','Judgment and uncertainty','State a provisional conclusion and what would change it.']
],[['Biblical Encyclopedia','biblical-encyclopedia'],['Integrated challenges','knowledge-integration']],
[exercise('james2','Faith and works','How should James 2:14-26 be read alongside Romans 4?','James 2:14-26','Compare each author’s argument and meaning of key terms before resolving tensions.'),
exercise('revelation20','Millennial interpretations','How do different readings of Revelation 20 understand the thousand years?','Revelation 20:1-6','Compare genre, sequence and interpretive assumptions without grading denominational affiliation.')]),
lab('apologetics','Apologetics Lab','Build a charitable, logically structured argument with testable premises.',[
 ['claim','Claim','Formulate a specific, bounded claim.'],
 ['premises','Premises','Separate observations, assumptions and inferences.'],
 ['support','Supporting evidence','Explain how each source supports a premise.'],
 ['objection','Strongest objection','Represent a thoughtful opposing argument accurately.'],
 ['response','Response and conclusion','Address the objection, acknowledge limitations and revise the claim if needed.']
],[['Prophecy Mastery','prophecy-mastery'],['Biblical Encyclopedia','biblical-encyclopedia']],
[exercise('resurrection','Resurrection proclamation','What can 1 Corinthians 15:3-8 establish about early Christian proclamation?','1 Corinthians 15:3-8','Distinguish what the text claims, its historical context and further arguments for the claim.'),
exercise('psalm110','Messianic argument','How does Jesus use Psalm 110 in Matthew 22:41-46?','Matthew 22:41-46','Identify the premises and the conclusion, then consider alternative readings.')]),
lab('history','Historical Evidence Lab','Evaluate historical claims using source criticism and corroboration.',[
 ['claim','Historical claim','State the event or relationship being investigated and its scope.'],
 ['primary','Primary sources','Record provenance, approximate dates and what each source actually says.'],
 ['secondary','Secondary scholarship','Identify scholarly discussion and whether it is independent of primary evidence.'],
 ['corroboration','Corroboration and counterevidence','Distinguish agreement, dependence, silence and contradiction.'],
 ['conclusion','Historical judgment','Describe the strength of support and unresolved questions.']
],[['Bible GeoGuessr','bible-geoguesser'],['Bloodlines','biblical-bloodlines'],['Gospel timeline','encyclopedia-timeline']],
[exercise('cyrus','Cyrus and the return','What can Ezra 1 establish about the temple rebuilding proclamation?','Ezra 1:1-4','Separate the biblical account from external evidence; do not claim an artifact verifies details it does not mention.'),
exercise('genealogy','The Davidic line in Ruth','What relationships are explicitly recorded in Ruth 4:18-22?','Ruth 4:18-22','Distinguish named relationships from assumptions about the completeness of genealogies.')]),
lab('theology','Theology Lab','Compare doctrinal positions using biblical evidence and careful definitions.',[
 ['definition','Define the doctrine','Define terms and the question under investigation.'],
 ['positionA','Position A','Present its strongest biblical evidence and reasoning.'],
 ['positionB','Position B','Present a competing position with equal care.'],
 ['synthesis','Synthesis','Distinguish explicit claims, inference and theological tradition.'],
 ['conclusion','Conclusion and limitations','Explain your view and remaining questions without grading personal belief.']
],[['Christological studies','prophecy-mastery'],['Biblical Encyclopedia','biblical-encyclopedia']],
[exercise('incarnation','Incarnation and Philippians 2','What is the relationship between Christ’s humility and exaltation in Philippians 2?','Philippians 2:5-11','Compare this passage with John 1:14 and explain where interpretation goes beyond explicit wording.'),
exercise('covenant','New covenant','How does Hebrews 8 use Jeremiah 31:31-34?','Hebrews 8:8-12','Compare the promise and the later author’s application.')]),
lab('paper','Research Paper Lab','Develop an independent research paper with traceable evidence.',[
 ['abstract','Abstract and research question','Summarize the problem, approach and provisional conclusion.'],
 ['literature','Literature review','Describe prior scholarship and identify unresolved questions.'],
 ['method','Methodology','Explain source selection, interpretive method and limitations.'],
 ['analysis','Analysis and argument','Build the argument with evidence and address competing explanations.'],
 ['conclusion','Conclusion','Answer the research question, acknowledge limits and propose further research.']
],[['Biblical Encyclopedia','biblical-encyclopedia'],['Integrated challenges','knowledge-integration']],
[exercise('independent','Independent research paper','What biblical question will your paper investigate?','','Choose a bounded question, gather sources, document your method and develop a defensible argument.')])
];
export const TRANSLATION_GUIDES={
 'greek-john':{rendering:'And the Word became flesh.',notes:'ὁ λόγος is nominative singular and the subject; σάρξ is a nominative predicate; ἐγένετο is third-person singular aorist middle indicative of γίνομαι.'},
 'hebrew-psalm':{rendering:'YHWH is my shepherd.',notes:'The Hebrew clause has no explicit present-tense copula; רֹעִי is a shepherd form with a first-person singular suffix.'},
 'greek-romans':{rendering:'Therefore, having been justified by faith.',notes:'Δικαιωθέντες is a nominative masculine plural aorist passive participle; ἐκ πίστεως is a prepositional phrase.'},
 'hebrew-genesis':{rendering:'In the beginning God created the heavens and the earth.',notes:'בָּרָא is a Qal perfect third-person masculine singular; אֱלֹהִים is the subject here; אֵת introduces definite direct objects. The opening syntax has alternative scholarly analyses.'}
};
export const SOURCE_TYPES=['Scripture','Manuscript / edition','Primary historical source','Secondary scholarship','Lexicon / grammar','S.H.A.R.P. research lead','Other'];
