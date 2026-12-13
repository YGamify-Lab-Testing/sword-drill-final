// Server-only Crossway proxy. Never expose the token in browser bundles.
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 const q=typeof req.query.q==='string'?req.query.q.trim():'';
 const search=req.query.mode==='search';
 if(!q||q.length>160||/[\u0000-\u001f]/.test(q)||(!search&&!/^[A-Za-z0-9 :.,–—-]+$/.test(q))){return res.status(400).json({error:'Enter a valid Bible reference or search phrase.'});}
 const token=(process.env.ESV_API_TOKEN||process.env.ESV_API_KEY||'').trim();
 if(!token)return res.status(503).json({error:'ESV service is not configured. Please contact the site administrator.'});
 const params=new URLSearchParams({q});
 if(search){params.set('page-size','20');params.set('page','1');}
 else{
  for(const [key,value] of Object.entries({'include-passage-references':'false','include-verse-numbers':'true','include-first-verse-numbers':'true','include-footnotes':'false','include-footnote-body':'false','include-headings':'false','include-short-copyright':'true','include-copyright':'false','include-passage-horizontal-lines':'false','include-heading-horizontal-lines':'false','include-selahs':'true'}))params.set(key,value);
 }
 try{
   const upstream=await fetch('https://api.esv.org/v3/passage/'+(search?'search/':'text/')+'?'+params.toString(),{headers:{Authorization:'Token '+token,Accept:'application/json'},signal:AbortSignal.timeout(12000)});
   if(!upstream.ok){
     const code=upstream.status;
     const message=code===429?'ESV request limit reached. Try again later.':code===401||code===403?'ESV service authorization is unavailable. Contact the site administrator.':code===400?'The ESV service did not recognize this reference or query.':'ESV service temporarily unavailable.';
     return res.status(code===429?429:code===400?400:502).json({error:message});
   }
   const data=await upstream.json();
   if(search)return res.status(200).json({results:Array.isArray(data.results)?data.results:[],total_results:data.total_results||0});
   return res.status(200).json({canonical:data.canonical||q,passages:Array.isArray(data.passages)?data.passages:[],parsed:data.parsed||[],passage_meta:data.passage_meta||[]});
 }catch(e){return res.status(502).json({error:'Could not reach the ESV service. Try again.'});}
};
