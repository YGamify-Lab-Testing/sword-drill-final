// Explicitly scoped interpretive comparisons. These are original textual study notes,
// not quotations from historians or assertions of a tradition's official position.
import {NEW_COMPARISONS,NEW_CONDITIONALS} from './phase12cStudies';
import {PHASE12D_COMPARISONS,PHASE12D_CONDITIONALS} from './phase12dStudies';
export const COMPARISONS=[
 {id:"faith-works",pattern:/\bfaith\b.*\bworks\b|\bworks\b.*\bfaith\b/i,parts:[
 {text:"Ephesians presents salvation as God's gift received through faith and identifies good works as an intended result, not grounds for boasting.",refs:["Ephesians 2:8-10"]},
 {text:"James challenges a claim to faith that lacks practical action, using the example of someone in need.",refs:["James 2:14-18"]}],
 conclusion:"The passages address distinguishable questions: the basis of salvation and the character of living faith. They should not be treated as contradictory without examining how each writer uses the terms faith and works.",qualification:"This is a contextual synthesis; Christian traditions differ on the precise formulation of justification."},
 {id:"incarnation-prayer",pattern:/\bjesus\b.*\b(?:god|divine|divinity)\b.*\bpray|\bjesus\b.*\bpray.*\b(?:god|divine|divinity)\b|\b(?:human|divine)\s+will\b.*\b(?:jesus|christ)\b/i,parts:[
 {text:"John identifies the Word as God and describes the Word becoming flesh.",refs:["John 1:1","John 1:14"]},
 {text:"In Gethsemane, Jesus expresses distress and submits his will to the Father.",refs:["Matthew 26:36-39","Luke 22:42"]},
 {text:"Hebrews describes Jesus offering prayers in the days of his flesh and learning obedience through suffering.",refs:["Hebrews 5:7-8"]}],
 conclusion:"The passages present Jesus' relationship to the Father and his embodied human life alongside the language of deity. His prayer is therefore not by itself a logical disproof of the claims made in John's prologue. The classical two-wills explanation is a theological interpretation of these texts, not a term stated in them.",qualification:"The passages do not independently settle every model of Christ's relationship to the Father."},
 {id:"sabbath-covenant",pattern:/\bsabbath\b.*\b(?:new covenant|christians|keep|still|required|obligation)\b|\b(?:keep|still|required|christians)\b.*\bsabbath\b/i,parts:[
 {text:"Exodus commands Israel to remember the seventh-day Sabbath and connects the command with creation.",refs:["Exodus 20:8-11"]},
 {text:"Jesus states that the Sabbath was made for humanity and describes the Son of Man as lord of it.",refs:["Mark 2:27-28"]},
 {text:"Colossians warns against being judged concerning food, festivals, new moons or Sabbaths.",refs:["Colossians 2:16-17"]}],
 conclusion:"A seventh-day observance reading emphasizes the creation pattern and Jesus' teaching. A non-obligation reading emphasizes Paul's warning against judgment regarding Sabbaths. The texts must be considered in their own settings, including the disputed application of Colossians.",qualification:"These are two textual arguments, not a verified survey of every Christian denomination."},
 {id:"gentile-inclusion",pattern:/\b(?:gentiles?|nations)\b.*\b(?:covenant|israel|people of god|grafted)\b|\b(?:covenant|israel|grafted)\b.*\bgentiles?\b/i,parts:[
 {text:"Jeremiah explicitly names the houses of Israel and Judah in the new-covenant promise.",refs:["Jeremiah 31:31-34"]},
 {text:"Ephesians describes Gentiles who had been strangers to the covenants becoming fellow citizens in Christ.",refs:["Ephesians 2:11-19"]},
 {text:"Romans compares Gentile believers to wild branches grafted into an olive tree and warns against boasting.",refs:["Romans 11:17-24"]}],
 conclusion:"The named recipients of Jeremiah's promise and the inclusion of Gentile believers in the New Testament are distinct claims that need not be mutually exclusive. The passages support Gentile participation; they do not by themselves establish that every Gentile believer is biologically descended from Israel.",qualification:"The relationship between Israel, the church and the new covenant remains a subject of theological interpretation."}
];
export const CONDITIONALS=[
 {id:"ask-wisdom",pattern:/\b(?:if|when)\b.*\black(?:s|ing)?\b.*\bwisdom\b|\bwhat should\b.*\black\b.*\bwisdom\b/i,condition:"A person lacks wisdom",consequence:"James instructs that person to ask God for wisdom, and the next verses address asking in faith.",refs:["James 1:5-6"]},
 {id:"confess-sins",pattern:/\b(?:if|when)\b.*\bconfess\b.*\bsins?\b/i,condition:"We confess our sins",consequence:"First John connects confession with God's faithfulness and justice in forgiving and cleansing from unrighteousness.",refs:["1 John 1:9"]},
 {id:"faith-no-works",pattern:/\b(?:if|when)\b.*\bfaith\b.*\b(?:no|without|does not have)\b.*\bworks\b/i,condition:"Someone claims faith without works",consequence:"James describes such faith as dead, illustrating the point with a person who is in need but receives no practical help.",refs:["James 2:14-17"]}
];
COMPARISONS.push(...NEW_COMPARISONS,...PHASE12D_COMPARISONS);
CONDITIONALS.push(...NEW_CONDITIONALS,...PHASE12D_CONDITIONALS);
export function matchComparison(question){return COMPARISONS.find(x=>x.pattern.test(question))||null;}
export function matchConditional(question){return CONDITIONALS.find(x=>x.pattern.test(question))||null;}
