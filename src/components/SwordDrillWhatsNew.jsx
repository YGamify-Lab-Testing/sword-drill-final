import React,{useState} from "react";
export const RELEASE_ID="2026-12-22-progressive-practice-mastery";
export const FEATURE_GROUPS=[
 {title:"New · Practice and Main Quizzes",items:[
  ["Practice Mode","Unlimited, untimed drills at your Scripture memorization level, with three free hints and Solve. No points gained or lost. Available even when main quiz attempts run out.","beginner-practice"],
  ["Practice Mastery","Start with three verses and master each of the four quiz types through three independent correct repetitions. Unlock two more verses at a time and review previously mastered verses. Progress is saved on this device.","beginner-practice"],
  ["Scripture memorization level","Follow your game level or choose Beginner, Intermediate, Advanced or Elite. A three-question self-assessment suggests a starting level; change it anytime in Settings or Practice Mode.","settings"],
  ["Main Quizzes","The previous Start Training section is now Main Quizzes. Scored quizzes, daily limits and progression remain unchanged.","home"],
 ]},
 {title:"SHARP research intelligence",items:[
  ["Self-correction and validation lab","Run a paired benchmark, examine false positives, compare scholarly proposals, revise evidence coverage and export correction drafts.","sharp-assistant"],
  ["Interpretative bias and argument review","Check omitted evidence, proof-texting, inconsistent standards, historical application, translation wording and formal fallacies. A flag is not a verdict about a person.","sharp-assistant"],
  ["Scholarly source discovery","Discover publication metadata, inspect attributed research drafts, review alternatives and manage a local, explicitly approved annotation ledger. Discovery is not an automatic knowledge update.","sharp-assistant"],
  ["Original-language and textual research","Explore the bundled Hebrew/Aramaic and Greek morphology corpus, original-language forms, manuscript comparisons and intertextual studies.","sharp-assistant"],
  ["Evidence-first conversations","Follow up on indexed research, compare competing readings, investigate claims and contextual evidence, and open cited Scripture in the reader.","sharp-assistant"],
 ]},
 {title:"Learning and mastery",items:[
  ["Why Christ?","Free diploma elective: 20 units covering biblical mercy, Torah and diaspora, Christ’s mediation, Hebrew and Greek, resurrection, and historical evidence. Open any unit without prerequisites.","why-christ-course"],
  ["Christological Prophecy Mastery","Practice connections between Old Testament passages and New Testament fulfillment, with challenges and exams.","prophecy-mastery"],
  ["Academy learning workspace","Organize research, learning transcripts and study groups in one workspace.","academy-workspace"],
  ["Biblical encyclopedia and mastery","Explore biblical topics and integrate knowledge with structured assessment and mastery activities.","biblical-encyclopedia"],
  ["Research laboratory","Practice the process of evidence-based biblical research.","research-lab"],
 ]},
 {title:"Practice and personal study",items:[
  ["Personal verse bank","Save and organize your own memory verses into named groups.","personal-verse-bank"],
  ["Bible GeoGuessr","Explore the Mediterranean and Near East with a redesigned physical atlas, more detailed coastlines and lakes, and improved map navigation.","bible-geoguesser"],
  ["Personal mastery analytics","Review your learning progress and identify areas for further practice.","analytics"],
 ]},
];
export function WhatsNewTeaser({onOpen}){
 const [seen,setSeen]=useState(()=>{try{return localStorage.getItem("sd-whats-new")===RELEASE_ID;}catch{return false;}});
 if(seen)return null;
 return <section className="rounded-xl border border-teal-700 bg-slate-800/70 p-4 text-white flex gap-3 items-center justify-between"><div className="min-w-0"><h2 className="font-bold text-teal-200">What’s New <span className="ml-1 text-xs text-amber-300">New</span></h2><p className="text-sm text-slate-300">Learn three verses at a time, track every quiz skill and gradually grow your Scripture memory.</p></div><button type="button" className="shrink-0 rounded-lg bg-teal-700 px-3 py-2 min-h-[44px] font-semibold text-sm" onClick={()=>{try{localStorage.setItem("sd-whats-new",RELEASE_ID);}catch{}setSeen(true);onOpen();}}>View updates</button></section>;
}
export default function SwordDrillWhatsNew({onBack,onNavigate,onPracticeTour}){
 React.useEffect(()=>{try{localStorage.setItem("sd-whats-new",RELEASE_ID);}catch{}},[]);
 return <main className="space-y-5 text-white pb-6"><header className="flex items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-amber-300">What’s New</h1><p className="text-sm text-slate-300">December 22, 2026 · Feature highlights</p></div><button type="button" className="bg-slate-700 rounded-lg px-4 py-2 min-h-[44px]" onClick={onBack}>Back</button></header>
 <section className="rounded-2xl border border-teal-700 bg-gradient-to-br from-teal-950 to-slate-900 p-4"><h2 className="text-xl font-bold text-teal-200">Practice Mode · Learn without pressure</h2><p className="mt-2 text-sm text-slate-200">Choose a memorization level or take the optional three-question check. Master an initial set of three verses in all four quiz styles before unlocking two more at a time. Practice whenever you like without affecting scored quizzes, points or daily attempts.</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" className="bg-teal-700 rounded-lg px-4 py-2 min-h-[44px] font-semibold" onClick={()=>onNavigate("beginner-practice")}>Open Practice Mode</button>{onPracticeTour && <button type="button" className="border border-teal-500 rounded-lg px-4 py-2 min-h-[44px] font-semibold" onClick={onPracticeTour}>Interactive tour</button>}</div></section>
 <section className="rounded-2xl border border-teal-700 bg-gradient-to-br from-teal-950 to-slate-900 p-4"><h2 className="text-xl font-bold text-teal-200">SHARP · Study with greater discernment</h2><p className="mt-2 text-sm text-slate-200">Research, compare, check assumptions and revisit evidence. SHARP distinguishes Scripture from interpretation and shows the scope of its conclusions.</p><button type="button" className="mt-3 bg-teal-700 rounded-lg px-4 py-2 min-h-[44px] font-semibold" onClick={()=>onNavigate("sharp-assistant")}>Explore SHARP</button></section>
 {FEATURE_GROUPS.map(g=><section key={g.title} className="space-y-2"><h2 className="font-bold text-lg text-amber-200">{g.title}</h2>{g.items.map(([title,description,route])=><article key={title} className="rounded-xl bg-slate-800 border border-slate-700 p-3"><div className="flex justify-between gap-2 items-start"><div className="min-w-0"><h3 className="font-semibold">{title}</h3><p className="text-sm text-slate-300 mt-1">{description}</p></div><button type="button" aria-label={"Open "+title} className="shrink-0 rounded-lg border border-slate-500 px-3 py-2 min-h-[44px] text-sm" onClick={()=>onNavigate(route)}>Open</button></div></article>)}</section>)}
 <section className="rounded-xl border border-slate-700 p-3 text-sm text-slate-300"><h2 className="text-white font-semibold">Bug fixes &amp; reliability</h2><p className="mt-1">The research engine now preserves explicit full-chapter verse ranges and verifies citation identity. Feature announcements above are separate from reliability fixes.</p></section>
 <p className="text-xs text-slate-400">SHARP is a research aid, not an infallible interpreter. Local packs, existing unlocks and supported editions still apply; scholarly drafts require independent review.</p></main>;
}
