import {checkCorpusSource} from "../../src/features/sharp/engine/reasoning/scholarlyCorpus";
import {discoverRegistrySource} from "../../src/features/sharp/engine/reasoning/scholarlyLearning";
(async()=>{
 const doi=await checkCorpusSource("rom-vessels");
 let registry;
 try{const r=await discoverRegistrySource("nts");registry={status:"response parsed",candidates:r.candidates.length,limited:r.limited};}
 catch(e){registry={status:"live request unavailable",error:String(e.message).slice(0,160)};}
 console.log("PHASE12W_LIVE "+JSON.stringify({doi,registry}));
})().catch(e=>console.log("PHASE12W_LIVE "+JSON.stringify({status:"unavailable",error:String(e.message).slice(0,180)})));
