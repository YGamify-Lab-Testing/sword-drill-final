import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ArrowLeft, Heart, RotateCcw, CheckCircle, BookOpen } from 'lucide-react';

const MAX_HEARTS = 5;

const COURSE_ALPHABETS = {
  ancientHebrew: [
    { char: 'א', name: 'Aleph', transliteration: 'ʾ', sound: 'silent / glottal stop' },
    { char: 'ב', name: 'Bet', transliteration: 'b/v', sound: 'b or v' },
    { char: 'ג', name: 'Gimel', transliteration: 'g', sound: 'g as in go' },
    { char: 'ד', name: 'Dalet', transliteration: 'd', sound: 'd as in door' },
    { char: 'ה', name: 'He', transliteration: 'h', sound: 'h as in house' },
    { char: 'ו', name: 'Vav', transliteration: 'w/v', sound: 'w or v' },
    { char: 'ז', name: 'Zayin', transliteration: 'z', sound: 'z as in zoo' },
    { char: 'ח', name: 'Het', transliteration: 'h', sound: 'kh as in Bach' },
    { char: 'ט', name: 'Tet', transliteration: 't', sound: 'emphatic t' },
    { char: 'י', name: 'Yod', transliteration: 'y', sound: 'y as in yes' },
    { char: 'כ', name: 'Kaf', transliteration: 'k/kh', sound: 'k or kh', finalForm: 'ך' },
    { char: 'ל', name: 'Lamed', transliteration: 'l', sound: 'l as in lamp' },
    { char: 'מ', name: 'Mem', transliteration: 'm', sound: 'm as in moon', finalForm: 'ם' },
    { char: 'נ', name: 'Nun', transliteration: 'n', sound: 'n as in noon', finalForm: 'ן' },
    { char: 'ס', name: 'Samekh', transliteration: 's', sound: 's as in sun' },
    { char: 'ע', name: 'Ayin', transliteration: 'ʿ', sound: 'voiced guttural' },
    { char: 'פ', name: 'Pe', transliteration: 'p/f', sound: 'p or f', finalForm: 'ף' },
    { char: 'צ', name: 'Tsadi', transliteration: 'ts', sound: 'ts as in cats', finalForm: 'ץ' },
    { char: 'ק', name: 'Qof', transliteration: 'q', sound: 'back-of-throat k' },
    { char: 'ר', name: 'Resh', transliteration: 'r', sound: 'r as in run' },
    { char: 'ש', name: 'Shin', transliteration: 'sh/s', sound: 'sh or s' },
    { char: 'ת', name: 'Tav', transliteration: 't', sound: 't as in top' }
  ],
  paleoHebrew: [
    { char: '𐤀', name: 'Aleph', transliteration: 'ʾ', sound: 'silent / glottal stop' },
    { char: '𐤁', name: 'Bet', transliteration: 'b', sound: 'b as in bed' },
    { char: '𐤂', name: 'Gimel', transliteration: 'g', sound: 'g as in go' },
    { char: '𐤃', name: 'Dalet', transliteration: 'd', sound: 'd as in door' },
    { char: '𐤄', name: 'He', transliteration: 'h', sound: 'h as in house' },
    { char: '𐤅', name: 'Waw', transliteration: 'w', sound: 'w as in water' },
    { char: '𐤆', name: 'Zayin', transliteration: 'z', sound: 'z as in zoo' },
    { char: '𐤇', name: 'Het', transliteration: 'h', sound: 'kh as in Bach' },
    { char: '𐤈', name: 'Tet', transliteration: 't', sound: 'emphatic t' },
    { char: '𐤉', name: 'Yod', transliteration: 'y', sound: 'y as in yes' },
    { char: '𐤊', name: 'Kaf', transliteration: 'k', sound: 'k as in kit' },
    { char: '𐤋', name: 'Lamed', transliteration: 'l', sound: 'l as in lamp' },
    { char: '𐤌', name: 'Mem', transliteration: 'm', sound: 'm as in moon' },
    { char: '𐤍', name: 'Nun', transliteration: 'n', sound: 'n as in noon' },
    { char: '𐤎', name: 'Samekh', transliteration: 's', sound: 's as in sun' },
    { char: '𐤏', name: 'Ayin', transliteration: 'ʿ', sound: 'guttural consonant' },
    { char: '𐤐', name: 'Pe', transliteration: 'p', sound: 'p as in pit' },
    { char: '𐤑', name: 'Tsadi', transliteration: 'ts', sound: 'ts as in cats' },
    { char: '𐤒', name: 'Qof', transliteration: 'q', sound: 'back-of-throat k' },
    { char: '𐤓', name: 'Resh', transliteration: 'r', sound: 'r as in run' },
    { char: '𐤔', name: 'Shin', transliteration: 'sh', sound: 'sh as in ship' },
    { char: '𐤕', name: 'Tav', transliteration: 't', sound: 't as in top' }
  ],
  aramaic: [
    { char: 'ܐ', name: 'Alaph', transliteration: 'ʾ', sound: 'silent / glottal stop' },
    { char: 'ܒ', name: 'Beth', transliteration: 'b/v', sound: 'b or v' },
    { char: 'ܓ', name: 'Gamal', transliteration: 'g', sound: 'g as in go' },
    { char: 'ܕ', name: 'Dalath', transliteration: 'd', sound: 'd as in door' },
    { char: 'ܗ', name: 'He', transliteration: 'h', sound: 'h as in house' },
    { char: 'ܘ', name: 'Waw', transliteration: 'w', sound: 'w as in water' },
    { char: 'ܙ', name: 'Zain', transliteration: 'z', sound: 'z as in zoo' },
    { char: 'ܚ', name: 'Heth', transliteration: 'h', sound: 'kh as in Bach' },
    { char: 'ܛ', name: 'Teth', transliteration: 't', sound: 'emphatic t' },
    { char: 'ܝ', name: 'Yodh', transliteration: 'y', sound: 'y as in yes' },
    { char: 'ܟ', name: 'Kaph', transliteration: 'k/kh', sound: 'k or kh' },
    { char: 'ܠ', name: 'Lamadh', transliteration: 'l', sound: 'l as in lamp' },
    { char: 'ܡ', name: 'Mim', transliteration: 'm', sound: 'm as in moon' },
    { char: 'ܢ', name: 'Nun', transliteration: 'n', sound: 'n as in noon' },
    { char: 'ܣ', name: 'Semkath', transliteration: 's', sound: 's as in sun' },
    { char: 'ܥ', name: 'E', transliteration: 'ʿ', sound: 'voiced guttural' },
    { char: 'ܦ', name: 'Pe', transliteration: 'p/f', sound: 'p or f' },
    { char: 'ܨ', name: 'Sadhe', transliteration: 's', sound: 'emphatic s' },
    { char: 'ܩ', name: 'Qoph', transliteration: 'q', sound: 'back-of-throat k' },
    { char: 'ܪ', name: 'Rish', transliteration: 'r', sound: 'r as in run' },
    { char: 'ܫ', name: 'Shin', transliteration: 'sh', sound: 'sh as in ship' },
    { char: 'ܬ', name: 'Taw', transliteration: 't', sound: 't as in top' }
  ],
  koineGreek: [
    { char: 'Α', name: 'Alpha', lowercase: 'α', transliteration: 'a', sound: 'a as in father' },
    { char: 'Β', name: 'Beta', lowercase: 'β', transliteration: 'b', sound: 'b as in bed' },
    { char: 'Γ', name: 'Gamma', lowercase: 'γ', transliteration: 'g', sound: 'g as in go' },
    { char: 'Δ', name: 'Delta', lowercase: 'δ', transliteration: 'd', sound: 'd as in door' },
    { char: 'Ε', name: 'Epsilon', lowercase: 'ε', transliteration: 'e', sound: 'short e as in met' },
    { char: 'Ζ', name: 'Zeta', lowercase: 'ζ', transliteration: 'z', sound: 'dz or z' },
    { char: 'Η', name: 'Eta', lowercase: 'η', transliteration: 'e', sound: 'long e as in they' },
    { char: 'Θ', name: 'Theta', lowercase: 'θ', transliteration: 'th', sound: 'th as in thin' },
    { char: 'Ι', name: 'Iota', lowercase: 'ι', transliteration: 'i', sound: 'i as in sit' },
    { char: 'Κ', name: 'Kappa', lowercase: 'κ', transliteration: 'k', sound: 'k as in kit' },
    { char: 'Λ', name: 'Lambda', lowercase: 'λ', transliteration: 'l', sound: 'l as in lamp' },
    { char: 'Μ', name: 'Mu', lowercase: 'μ', transliteration: 'm', sound: 'm as in moon' },
    { char: 'Ν', name: 'Nu', lowercase: 'ν', transliteration: 'n', sound: 'n as in noon' },
    { char: 'Ξ', name: 'Xi', lowercase: 'ξ', transliteration: 'x', sound: 'x as in box' },
    { char: 'Ο', name: 'Omicron', lowercase: 'ο', transliteration: 'o', sound: 'short o as in hot' },
    { char: 'Π', name: 'Pi', lowercase: 'π', transliteration: 'p', sound: 'p as in pit' },
    { char: 'Ρ', name: 'Rho', lowercase: 'ρ', transliteration: 'r', sound: 'rolled r' },
    { char: 'Σ', name: 'Sigma', lowercase: 'σ', transliteration: 's', sound: 's as in sun', finalForm: 'ς' },
    { char: 'Τ', name: 'Tau', lowercase: 'τ', transliteration: 't', sound: 't as in top' },
    { char: 'Υ', name: 'Upsilon', lowercase: 'υ', transliteration: 'u', sound: 'u as in French tu' },
    { char: 'Φ', name: 'Phi', lowercase: 'φ', transliteration: 'ph', sound: 'f as in phone' },
    { char: 'Χ', name: 'Chi', lowercase: 'χ', transliteration: 'ch', sound: 'ch as in Bach' },
    { char: 'Ψ', name: 'Psi', lowercase: 'ψ', transliteration: 'ps', sound: 'ps as in lapse' },
    { char: 'Ω', name: 'Omega', lowercase: 'ω', transliteration: 'o', sound: 'long o as in bone' }
  ],
  geez: [
    { char: 'ሀ', name: 'Ha (1st order)', transliteration: 'hae', sound: 'hae' },
    { char: 'ሁ', name: 'Hu (2nd order)', transliteration: 'hu', sound: 'hu' },
    { char: 'ሂ', name: 'Hi (3rd order)', transliteration: 'hi', sound: 'hi' },
    { char: 'ሃ', name: 'Ha (4th order)', transliteration: 'ha', sound: 'ha' },
    { char: 'ሄ', name: 'He (5th order)', transliteration: 'he', sound: 'he' },
    { char: 'ህ', name: 'He (6th order)', transliteration: 'huh', sound: 'huh (schwa-like)' },
    { char: 'ሆ', name: 'Ho (7th order)', transliteration: 'ho', sound: 'ho' }
  ],
  amharic: [
    { char: 'ሀ', name: 'Hae', transliteration: 'hae', sound: 'hae' },
    { char: 'ሁ', name: 'Hu', transliteration: 'hu', sound: 'hu' },
    { char: 'ሂ', name: 'Hi', transliteration: 'hi', sound: 'hi' },
    { char: 'ሃ', name: 'Ha', transliteration: 'ha', sound: 'ha' },
    { char: 'ሄ', name: 'He', transliteration: 'he', sound: 'he' },
    { char: 'ህ', name: 'Huh', transliteration: 'huh', sound: 'huh (schwa-like)' },
    { char: 'ሆ', name: 'Ho', transliteration: 'ho', sound: 'ho' },
    { char: 'ለ', name: 'Lae', transliteration: 'lae', sound: 'lae' },
    { char: 'ሉ', name: 'Lu', transliteration: 'lu', sound: 'lu' },
    { char: 'ሊ', name: 'Li', transliteration: 'li', sound: 'li' },
    { char: 'ላ', name: 'La', transliteration: 'la', sound: 'la' },
    { char: 'ሌ', name: 'Le', transliteration: 'le', sound: 'le' },
    { char: 'ል', name: 'Luh', transliteration: 'luh', sound: 'luh (schwa-like)' },
    { char: 'ሎ', name: 'Lo', transliteration: 'lo', sound: 'lo' }
  ]
};


const aliases = { greekI:'koineGreek', greekII:'koineGreek', hebrewI:'ancientHebrew', hebrewII:'ancientHebrew', aramaic:'ancientHebrew' };
const shuffle = items => { const a=[...items]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a; };
const clean = value => String(value ?? '').trim();
const norm = value => clean(value).normalize('NFC').toLocaleLowerCase().replace(/\s+/g,' ');
const unique = a => [...new Set(a.map(clean).filter(Boolean))];
const native = /[\u0370-\u03ff\u1f00-\u1fff\u0590-\u05ff\u1200-\u137f\u{10900}-\u{1091f}]/u;
const paleo = Object.fromEntries(Array.from('אבגדהוזחטיכלמנסעפצקרשת').map((c,i)=>[c,String.fromCodePoint(0x10900+i)]));
Object.assign(paleo,{ך:paleo.כ,ם:paleo.מ,ן:paleo.נ,ף:paleo.פ,ץ:paleo.צ});
const paleoForm = value => Array.from(value).map(c=>paleo[c]||c).join('');
const amharicSamples = [
 ['ሰላም','sälam','peace'],['ቤት','bet','house'],['ውሃ','wəha','water'],
 ['እናት','ənat','mother'],['አባት','abat','father'],['ቀን','qän','day'],
 ['ሌሊት','lelit','night'],['መጽሐፍ','mäṣḥaf','book']
];
export function lessonStorageKey(userId,languageId,unitId){return 'language-practice-v2:'+JSON.stringify([userId||'guest',languageId,String(unitId)]);}
export function readLanguageReview(userId,languageId,unitId){try{return JSON.parse(localStorage.getItem(lessonStorageKey(userId,languageId,unitId))||'null')||null;}catch{return null;}}
function writeReview(userId,languageId,unitId,accuracy){
 try{const prior=readLanguageReview(userId,languageId,unitId);const level=accuracy>=90?Math.min(5,(prior?.level||0)+1):accuracy>=80?Math.max(1,prior?.level||0):0;const days=[1,1,3,7,14,30][level];localStorage.setItem(lessonStorageKey(userId,languageId,unitId),JSON.stringify({level,accuracy,reviewAt:Date.now()+days*86400000,completedAt:Date.now()}));}catch{}
}
function letterItems(unit,id){
 if(Array.isArray(unit.letters)&&unit.letters.length)return unit.letters.filter(l=>l.char&&l.name);
 if(!/alphabet|script|fidel|pronunciation|letter forms/i.test(unit.title||''))return [];
 const key=aliases[id]||id;
 const base=COURSE_ALPHABETS[key]||[];
 const extra=key==='amharic'?Array.from('መሙሚማሜምሞ').map((char,i)=>({char,name:'M series · order '+(i+1),transliteration:['mä','mu','mi','ma','me','mə','mo'][i],sound:i===5?'m with a reduced vowel, or m without a vowel':['mä','mu','mi','ma','me','mə','mo'][i]})):[];
 return [...base,...extra].map(l=>id==='aramaic'?{...l,sound:'See Biblical Aramaic pronunciation notes; reading traditions vary.'}:l);
}
function wordItems(unit,id){
 const items=[];
 for(const section of unit.content||[]){
   for(const line of String(section.text||'').split('\n')){
     const fields=line.trim().split(/\s+[—–]\s+|\s+-\s+/);
     if(fields.length!==3||!native.test(fields[0])||fields[0].includes(':')||fields.some(x=>!x.trim())||fields[0].length>65||fields[2].length>100)continue;
     const form=id==='paleoHebrew'?paleoForm(fields[0]):fields[0];
     items.push({term:form,transliteration:fields[1],definition:fields[2]});
   }
 }
 if(id==='amharic'&&/fidel|script|pronunciation|noun|vocabulary/i.test(unit.title||''))amharicSamples.forEach(([term,transliteration,definition])=>items.push({term,transliteration,definition}));
 const seen=new Set();return items.filter(x=>{const k=norm(x.term)+'|'+norm(x.definition);if(seen.has(k))return false;seen.add(k);return true;});
}

// Curated sentence patterns and short biblical excerpts. English glosses are teaching translations.
const SENTENCE_BANK = {"greek":[["ὁ λόγος","the word","Teaching phrase","The article agrees with the noun in case, number and gender."],["τὸ φῶς","the light","Teaching phrase","A neuter singular article accompanies φῶς."],["ὁ θεὸς ἀγάπη ἐστίν","God is love","1 John 4:8","The predicate noun ἀγάπη describes the subject."],["ἐν ἀρχῇ ἦν ὁ λόγος","In the beginning was the Word","John 1:1","The preposition ἐν takes the dative here."],["ὁ μαθητὴς γράφει","The disciple writes","Teaching sentence","γράφει is third-person singular present active indicative."],["ὁ διδάσκαλος λέγει","The teacher speaks","Teaching sentence","λέγει is a third-person singular present form."],["σὺ εἶ ὁ υἱός μου","You are my son","Mark 1:11 (excerpt)","εἶ is second-person singular; μου is possessive genitive."],["ἐγώ εἰμι τὸ φῶς","I am the light","John 8:12 (excerpt)","εἰμι is first-person singular."],["τὸ φῶς ἐν τῇ σκοτίᾳ φαίνει","The light shines in the darkness","John 1:5 (excerpt)","τῇ σκοτίᾳ is dative after ἐν."],["πάντα διʼ αὐτοῦ ἐγένετο","All things came into being through him","John 1:3 (excerpt)","ἐγένετο is aorist middle indicative."],["ὁ λόγος ἦν πρὸς τὸν θεόν","The Word was with God","John 1:1 (excerpt)","πρός takes the accusative here."],["καὶ ὁ λόγος σὰρξ ἐγένετο","And the Word became flesh","John 1:14 (excerpt)","σάρξ is a predicate nominative."],["ἐδάκρυσεν ὁ Ἰησοῦς","Jesus wept","John 11:35","ἐδάκρυσεν is aorist active indicative."],["αὐτὸς δὲ βαπτίσει ὑμᾶς","But he will baptize you","Mark 1:8 (excerpt)","βαπτίσει is future active indicative."],["ἡ πίστις σου σέσωκέν σε","Your faith has saved you","Mark 5:34 (excerpt)","σέσωκεν is perfect active indicative."],["ὃ γέγονεν","what has come into being","John 1:3–4 (clause; punctuation varies)","γέγονεν is a perfect active form."],["ὁ πιστεύων εἰς ἐμὲ","the one who believes in me","John 6:35 (excerpt)","The article makes the participle substantival."],["ὁ ἔχων ὦτα ἀκουέτω","Let the one who has ears hear","Matthew 11:15","ἔχων is a participle; ἀκουέτω is an imperative."],["θέλω γράφειν","I want to write","Teaching sentence","γράφειν is a present active infinitive."],["ἵνα ζωὴν ἔχωσιν","so that they may have life","John 10:10 (excerpt)","ἔχωσιν is a present subjunctive after ἵνα."],["ἐν αὐτῷ ζωὴ ἦν","In him was life","John 1:4 (excerpt)","αὐτῷ is dative after ἐν."],["ὁ κόσμος αὐτὸν οὐκ ἔγνω","The world did not know him","John 1:10 (excerpt)","αὐτόν is the accusative direct object."],["καὶ ὁ κόσμος διʼ αὐτοῦ ἐγένετο","And the world came into being through him","John 1:10 (excerpt)","The preposition διά with genitive expresses agency."],["ἐν τῷ κόσμῳ ἦν","He was in the world","John 1:10 (excerpt)","The subject is supplied by context; ἦν is imperfect."]],"hebrew":[["בֵּית מֶלֶךְ","a king’s house","Teaching phrase","The first noun is in construct relation to the second."],["אִישׁ טוֹב","a good man","Teaching phrase","The adjective follows the noun and agrees in gender and number."],["יְהִי אוֹר","Let there be light","Genesis 1:3 (excerpt)","יְהִי is a jussive form of היה."],["וַיְהִי אוֹר","And there was light","Genesis 1:3 (excerpt)","וַיְהִי is a narrative wayyiqtol form."],["בֵּית הַמֶּלֶךְ","the king’s house","Teaching phrase","The definite second noun makes the construct chain definite."],["אִשָּׁה טוֹבָה","a good woman","Teaching phrase","The feminine adjective agrees with the feminine noun."],["בָּרָא אֱלֹהִים","God created","Genesis 1:1 (excerpt)","בָּרָא is a Qal perfect third-person masculine singular form."],["וַיֹּאמֶר אֱלֹהִים","And God said","Genesis 1:3 (excerpt)","The verb precedes its subject in this narrative clause."],["וַיַּרְא אֱלֹהִים","And God saw","Genesis 1:4 (excerpt)","The weak verb ראה appears here in a narrative form."],["וַיַּבְדֵּל אֱלֹהִים","And God separated","Genesis 1:4 (excerpt)","The verb is a Hiphil narrative form of בדל."],["וַיִּקְרָא אֱלֹהִים לָאוֹר יוֹם","And God called the light Day","Genesis 1:5 (excerpt)","The naming verb is followed by its subject and complements."],["כִּי טוֹב","that it was good","Genesis 1:4 (excerpt)","כִּי introduces the clause."],["יְהוָה רֹעִי","The LORD is my shepherd","Psalm 23:1 (excerpt)","The suffix ־ִי marks first-person singular possession."],["לֹא אֶחְסָר","I shall not lack","Psalm 23:1 (excerpt)","לֹא negates the verb."],["בְּרֵאשִׁית בָּרָא אֱלֹהִים","In the beginning God created","Genesis 1:1 (excerpt)","A prepositional expression comes before the verb."],["וַיְהִי עֶרֶב וַיְהִי בֹקֶר","And there was evening and there was morning","Genesis 1:5 (excerpt)","Two parallel narrative clauses."],["וַיֵּלֶךְ אַבְרָם","And Abram went","Genesis 12:4 (excerpt)","הלך is a weak verb in the narrative sequence."],["וַיָּקָם קַיִן","And Cain rose up","Genesis 4:8 (excerpt)","קום is a middle-weak root."],["וַיְקַדֵּשׁ אֹתוֹ","And he sanctified it","Genesis 2:3 (excerpt)","The Piel verb is followed by a pronominal object."],["וַיְבָרֶךְ אֱלֹהִים","And God blessed","Genesis 2:3 (excerpt)","The root ברך occurs in the Piel stem here."],["כִּי עִמָּדִי אָתָּה","for you are with me","Psalm 23:4 (excerpt)","The prepositional form carries a first-person suffix."],["שִׁבְטְךָ וּמִשְׁעַנְתֶּךָ","your rod and your staff","Psalm 23:4 (excerpt)","Both nouns carry a second-person masculine singular suffix."],["יֹשֵׁב בַּסֵּתֶר","one who dwells in the shelter","Psalm 91:1 (excerpt)","יֹשֵׁב is a Qal active participle."],["לִשְׁמֹר אֶת הַדֶּרֶךְ","to guard the way","Genesis 3:24 (excerpt)","לִשְׁמֹר is a Qal infinitive construct."],["וְהָאָרֶץ הָיְתָה תֹהוּ וָבֹהוּ","And the earth was formless and void","Genesis 1:2 (excerpt)","A subject-first clause provides background."],["וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר","And God said, Let there be light","Genesis 1:3 (excerpt)","A speech-introducing clause precedes direct speech."],["טוֹב וָחֶסֶד יִרְדְּפוּנִי","Goodness and steadfast love will pursue me","Psalm 23:6 (excerpt)","The plural verb carries a first-person object suffix."],["כִּי יָדַע יְהוָה דֶּרֶךְ צַדִּיקִים","For the LORD knows the way of the righteous","Psalm 1:6 (excerpt)","The final two nouns form a construct relationship."]],"aramaic":[["מַלְכָּא לְעָלְמִין חֱיִי","O king, live forever","Daniel 2:4 (excerpt)","The imperative follows the vocative and time expression."],["עָנֵה דָנִיֵּאל וְאָמַר","Daniel answered and said","Daniel 2:20 (excerpt)","Two coordinated verbs introduce speech."],["דָּנִיֵּאל עַל","Daniel went in","Daniel 2:16 (excerpt)","The verb follows the named subject."],["רָזָא גֲלִי","The mystery was revealed","Daniel 2:19 (excerpt)","The subject is followed by a passive verbal form."],["אֱלָהּ שְׁמַיָּא","God of heaven","Daniel 2:19 (excerpt)","A construct relationship joins the two nouns."],["שְׁמֵהּ דִּי אֱלָהָא","the name of God","Daniel 2:20 (excerpt; maqqef separated)","דִּי introduces the genitive relationship."],["גָּלֵא עַמִּיקָתָא וּמְסַתְּרָתָא","He reveals deep and hidden things","Daniel 2:22 (excerpt)","גָּלֵא is an active participle."],["גָּלֵא רָזִין","revealing mysteries","Daniel 2:28 (excerpt)","The participle is followed by a plural object."],["מִן עָלְמָא וְעַד עָלְמָא","from age to age","Daniel 2:20 (excerpt; maqqef separated)","מִן and עַד mark the endpoints."],["אִיתַי אֱלָהּ בִּשְׁמַיָּא","There is a God in heaven","Daniel 2:28 (excerpt)","אִיתַי is an existential expression."],["בֵּית אֱלָהָא דִּי בִירוּשְׁלֶם","the house of God in Jerusalem","Ezra 4:24 (excerpt; maqqef separated)","דִּי links the following location phrase."],["לֶהֱוֵא שְׁמֵהּ דִּי אֱלָהָא מְבָרַךְ","May the name of God be blessed","Daniel 2:20 (excerpt; maqqef separated)","לֶהֱוֵא introduces the wish; מְבָרַךְ is passive."]],"amharic":[["ሰላም ነው","It is peaceful / all is well","Teaching phrase","ነው is a masculine singular copula."],["ደህና ነኝ","I am well","Teaching sentence","ነኝ is the first-person singular copula."],["እኔ ተማሪ ነኝ","I am a student","Teaching sentence","The copula follows the noun."],["ይህ መጽሐፍ ነው","This is a book","Teaching sentence","ይህ introduces the demonstrative subject."],["እሷ ተማሪ ናት","She is a student","Teaching sentence","ናት is the feminine singular copula."],["እሱ አስተማሪ ነው","He is a teacher","Teaching sentence","ነው agrees with the masculine singular subject."],["እኔ ውሃ እጠጣለሁ","I drink water","Teaching sentence","The object precedes the verb."],["እኔ ዳቦ እበላለሁ","I eat bread","Teaching sentence","The verb carries first-person singular agreement."],["እሷ መጽሐፍ ታነባለች","She reads a book","Teaching sentence","The verb follows the object and agrees with the feminine subject."],["እሱ መጽሐፍ ያነባል","He reads a book","Teaching sentence","The verb agrees with the masculine singular subject."],["ይህ የእኔ መጽሐፍ ነው","This is my book","Teaching sentence","የእኔ expresses possession."],["እኔ አማርኛ እማራለሁ","I learn Amharic","Teaching sentence","The object comes before the finite verb."]]};

const sentenceGroups={
 koineGreek:['greek',0],greekI:['greek',0],greekII:['greek',12],
 ancientHebrew:['hebrew',0],hebrewI:['hebrew',0],hebrewII:['hebrew',16],
 paleoHebrew:['hebrew',0],aramaic:['aramaic',0],amharic:['amharic',0]
};
function sentenceForm(text,id){
 return id==='paleoHebrew'?paleoForm(text.normalize('NFD').replace(/[\u0591-\u05bd\u05bf-\u05c7]/g,'')):text;
}
function sentenceOrder(tiles){
 const shuffled=shuffle(tiles);
 if(shuffled.length>1&&shuffled.every((t,i)=>t.id===tiles[i].id))return [...shuffled.slice(1),shuffled[0]];
 return shuffled;
}
export function buildSentenceSteps(unit,languageId){
 const group=sentenceGroups[languageId];
 if(!group)return [];
 const [key,offset]=group;
 const bank=SENTENCE_BANK[key];
 const index=Math.max(0,(Number(unit.id)||1)-1)*2+offset;
 const rtl=key==='hebrew'||key==='aramaic';
 return bank.slice(index,index+2).flatMap(([source,gloss,reference,note],i)=>{
   const form=sentenceForm(source,languageId), words=form.split(/\s+/);
   const label=languageId==='paleoHebrew'?'Consonantal script reconstruction · not an ancient manuscript':reference;
   const explanation=(languageId==='paleoHebrew'?reference+' · ':'')+note;
   const distractorPool=unique(bank.flatMap(row=>sentenceForm(row[0],languageId).split(/\s+/))).filter(w=>!words.some(x=>norm(x)===norm(w)));
   const extra=words.length>=3?shuffle(distractorPool).slice(0,Math.min(2,words.length-2)):[]; 
   const tiles=[...words,...extra].map((word,id)=>({word,id}));
   return [
    {type:'intro',heading:words.length===2?'Learn the phrase':'Learn the sentence pattern',display:form,body:gloss+'\n'+label+'\n'+explanation},
    {type:'sentence',prompt:'Rebuild the exact taught wording',display:gloss,answer:form,tiles:sentenceOrder(tiles),wordCount:words.length,rtl,reference:label,explanation}
   ];
 });
}
export function sentenceMatches(tiles,selected,answer){
 const words=selected.map(id=>tiles.find(tile=>tile.id===id)?.word);
 return new Set(selected).size===selected.length&&words.every(Boolean)&&norm(words.join(' '))===norm(answer);
}

function select(prompt,display,answer,alternatives,explanation){
 const seen=new Set([norm(answer)]);const wrong=shuffle(unique(alternatives).filter(x=>{const k=norm(x);if(seen.has(k))return false;seen.add(k);return true;})).slice(0,3);
 if(!wrong.length)return null;
 return {type:'select',prompt,display,answer:clean(answer),options:shuffle([clean(answer),...wrong]),explanation};
}
function match(items){
 if(items.length<2)return null;
 const left=items.map(x=>x.term), right=items.map(x=>x.definition);
 if(unique(left).length!==left.length||unique(right).length!==right.length)return null;
 return {type:'match',prompt:'Match each item to its meaning or name',left,right:shuffle(right),answer:right};
}

const GRAMMAR_BANK = {"g":["Articles|Greek articles agree with nouns in gender, number and case.|ὁ λόγος — the word|Identify the article in ὁ λόγος.|ὁ|λόγος|ἐν|θεός|ὁ is the masculine nominative singular article.|Choose the neuter nominative singular article.|τό|ὁ|ἡ|τοῦ|τό is neuter nominative or accusative singular.","Breathings|Polytonic spelling distinguishes rough and smooth breathing. Pronunciation conventions vary.|ὁ · ἀρχή|Which has rough breathing?|ὁ|ἀρχή|ἐν|ἀγάπη|ὁ has rough breathing.|Which has smooth breathing?|ἀρχή|ὁ|ἡ|ὑπέρ|ἀρχή has smooth breathing.","Cases|Nominative often marks subjects; accusative often marks direct objects. Genitive and dative have several uses.|ὁ λόγος · τὸν λόγον|Choose the masculine accusative singular phrase.|τὸν λόγον|ὁ λόγος|τοῦ λόγου|τῷ λόγῳ|Both words are accusative singular.|Parse τοῦ λόγου.|Genitive singular|Nominative singular|Dative plural|Accusative singular|Both words are genitive singular.","Present verbs|Present active indicative endings express person and number.|γράφω · γράφεις · γράφει|Complete ἐγὼ ___ (I write).|γράφω|γράφεις|γράφει|γράφομεν|The -ω ending marks first singular here.|Complete ὁ μαθητὴς ___ (the disciple writes).|γράφει|γράφω|γράφεις|γράφετε|γράφει is third singular.","Participles and infinitives|Participles inflect for case, number and gender; infinitives do not inflect for person.|γράφων · γράφειν|Identify the present active infinitive.|γράφειν|γράφει|γράφων|γράφω|The -ειν ending marks this infinitive.|Identify the masculine nominative singular present active participle.|γράφων|γράφειν|γράφεις|γράφομεν|γράφων is the participle.","Syntax|Greek word order is flexible. ἐν normally governs the dative.|ἐν τῷ κόσμῳ — in the world|Choose the correct case after ἐν.|ἐν τῷ κόσμῳ|ἐν τὸν κόσμον|ἐν τοῦ κόσμου|ἐν ὁ κόσμος|The dative follows ἐν.|In ὁ μαθητὴς γράφει τὸν λόγον, identify the direct object.|τὸν λόγον|ὁ μαθητής|γράφει|ὁ|The accusative phrase is the object.","Agreement|Adjectives and articles agree with their nouns in case, number and gender.|ὁ ἀγαθὸς ἄνθρωπος|Choose a masculine nominative singular adjective.|ἀγαθός|ἀγαθή|ἀγαθόν|ἀγαθοί|ἀγαθός agrees with ἄνθρωπος.|Parse οἱ μαθηταί.|Masculine nominative plural|Masculine accusative singular|Feminine nominative plural|Neuter genitive singular|Both forms are masculine nominative plural.","Predicate nouns|A predicate nominative describes or identifies the subject with a linking verb.|ὁ θεὸς ἀγάπη ἐστίν — 1 John 4:8|Identify the subject in the example.|ὁ θεός|ἀγάπη|ἐστίν|θεὸς ἀγάπη|The articular noun is the subject.|Identify the function of ἀγάπη here.|Predicate nominative|Direct object|Dative indirect object|Genitive modifier|It describes the subject."],"ga":["Aorist and future|Aorist indicative commonly presents an event as a whole; future indicative commonly refers to future events.|ἔγραψα · γράψω|Choose first singular aorist active indicative.|ἔγραψα|γράφω|γράψω|γέγραφα|ἔγραψα has augment and aorist ending.|Choose first singular future active indicative.|γράψω|ἔγραψα|γράφω|ἔγραφον|γράψω is future.","Perfect forms|The perfect often presents a state resulting from a prior event; pluperfect typically places it in the past.|γέγραφα · ἐγεγράφειν|Identify perfect active indicative first singular.|γέγραφα|ἔγραψα|γράφω|γράψω|γέγραφα has perfect reduplication.|Identify pluperfect active indicative first singular.|ἐγεγράφειν|γέγραφα|γράφειν|ἔγραψα|ἐγεγράφειν is pluperfect.","Participles in context|An article with a participle can refer to a person or group.|ὁ πιστεύων — the one who believes|Parse πιστεύων.|Present active participle|Aorist active infinitive|Perfect passive indicative|Future active indicative|It is masculine nominative singular.|What makes ὁ πιστεύων substantival?|Article with participle|Augment|Accusative ending|Future marker|It refers to a believing person.","Infinitive and subjunctive|ἵνα can introduce a purpose clause with a subjunctive; an infinitive is nonfinite.|θέλω γράφειν · ἵνα γράφῃ|Complete ἵνα ___ (so that he may write).|γράφῃ|γράφειν|γράφει|γράφων|γράφῃ is third singular present subjunctive.|Complete θέλω ___ (I want to write).|γράφειν|γράφει|γράφῃ|γράφων|The infinitive complements θέλω.","Pronouns and case|Pronouns change case according to syntax and governing words.|αὐτός · αὐτόν · αὐτοῦ · αὐτῷ|Choose masculine singular after ἐν.|αὐτῷ|αὐτόν|αὐτοῦ|αὐτός|ἐν takes the dative.|Choose masculine singular accusative.|αὐτόν|αὐτός|αὐτοῦ|αὐτῷ|αὐτόν is accusative.","Reading in context|Interpret verbal aspect and grammatical roles in context.|ἐν αὐτῷ ζωὴ ἦν — John 1:4|Parse ἦν.|Imperfect indicative|Future indicative|Aorist subjunctive|Present infinitive|ἦν is imperfect of εἰμί.|Identify the subject.|ζωή|ἐν αὐτῷ|ἦν|αὐτῷ|ζωή is nominative singular."],"h":["Grammatical prefixes|Hebrew reads right to left. The definite article and conjunction often attach to nouns.|מֶלֶךְ · הַמֶּלֶךְ|Choose the definite phrase ‘the king’.|הַמֶּלֶךְ|מֶלֶךְ|מְלָכִים|בֵּית|The prefixed ה marks definiteness.|Which consonant commonly prefixes the conjunction ‘and’?|ו|ד|ת|מ|Waw is the conjunction.","Vowels and forms|The same consonants can represent different grammatical forms depending on pointing and context.|כָּתַב · כֹּתֵב|Choose Qal qatal third masculine singular ‘he wrote’.|כָּתַב|כֹּתֵב|כָּתְבָה|כָּתַבְתִּי|The vowels and ending identify the form.|Choose masculine singular active participle ‘writing’.|כֹּתֵב|כָּתַב|כָּתְבָה|כָּתַבְנוּ|The participle has the qōṭēl pattern.","Construct and agreement|Construct chains link nouns. Adjectives agree in gender and number.|בֵּית הַמֶּלֶךְ — the king's house|Choose ‘the king's house’.|בֵּית הַמֶּלֶךְ|הַבַּיִת|מֶלֶךְ הַבַּיִת|בַּיִת|בֵּית is the construct of בַּיִת.|Choose an adjective agreeing with אִשָּׁה (woman).|טוֹבָה|טוֹב|טוֹבִים|טוֹבוֹת|The adjective is feminine singular.","Qal conjugation|Qal is the basic stem. Qatal suffixes express subject person and number; time depends on context.|כָּתַב · כָּתַבְתִּי|Choose ‘I wrote’.|כָּתַבְתִּי|כָּתַב|כָּתְבָה|כָּתַבְנוּ|־תִּי is first singular.|Choose ‘we wrote’.|כָּתַבְנוּ|כָּתַבְתִּי|כָּתְבָה|כָּתַב|־נוּ is first plural.","Stems and weak roots|Derived stems can change meaning; weak roots may lose or change consonants in inflection.|קָדַשׁ · קִדֵּשׁ|Choose Piel qatal ‘he sanctified’.|קִדֵּשׁ|קָדַשׁ|כָּתַב|קֹדֶשׁ|Piel has a characteristic vowel pattern and middle consonant doubling.|Identify a middle-weak root.|קום|כתב|שמר|מלך|קום has waw as the middle radical.","Direct objects|אֵת often marks a definite direct object. Word order varies with clause type.|בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם|Identify the marked direct object.|הַשָּׁמַיִם|אֱלֹהִים|בָּרָא|אֵת|The heavens are the object.|What is אֵת doing here?|Marking a definite direct object|Marking the subject|Making the verb plural|Marking future time|It is an object marker.","Poetry and suffixes|Poetry may omit repeated elements. A noun suffix may express possession.|יְהוָה רֹעִי — Psalm 23:1|What does the suffix ־ִי in רֹעִי mean?|My|Your (masculine singular)|His|Our|The suffix is first singular.|Identify the negative particle in לֹא אֶחְסָר.|לֹא|אֶחְסָר|רֹעִי|יְהוָה|לֹא negates the verb.","Narrative and commands|Wayyiqtol often advances narrative; a jussive can express a third-person wish or command.|וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר|Which verb introduces the speech?|וַיֹּאמֶר|אֱלֹהִים|יְהִי|אוֹר|The narrative verb introduces speech.|Identify the jussive.|יְהִי|וַיֹּאמֶר|אוֹר|אֱלֹהִים|יְהִי expresses ‘let there be’."],"ha":["Weak verbs|Weak radicals can disappear or change in inflection.|קום · כתב|Choose a middle-weak root.|קום|כתב|שמר|מלך|The middle radical is waw.|Which is the root of וַיָּקָם (and he arose)?|קום|קרא|אמר|כתב|The middle-weak root is קום.","Stem contrasts|Derived stems can change a root's meaning. Piel of למד means teach, Qal means learn.|לָמַד · לִמֵּד|Choose Piel qatal ‘he taught’.|לִמֵּד|לָמַד|לֹמֵד|לָמַדְתִּי|The Piel form means teach.|Choose Qal qatal ‘he learned’.|לָמַד|לִמֵּד|לָמַדְתִּי|לֹמֵד|The Qal form means learn.","Pronominal suffixes|Suffixes express possession on nouns.|סוּסִי · סוּסוֹ|Choose ‘my horse’.|סוּסִי|סוּסוֹ|סוּסְךָ|סוּס|־ִי is first singular.|Choose ‘his horse’.|סוּסוֹ|סוּסִי|סוּסְךָ|סוּס|־וֹ is third masculine singular.","Nonfinite forms|Participles can act like adjectives or nouns; infinitive constructs can take prefixed prepositions.|כֹּתֵב · לִכְתֹּב|Choose Qal masculine singular active participle.|כֹּתֵב|לִכְתֹּב|כָּתַב|כָּתַבְתִּי|כֹּתֵב is the participle.|Choose ‘to write’ with ל plus infinitive construct.|לִכְתֹּב|כֹּתֵב|כָּתַב|כָּתְבָה|ל introduces the infinitive construct.","Clause structure|Constituent order can signal differences in narrative and background clauses.|וַיֹּאמֶר אֱלֹהִים · וְהָאָרֶץ הָיְתָה|Which begins with a wayyiqtol verb?|וַיֹּאמֶר אֱלֹהִים|וְהָאָרֶץ הָיְתָה|בֵּית הַמֶּלֶךְ|יְהוָה רֹעִי|The narrative verb opens the clause.|Which has an explicit subject before the finite verb?|וְהָאָרֶץ הָיְתָה|וַיֹּאמֶר אֱלֹהִים|וַיַּרְא אֱלֹהִים|וַיְהִי אוֹר|הָאָרֶץ precedes הָיְתָה.","Poetic reading|Negation and suffixes help identify grammatical relationships.|יְהוָה רֹעִי לֹא אֶחְסָר — Psalm 23:1|Identify first-person possessive form.|רֹעִי|יְהוָה|לֹא|אֶחְסָר|The suffix means my.|Identify the negator.|לֹא|רֹעִי|יְהוָה|אֶחְסָר|לֹא negates אֶחְסָר."],"a":["Script and particles|Biblical Aramaic uses a right-to-left consonantal script. Waw often attaches as a conjunction.|ו · דִּי · מַלְכָּא|Which consonant is the conjunction ‘and’?|ו|ד|ב|ל|Waw is the usual conjunction.|Which is a noun meaning king?|מַלְכָּא|ו|דִּי|לָא|מַלְכָּא is a determined singular noun.","Noun states|The determined state often ends in א for masculine singular nouns; masculine absolute plural often ends in ין.|מַלְכָּא · מַלְכִין|Choose the determined singular ‘king’.|מַלְכָּא|מַלְכִין|מַלְכֵי|רָזִין|Final א characterizes this form.|Choose the absolute plural ‘kings’.|מַלְכִין|מַלְכָּא|מַלְכֵי|רָזִין|־ין marks masculine absolute plural here.","Independent pronouns|Independent pronouns indicate person and number.|אֲנָה · אַנְתְּ · הוּא|Choose ‘I’.|אֲנָה|אַנְתְּ|הוּא|אִנּוּן|אֲנָה is first singular.|Choose ‘he’.|הוּא|אֲנָה|אַנְתְּ|אִנּוּן|הוּא is third masculine singular.","Peal and participles|Peal is the basic verbal stem. A participle can serve as a predicate.|גָּלֵא רָזִין — revealing mysteries|Identify the active participle.|גָּלֵא|רָזִין|מַלְכָּא|דִּי|גָּלֵא is a Peal participle.|Identify the plural object.|רָזִין|גָּלֵא|דִּי|לָא|רָזִין means mysteries.","Particles|דִּי can link nouns or introduce a relative clause, depending on context.|שְׁמֵהּ דִּי אֱלָהָא|Which word links name and God?|דִּי|שְׁמֵהּ|אֱלָהָא|לָא|דִּי links the nouns.|Identify the negative particle.|לָא|דִּי|מִן|עַד|לָא is a common negator.","Existential clauses|אִיתַי can introduce an existential clause. A preposition may attach to its noun.|אִיתַי אֱלָהּ בִּשְׁמַיָּא — Daniel 2:28 excerpt|Which word expresses existence?|אִיתַי|אֱלָהּ|בִּשְׁמַיָּא|דִּי|אִיתַי means ‘there is’.|Which prefix means ‘in’ here?|ב|ד|ל|ו|The prefixed beth introduces location."],"m":["Word classes|Fidel is an abugida. Words may function as nouns, copulas or other classes.|መጽሐፍ · ነው|Which is a noun?|መጽሐፍ|ነው|ነኝ|ናት|መጽሐፍ means book.|Which is the third masculine singular copula?|ነው|ነኝ|ናት|መጽሐፍ|ነው agrees with a masculine singular subject.","Copulas|The copula changes according to subject person and gender.|እኔ ተማሪ ነኝ|Complete እኔ ተማሪ ___.|ነኝ|ነው|ናት|ነን|ነኝ agrees with first singular.|Complete እኛ ተማሪዎች ___ (we are students).|ነን|ነኝ|ነው|ናት|ነን is first plural.","Gender and number|Plural nouns can take suffixes such as -očč. Third singular copulas distinguish gender.|ተማሪ · ተማሪዎች|Choose ‘students’.|ተማሪዎች|ተማሪ|ነው|እሷ|The suffix marks plural.|Complete እሷ ተማሪ ___.|ናት|ነው|ነኝ|ነን|ናት is feminine singular.","Verb agreement|Finite verbs agree with the subject.|እሱ ያነባል · እሷ ታነባለች|Choose ‘she reads’.|ታነባለች|ያነባል|እጠጣለሁ|ነው|This form marks third feminine singular.|Choose ‘he reads’.|ያነባል|ታነባለች|እጠጣለሁ|ነኝ|This form marks third masculine singular.","Sentence order|Amharic's unmarked order is subject–object–verb; other orders occur in context.|እኔ ውሃ እጠጣለሁ|Identify the object.|ውሃ|እኔ|እጠጣለሁ|ነው|Water is the thing drunk.|Identify the verb.|እጠጣለሁ|እኔ|ውሃ|መጽሐፍ|The verb means I drink.","Possession|Possessors may be marked with የ. Demonstratives point to a referent.|ይህ የእኔ መጽሐፍ ነው|Identify the possessor ‘my’.|የእኔ|ይህ|መጽሐፍ|ነው|የእኔ expresses first singular possession.|Identify ‘this’.|ይህ|የእኔ|መጽሐፍ|ነው|ይህ is a demonstrative."],"p":["Consonantal spelling|Paleo-Hebrew is a script tradition, not separate grammar. Unpointed spelling does not uniquely determine vowels.|מלך — mlk|What does the spelling alone show?|Consonants, not a unique vocalized form|A unique tense|A unique pronunciation|A unique syntactic role|Context is necessary.|Identify the spelling of the root k-t-b.|כתב|מלך|בית|שמר|These letters are kaph, taw, beth.","Prefixes|Grammatical prefixes attach to nouns.|המלך · מלך|Which form has the definite article prefix?|המלך|מלך|בית|כתב|Initial he is the article here.|Which letter can represent ‘and’ as a prefix?|ו|מ|כ|ת|Waw is the conjunction.","Inscription grammar|A preposition can attach to a noun. The seal formula lmlk denotes belonging to the king.|למלך|Identify the prefixed preposition.|ל|מ|כ|ת|Lamed is the prefixed preposition.|Identify the remaining noun spelling.|מלך|למ|לך|למלך|The noun spells king.","Construct chains|Two nouns can form a construct relationship; context identifies their roles.|בית מלך — house of a king|Identify the possessor.|מלך|בית|כתב|שמר|The second noun is the possessor.|Identify the head noun.|בית|מלך|כתב|שמר|The first noun means house.","Roots and prefixes|A consonantal prefix can distinguish some verbal forms, but pointing and context are needed for others.|כתב · יכתב|Which form has an initial yod prefix?|יכתב|כתב|שמר|מלך|The prefix is visible without vowels.|Identify the root of יכתב.|כתב|יכת|כת|תב|The root is k-t-b.","Reading clauses|Consonantal text displays particles and word order; vocalization comes from context or reading tradition.|ויאמר אלהים יהי אור|Identify the word introducing speech.|ויאמר|אלהים|יהי|אור|This narrative form introduces speech.|Identify the noun meaning light.|אור|אלהים|ויאמר|יהי|The last noun means light."]};
const GRAMMAR_MAP = {"koineGreek":["g",[0,1,2,3,4,5,6,7]],"greekI":["g",[0,2,3,5,6,7]],"greekII":["ga",[0,1,2,3,4,5]],"ancientHebrew":["h",[0,1,2,3,4,5,6,7]],"hebrewI":["h",[0,1,2,3,5,7]],"hebrewII":["ha",[0,1,2,3,4,5]],"aramaic":["a",[0,1,2,3,4,5]],"amharic":["m",[0,1,2,3,4,5]],"paleoHebrew":["p",[0,1,2,3,4,5]]};

export function buildGrammarSteps(unit,languageId){
 const mapping=GRAMMAR_MAP[languageId];if(!mapping)return [];
 const [bank,indexes]=mapping,row=GRAMMAR_BANK[bank][indexes[(Number(unit.id)||1)-1]];
 if(!row)return [];
 const [topic,rule,example,...questions]=row.split('|');
 const render=value=>languageId==='paleoHebrew'?sentenceForm(value,languageId):value;
 const out=[{type:'study',heading:'Grammar lab · '+topic,body:render(rule)+'\n\nWorked example: '+render(example),grammar:true}];
 for(let i=0;i<questions.length;i+=6){
   const [prompt,answer,w1,w2,w3,why]=questions.slice(i,i+6);
   // Context-dependent parsing questions must remain self-contained during spaced review.
   const needsContext=/\b(identify|parse|which|what)\b/i.test(prompt)&&(/\b(here|in the example)\b/i.test(prompt)||(!native.test(prompt)&&/^(Identify|Which word|Which prefix|What makes|What does the spelling|What is the function)/i.test(prompt)));
   const item=select(render(prompt),needsContext?render(example):'',render(answer),[w1,w2,w3].map(render),render(why));
   if(item)out.push({...item,grammar:true,topic});
 }
 return out;
}


const MORPH_BANK = {"g":[["λόγος",["λόγ","ος"],["Noun stem (with accent)","Nominative singular ending"],"Second declension."],["γράφεις",["γράφ","εις"],["Present stem","Second singular ending"],"Present active indicative."],["ἐπιστεύσαμεν",["ἐ","πιστεύ","σα","μεν"],["Augment","Verb stem","Aorist formative","First plural ending"],"Aorist active indicative; introductory segmentation."],["γράφειν",["γράφ","ειν"],["Present stem","Infinitive ending"],"Present active infinitive."],["γράφομεν",["γράφ","ομεν"],["Present stem","First plural ending"],"Present active indicative."]],"h":[["הַמֶּלֶךְ",["הַ","מֶּלֶךְ"],["Definite article","Noun"],"The article triggers doubling of the following consonant here."],["כָּתַבְתִּי",["כָּתַבְ","תִּי"],["Qal verbal base","First singular suffix"],"Qal qatal, I wrote."],["סוּסִי",["סוּסִ","י"],["Noun base with suffix vowel","Possessive yod"],"First singular possession; the suffix is -î."],["לִכְתֹּב",["לִ","כְתֹּב"],["Prefixed preposition","Infinitive construct"],"To write."],["מְלָכִים",["מְלָכִ","ים"],["Noun base with suffix vowel","Plural ending letters"],"The masculine plural ending is -îm."]],"a":[["שְׁמֵהּ",["שְׁמֵ","הּ"],["Noun base with suffix vowel","Third masculine singular suffix letter"],"His name; the suffix is expressed through the vowel and final he."],["מַלְכִין",["מַלְכִ","ין"],["Noun base with suffix vowel","Plural ending letters"],"The absolute masculine plural ending is -în."],["בִּשְׁמַיָּא",["בִּ","שְׁמַיָּא"],["Preposition (in)","Determined noun"],"In heaven."]],"m":[["ተማሪዎች",["ተማሪ","ዎች"],["Noun (student)","Plural suffix"],"Students."],["የእኔ",["የ","እኔ"],["Possessive marker","Independent pronoun"],"My / of me."],["እኔ ነኝ",["እኔ","ነኝ"],["First singular pronoun","First singular copula"],"I am. This is phrase analysis rather than word segmentation."]],"p":[["המלך",["ה","מלך"],["Definite article","Noun"],"Consonantal reconstruction."],["למלך",["ל","מלך"],["Preposition","Noun"],"LMLK seal formula."],["יכתב",["י","כתב"],["Verbal prefix","Root consonants"],"Vocalization and exact interpretation require context."]]};

function skillFamily(id){return /greek/i.test(id)?'g':id==='paleoHebrew'?'p':/hebrew/i.test(id)?'h':id==='aramaic'?'a':id==='amharic'?'m':null;}
export function buildMorphSteps(unit,id){
 const family=skillFamily(id), bank=MORPH_BANK[family]||[];
 if(!bank.length)return [];
 const index=Math.max(0,(Number(unit.id)||1)-1);
 const row=bank[index%bank.length];
 const [word,segments,labels,why]=row;
 const render=v=>id==='paleoHebrew'?sentenceForm(v,id):v;
 const pieces=segments.map(render);
 return [{type:'study',heading:'Word anatomy · '+render(word),body:pieces.map((p,i)=>p+' — '+labels[i]).join('\n')+'\n'+why,skill:'morphology'},
 {type:'match',prompt:'Label each grammatical part',left:pieces,right:shuffle(labels),answer:labels,display:render(word),skill:'morphology',explanation:why}];
}


const TABLE_BANK = {"g":[["λόγος · masculine singular",["Nominative","Genitive","Dative","Accusative","Vocative"],["λόγος","λόγου","λόγῳ","λόγον","λόγε"],"Second declension."],["γράφω · present active indicative",["I","You (singular)","He/she","We","You (plural)","They"],["γράφω","γράφεις","γράφει","γράφομεν","γράφετε","γράφουσιν"],"Present active endings; movable nu is included."],["γράφω · aorist active indicative",["I","You (singular)","He/she","We","You (plural)","They"],["ἔγραψα","ἔγραψας","ἔγραψεν","ἐγράψαμεν","ἐγράψατε","ἔγραψαν"],"First aorist; movable nu included."]],"h":[["כתב · Qal qatal",["I wrote","You (m.sg.) wrote","He wrote","She wrote","We wrote"],["כָּתַבְתִּי","כָּתַבְתָּ","כָּתַב","כָּתְבָה","כָּתַבְנוּ"],"Subject suffixes distinguish person."],["סוּס · possession",["My horse","His horse","Your (m.sg.) horse"],["סוּסִי","סוּסוֹ","סוּסְךָ"],"Possessive suffixes."],["טוֹב · adjective agreement",["Masculine singular","Feminine singular","Masculine plural","Feminine plural"],["טוֹב","טוֹבָה","טוֹבִים","טוֹבוֹת"],"Gender and number."]],"a":[["Biblical Aramaic independent pronouns",["I","You (m.sg.)","He","They (m.)"],["אֲנָה","אַנְתְּ","הוּא","אִנּוּן"],"Independent pronouns."],["King · noun states",["Absolute plural","Determined singular","Construct plural"],["מַלְכִין","מַלְכָּא","מַלְכֵי"],"Noun states distinguish forms."]],"m":[["Amharic affirmative copula",["I am","He is","She is","We are"],["ነኝ","ነው","ናት","ነን"],"Subject agreement."],["Reading · habitual verb",["He reads","She reads","I read"],["ያነባል","ታነባለች","አነባለሁ"],"Subject agreement."],["Independent pronouns",["I","He","She","We"],["እኔ","እሱ","እሷ","እኛ"],"Independent pronouns."]],"p":[["Consonantal suffixes of כתב",["I wrote","He wrote","She wrote","We wrote"],["כתבתי","כתב","כתבה","כתבנו"],"Reconstructed consonantal forms; vocalization not shown."],["Attached prefixes",["King","The king","To the king"],["מלך","המלך","למלך"],"Consonantal forms; exact vocalization is context-dependent."]]};

export function buildTableSteps(unit,id){
 const bank=TABLE_BANK[skillFamily(id)]||[];if(!bank.length)return [];
 const index=(Math.max(0,(Number(unit.id)||1)-1)+(id==='greekII'?2:0))%bank.length;
 const [title,rows,forms,note]=bank[index];
 const render=v=>id==='paleoHebrew'?sentenceForm(v,id):v;
 const answer=forms.map(render);
 return [{type:'study',heading:'Form table · '+title,body:rows.map((label,i)=>label+' — '+answer[i]).join('\n')+'\n'+note,skill:'forms'},
 {type:'table',prompt:'Complete the form table',display:render(title),left:rows,answer,options:shuffle(unique(answer)),skill:'forms',explanation:note}];
}
export function tableMatches(answer,pairs){return answer.every((v,i)=>pairs[i]===v);}


const READING_BANK = {"g":[["ἐν ἀρχῇ ἦν ὁ λόγος","In the beginning was the Word","John 1:1 (excerpt)","The prepositional phrase gives the setting."],["ὁ λόγος ἦν πρὸς τὸν θεόν","The Word was with God","John 1:1 (excerpt)","πρός takes the accusative."],["πάντα δι’ αὐτοῦ ἐγένετο","All things came into being through him","John 1:3 (excerpt)","διά with genitive expresses agency."],["ἐν αὐτῷ ζωὴ ἦν","In him was life","John 1:4 (excerpt)","ζωή is nominative."],["καὶ τὸ φῶς ἐν τῇ σκοτίᾳ φαίνει","And the light shines in the darkness","John 1:5 (excerpt)","The subject is τὸ φῶς."],["ἐν τῷ κόσμῳ ἦν καὶ ὁ κόσμος δι’ αὐτοῦ ἐγένετο","He was in the world, and the world came into being through him","John 1:10 (excerpt)","Two coordinated clauses."]],"h":[["יְהִי אוֹר","Let there be light","Genesis 1:3 (excerpt)","Jussive."],["וַיְהִי אוֹר","And there was light","Genesis 1:3 (excerpt)","Narrative verb."],["וַיַּרְא אֱלֹהִים","And God saw","Genesis 1:4 (excerpt)","The subject follows the verb."],["וַיִּקְרָא אֱלֹהִים לָאוֹר יוֹם","And God called the light Day","Genesis 1:5 (excerpt)","Naming construction."],["וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר וַיְהִי אוֹר","And God said, Let there be light, and there was light","Genesis 1:3","Speech followed by narrative."],["וַיְהִי עֶרֶב וַיְהִי בֹקֶר יוֹם אֶחָד","And there was evening and there was morning, one day","Genesis 1:5 (excerpt)","Parallel clauses."]],"a":[["מַלְכָּא לְעָלְמִין חֱיִי","O king, live forever","Daniel 2:4 (excerpt)","Imperative."],["עָנֵה דָנִיֵּאל וְאָמַר","Daniel answered and said","Daniel 2:20 (excerpt)","Speech introduction."],["שְׁמֵהּ דִּי אֱלָהָא","The name of God","Daniel 2:20 (excerpt)","Genitive linker."],["מִן עָלְמָא וְעַד עָלְמָא","From age to age","Daniel 2:20 (excerpt)","Time expressions."],["לֶהֱוֵא שְׁמֵהּ דִּי אֱלָהָא מְבָרַךְ","May the name of God be blessed","Daniel 2:20 (excerpt)","Wish construction."],["מִן עָלְמָא וְעַד עָלְמָא דִּי חָכְמְתָא וּגְבוּרְתָא דִּי לֵהּ הִיא","From age to age, for wisdom and might belong to him","Daniel 2:20 (excerpt)","Read the connected clauses."]],"m":[["እኔ ተማሪ ነኝ","I am a student","Modern Amharic teaching sentence","First-person copula."],["እሷ ተማሪ ናት","She is a student","Modern Amharic teaching sentence","Feminine copula."],["እኔ ውሃ እጠጣለሁ","I drink water","Modern Amharic teaching sentence","Object before verb."],["እሱ መጽሐፍ ያነባል","He reads a book","Modern Amharic teaching sentence","Subject agreement."],["እኔ ዳቦ እበላለሁ። እኔ ውሃ እጠጣለሁ።","I eat bread. I drink water.","Modern Amharic teaching passage","Two first-person clauses."],["እሱ አስተማሪ ነው። እሷ ተማሪ ናት።","He is a teacher. She is a student.","Modern Amharic teaching passage","Compare copulas."]]};

export function buildReadingSteps(unit,id){
 const family=skillFamily(id),bank=READING_BANK[family==='p'?'h':family];if(!bank)return [];
 const index=Math.min(bank.length-1,Math.max(0,(Number(unit.id)||1)-1)+(id==='greekII'||id==='hebrewII'?2:0));
 const [source,gloss,ref,note]=bank[index];
 const form=id==='paleoHebrew'?sentenceForm(source,id):source;
 const label=id==='paleoHebrew'?ref+' · reconstructed consonantal spelling':ref;
 const question=select('Read the passage and choose its meaning',form,gloss,bank.filter((_,i)=>i!==index).map(x=>x[1]),label+' · '+note);
 return [{type:'study',heading:'Reading workshop · '+label,body:'Read the original text slowly, identify familiar forms, and infer its meaning. The next exercise asks you to select the teaching translation.',skill:'reading'}, {...question,skill:'reading',reference:label}];
}

function chunks(a,n){const out=[];for(let i=0;i<a.length;i+=n)out.push(a.slice(i,i+n));return out;}
export function buildSteps(unit,languageId){
 const steps=[],push=x=>{if(x)steps.push(x);};
 // Preserve the authored teaching instead of replacing it with term flashcards.
 for(const sec of unit.content||[]){
   if(!clean(sec.text))continue;
   const paragraphs=String(sec.text).split(/\n\s*\n/).filter(Boolean);
   for(const part of paragraphs)push({type:'study',heading:sec.heading||'Lesson notes',body:part});
 }
 const letters=letterItems(unit,languageId);
 for(const group of chunks(letters,4)){
   group.forEach(l=>push({type:'intro',heading:l.name,display:l.char,body:[l.lowercase&&'Lowercase: '+l.lowercase,l.finalForm&&'Final form: '+l.finalForm,l.transliteration&&'Transliteration: '+l.transliteration,l.sound&&'Approximate sound: '+l.sound].filter(Boolean).join('\n')}));
   group.forEach(l=>{
     const other=letters.filter(o=>o.char!==l.char);
     push(select('Name this character',l.lowercase||l.char,l.name,other.map(o=>o.name),'Letter: '+l.char+' — '+l.name));
     push(select('Choose the character',l.name,l.char,other.map(o=>o.char),'Letter: '+l.char+' — '+l.name));
     if(l.finalForm){const finals=letters.filter(o=>o.finalForm&&o.char!==l.char).map(o=>o.finalForm);push(select('Choose the final form',l.char,l.finalForm,[...finals,l.char],'Final form: '+l.finalForm));}
   });
   push(match(group.map(l=>({term:l.char,definition:l.name}))));
 }
 const terms=(unit.keyTerms||[]).filter(x=>clean(x.term)&&clean(x.definition));
 const allWords=wordItems(unit,languageId);
 const words=allWords.filter(w=>allWords.filter(x=>norm(x.term)===norm(w.term)).length===1);
 for(const group of chunks(terms,4)){
   group.forEach(t=>push({type:'intro',heading:'Key concept',display:t.term,body:t.definition}));
   group.forEach(t=>push(select('Choose the meaning',t.term,t.definition,terms.filter(x=>x.term!==t.term).map(x=>x.definition),t.term+' — '+t.definition)));
   push(match(group));
 }
 for(const group of chunks(words,4)){
   group.forEach(t=>push({type:'intro',heading:'Read and recognize',display:t.term,body:t.transliteration+'\n'+t.definition}));
   group.forEach(t=>{
     const other=words.filter(x=>x.term!==t.term&&norm(x.definition)!==norm(t.definition));
     // Only ask reverse questions when the gloss uniquely identifies a form.
     push(select('Choose the English gloss',t.term,t.definition,other.map(x=>x.definition),t.term+' — '+t.transliteration+' — '+t.definition));
     if(words.filter(x=>norm(x.definition)===norm(t.definition)).length===1)push(select('Choose the original-language form',t.definition,t.term,other.map(x=>x.term),t.term+' — '+t.transliteration));
     // Recall by typing a specifically taught transliteration, not an open translation.
     if(/^[a-zA-Zāēīōūäəḥṣṭḏḵḇʾʿ’' -]{1,32}$/u.test(t.transliteration))push({type:'type',prompt:'Type the taught transliteration (not a translation)',display:t.term,answer:t.transliteration,explanation:t.definition});
   });
   push(match(group));
 }
 for(const grammarStep of buildGrammarSteps(unit,languageId))push(grammarStep);
 for(const morphStep of buildMorphSteps(unit,languageId))push(morphStep);
 for(const tableStep of buildTableSteps(unit,languageId))push(tableStep);
 for(const sentenceStep of buildSentenceSteps(unit,languageId))push(sentenceStep);
 for(const readingStep of buildReadingSteps(unit,languageId))push(readingStep);
 // Use a separate authored quiz as the formal assessment; these are ungraded guided checks.
 for(const q of unit.quiz||[]){
   if(!Array.isArray(q.options)||!q.options[q.correct])continue;
   push(select('Check your understanding',q.question,q.options[q.correct],q.options.filter((_,i)=>i!==q.correct),q.explanation||q.options[q.correct]));
 }
 return steps.map((s,i)=>({...s,id:i}));
}

export const LANGUAGE_SKILLS={alphabet:'Script recognition',vocabulary:'Vocabulary',grammar:'Grammar',sentence:'Sentence construction',morphology:'Morphological parsing',forms:'Conjugation & declension',reading:'Reading comprehension'};
export function skillFor(step){
 if(step.skill)return step.skill;
 if(step.grammar)return 'grammar';
 if(step.type==='sentence')return 'sentence';
 if(step.type==='type')return 'vocabulary';
 if(/character|final form/i.test(step.prompt||'')||(step.type==='match'&&step.left?.every(x=>Array.from(x).length===1)))return 'alphabet';
 return /check your understanding/i.test(step.prompt||'')?'grammar':'vocabulary';
}
const masteryKey=(uid,id)=>'language-mastery-v1:'+JSON.stringify([uid||'guest',id]);
export function readLanguageMastery(uid,id){try{return JSON.parse(localStorage.getItem(masteryKey(uid,id))||'{}')||{};}catch{return {};}}
export function mergeSkillResult(data,skill,correct){
 const old=data[skill]||{attempts:0,correct:0,recent:[]};
 const recent=[...(Array.isArray(old.recent)?old.recent:[]),correct?1:0].slice(-30);
 return {...data,[skill]:{attempts:(Number(old.attempts)||0)+1,correct:(Number(old.correct)||0)+(correct?1:0),recent,lastPracticed:Date.now()}};
}
function recordSkill(uid,id,skill,correct){try{const next=mergeSkillResult(readLanguageMastery(uid,id),skill,correct);localStorage.setItem(masteryKey(uid,id),JSON.stringify(next));}catch{}}
export function skillAccuracy(record){return record?.recent?.length?Math.round(record.recent.reduce((a,b)=>a+b,0)/record.recent.length*100):null;}

const isExercise = s=>['select','type','match','sentence','table'].includes(s?.type);
const direction = value => /^[\s\u0590-\u05ff\u{10900}-\u{1091f}]+$/u.test(value||'')?'rtl':'auto';
const field = 'w-full rounded-xl p-3 border-2 text-white bg-slate-800 border-slate-600';
const action = 'w-full rounded-xl p-3 font-bold bg-emerald-500 text-slate-950 disabled:opacity-40';
const dayText = t=>new Date(t).toLocaleDateString();
export default function LanguageLessonFlow({unit,languageId,onComplete,onBack,userId,reviewOnly=false,focusSkill=null}){
 const original=useMemo(()=>{const steps=buildSteps(unit,languageId);return focusSkill?steps.filter(x=>isExercise(x)&&skillFor(x)===focusSkill):reviewOnly?steps.filter(isExercise):steps;},[unit,languageId,reviewOnly,focusSkill]);
 const [queue,setQueue]=useState(()=>original),[idx,setIdx]=useState(0),[hearts,setHearts]=useState(MAX_HEARTS),[selection,setSelection]=useState(''),[typed,setTyped]=useState(''),[pairs,setPairs]=useState({}),[left,setLeft]=useState(null),[feedback,setFeedback]=useState(null),[attempts,setAttempts]=useState(0),[firstCorrect,setFirstCorrect]=useState(0),[firstCount,setFirstCount]=useState(0),[cleared,setCleared]=useState(false),[checkpoint,setCheckpoint]=useState(false);
 const [sentenceTiles,setSentenceTiles]=useState([]);
 const attempted=useRef(new Set()),locked=useRef(false),completeOnce=useRef(false);
 const step=queue[idx],done=!step,exerciseCount=original.filter(isExercise).length;
 const accuracy=firstCount?Math.round(firstCorrect/firstCount*100):0;
 const reset=()=>{setSelection('');setTyped('');setSentenceTiles([]);setPairs({});setLeft(null);setFeedback(null);locked.current=false;};
 const restart=()=>{setQueue(original);setIdx(0);setHearts(MAX_HEARTS);setAttempts(0);setFirstCount(0);setFirstCorrect(0);setCleared(false);setCheckpoint(false);attempted.current=new Set();completeOnce.current=false;reset();};
 const advance=()=>{reset();setIdx(i=>i+1);if((idx+1)%12===0&&idx+1<queue.length)setCheckpoint(true);};
 const submit=()=>{
   if(locked.current||!isExercise(step))return;
   const correct=step.type==='sentence'?sentenceMatches(step.tiles,sentenceTiles,step.answer):['match','table'].includes(step.type)?tableMatches(step.answer,pairs):norm(step.type==='type'?typed:selection)===norm(step.answer);
   locked.current=true;setFeedback(correct);setAttempts(n=>n+1);
   if(!attempted.current.has(step.id)){attempted.current.add(step.id);recordSkill(userId,languageId,skillFor(step),correct);setFirstCount(n=>n+1);if(correct)setFirstCorrect(n=>n+1);}
   if(!correct){setHearts(h=>Math.max(0,h-1));setQueue(q=>[...q,{...step,options:step.options?shuffle(step.options):undefined,right:step.right?shuffle(step.right):undefined,tiles:step.tiles?sentenceOrder(step.tiles):undefined,retry:true}]);}
 };
 const recover=()=>{setHearts(MAX_HEARTS);advance();};
 useEffect(()=>{if(done&&exerciseCount>0&&!completeOnce.current){completeOnce.current=true;if(!focusSkill)writeReview(userId,languageId,unit.id,accuracy);setCleared(true);}},[done,exerciseCount,userId,languageId,unit.id,accuracy,focusSkill]);
 const prior=readLanguageReview(userId,languageId,unit.id);
 const ready=step?.type==='sentence'?sentenceTiles.length===step.wordCount:['match','table'].includes(step?.type)?Object.keys(pairs).length===step.left.length:step?.type==='type'?!!typed.trim():!!selection;
 const pickRight=value=>{if(left===null||feedback!==null)return;setPairs(prev=>{const n={...prev};Object.keys(n).forEach(k=>{if(n[k]===value)delete n[k];});n[left]=value;return n;});setLeft(null);};
 const nextLabel=hearts===0?'Recover hearts & continue':'Continue';
 return <div className="min-h-[75vh] bg-slate-900 flex flex-col text-white max-w-3xl mx-auto">
  <header className="sticky top-0 z-10 bg-slate-900 border-b border-slate-700 p-3">
   <div className="flex items-center gap-3"><button onClick={onBack} aria-label="Back to course" className="p-2 text-slate-300"><ArrowLeft size={22}/></button><div className="flex-1"><div className="text-xs text-slate-400 mb-1">{unit.title} · {Math.min(idx,queue.length)}/{queue.length}</div><div role="progressbar" aria-valuenow={queue.length?Math.round(idx/queue.length*100):0} aria-valuemin={0} aria-valuemax={100} className="h-3 rounded-full bg-slate-700 overflow-hidden"><div className="h-full bg-emerald-500 transition-all" style={{width:(queue.length?idx/queue.length*100:0)+'%'}}/></div></div><div className="flex gap-1 items-center text-red-400"><Heart size={21} fill="currentColor"/><b>{hearts}</b></div></div>
  </header>
  <main className="p-4 sm:p-6 flex-1 space-y-4">
  {done?<div className="text-center space-y-4 py-6"><CheckCircle size={52} className="mx-auto text-emerald-400"/><h2 className="text-3xl font-bold">{exerciseCount?'Practice complete!':'Study complete'}</h2><p className="text-slate-300">{exerciseCount?firstCorrect+'/'+firstCount+' first-try correct · '+accuracy+'% accuracy · '+attempts+' attempts':'No graded practice items were available for this unit.'}</p>{cleared&&!focusSkill&&prior?.reviewAt&&<p className="text-emerald-300">Next suggested review: {dayText(prior.reviewAt)}</p>}<button onClick={onComplete} className={action}>{reviewOnly?'Back to course':'Take unit quiz'}</button><button onClick={restart} className={field}><RotateCcw size={16} className="inline mr-2"/>Practice again</button></div>:
  checkpoint?<div className="space-y-4 text-center py-8"><BookOpen size={40} className="mx-auto text-emerald-400"/><h2 className="text-xl font-bold">Practice checkpoint</h2><p className="text-slate-300">{idx} activities complete. Take a short break or keep going.</p><button onClick={()=>setCheckpoint(false)} className={action}>Continue lesson</button></div>:
  <>
   {step.retry&&<p className="text-amber-300 text-sm font-bold">Mistake review · try this again</p>}
   {['study','intro'].includes(step.type)?<div className="space-y-4"><p className="text-emerald-300 text-xs font-bold uppercase tracking-widest">{step.type==='study'?'Learn':'New item'}</p><h2 className="text-xl font-bold">{step.heading}</h2>{step.display&&<p dir={direction(step.display)} className="text-4xl text-center font-serif p-5 bg-slate-800 rounded-xl">{step.display}</p>}<p dir="auto" className="whitespace-pre-wrap break-words text-slate-200 leading-relaxed bg-slate-800 rounded-xl p-4">{step.body}</p><button onClick={advance} className={action}>Continue</button></div>:
   <div className="space-y-4">{step.grammar&&<p className="text-xs uppercase tracking-widest font-bold text-sky-300">Grammar lab · {step.topic}</p>}<h2 dir="auto" className="text-xl font-bold">{step.prompt}</h2>{step.display&&<p dir={direction(step.display)} className="text-2xl font-semibold text-center bg-slate-800 p-4 rounded-xl break-words">{step.display}</p>}
   {step.skill==='reading'&&<p className="text-xs text-sky-300">Reading workshop · {step.reference}</p>}
   {step.type==='select'&&<div className="grid gap-2">{step.options.map(o=><button key={o} dir={direction(o)} disabled={feedback!==null} onClick={()=>setSelection(o)} className={field+' '+(feedback!==null&&o===step.answer?'!border-emerald-400 !bg-emerald-900':feedback===false&&selection===o?'!border-red-400 !bg-red-900':selection===o?'!border-sky-400 !bg-sky-900':'')}>{o}</button>)}</div>}
   {step.type==='sentence'&&<div className="space-y-3">
     <p className="text-xs text-slate-400">{step.reference} · {step.rtl?'Read and build from right to left':'Read and build from left to right'}. Reproduce the taught order, not every possible grammatical translation.</p>
     <div dir={step.rtl?'rtl':'ltr'} aria-label="Your assembled sentence" className="min-h-[84px] flex flex-wrap items-start content-start gap-2 rounded-xl border-2 border-slate-600 bg-slate-800/60 p-3">
       {sentenceTiles.length===0&&<span className="text-sm text-slate-400">Tap words to build the sentence</span>}
       {sentenceTiles.map(id=>{const tile=step.tiles.find(t=>t.id===id);return <button type="button" key={id} disabled={feedback!==null} aria-label={'Remove '+tile.word} onClick={()=>setSentenceTiles(ids=>ids.filter(x=>x!==id))} className="px-3 py-2 min-h-[44px] rounded-lg border border-emerald-500 bg-emerald-900/40 text-xl font-serif">{tile.word}</button>;})}
     </div>
     <div className="flex items-center justify-between text-xs text-slate-400"><span>{sentenceTiles.length}/{step.wordCount} words</span><button type="button" disabled={feedback!==null||!sentenceTiles.length} onClick={()=>setSentenceTiles([])} className="text-sky-300 disabled:opacity-40 px-2 py-2">Clear</button></div>
     <div dir={step.rtl?'rtl':'ltr'} className="flex flex-wrap gap-2 justify-center bg-slate-900 rounded-xl p-2">
       {step.tiles.map(tile=><button type="button" key={tile.id} disabled={feedback!==null||sentenceTiles.includes(tile.id)||sentenceTiles.length>=step.wordCount} onClick={()=>setSentenceTiles(ids=>ids.includes(tile.id)||ids.length>=step.wordCount?ids:[...ids,tile.id])} className="px-4 py-3 min-h-[48px] rounded-xl border-2 border-slate-500 bg-slate-700 text-xl font-serif shadow-sm disabled:opacity-25">{tile.word}</button>)}
     </div>
   </div>}
   {step.type==='type'&&<><input aria-label="Transliteration" autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={feedback!==null} value={typed} onChange={e=>setTyped(e.target.value)} className={field} placeholder="Type the taught form"/><div className="flex flex-wrap gap-2">{Array.from(new Set(Array.from(step.answer).filter(c=>/[^\x00-\x7f]/.test(c)))).map(c=><button key={c} disabled={feedback!==null} onClick={()=>setTyped(t=>t+c)} className="p-2 bg-slate-700 rounded">{c}</button>)}</div></>}
   {step.type==='table'&&<div className="space-y-2">{step.left.map((label,i)=><label key={i} className="grid grid-cols-2 gap-2 items-center text-sm bg-slate-800 p-2 rounded-lg"><span>{label}</span><select aria-label={label} dir={direction(step.answer[i])} disabled={feedback!==null} value={pairs[i]||''} onChange={e=>setPairs(prev=>({...prev,[i]:e.target.value}))} className={field+' '+(feedback!==null?(pairs[i]===step.answer[i]?'!border-emerald-500':'!border-red-500'):'')}><option value="" disabled>Choose form</option>{step.options.map(v=><option key={v} value={v}>{v}</option>)}</select></label>)}</div>}
   {step.skill==='morphology'&&<p className="text-xs text-sky-300">Word anatomy · match the grammatical roles</p>}
   {step.type==='match'&&<div className="grid grid-cols-2 gap-2"><div className="space-y-2">{step.left.map((v,i)=><button key={i} disabled={feedback!==null} onClick={()=>setLeft(i)} dir={direction(v)} className={field+' text-sm '+(left===i?'!border-sky-400':pairs[i]!==undefined?'!border-indigo-400':'')}>{v}{pairs[i]!==undefined&&<span className="block text-xs text-indigo-300 mt-1">{pairs[i]}</span>}</button>)}</div><div className="space-y-2">{step.right.map(v=><button key={v} disabled={feedback!==null||left===null} onClick={()=>pickRight(v)} className={field+' text-sm '+(Object.values(pairs).includes(v)?'opacity-60':'')}>{v}</button>)}</div></div>}
   {feedback===null?<button disabled={!ready} onClick={submit} className={action}>Check</button>:<div role="status" className={'rounded-xl p-4 border space-y-3 '+(feedback?'bg-emerald-950 border-emerald-500':'bg-red-950 border-red-500')}><h3 className="font-bold text-lg">{feedback?'Correct!':'Not quite — review the answer'}</h3>{['match','table'].includes(step.type)?<div className="text-sm space-y-1">{step.left.map((v,i)=><p key={i} dir="auto">{v} — {step.answer[i]}</p>)}{step.explanation&&<p>{step.explanation}</p>}</div>:<><p dir="auto" className="font-semibold">{step.answer}</p>{step.explanation&&<p dir="auto" className="text-sm">{step.explanation}</p>}</>}{!feedback&&<p className="text-xs">This exercise will return before the lesson ends.</p>}{hearts===0&&<p className="text-sm">Restore your hearts for free and keep learning.</p>}<button onClick={hearts===0?recover:advance} className={action}>{nextLabel}</button></div>}
   </div>}
  </>}
  </main>
 </div>;
}
