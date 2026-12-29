const handler=require('../api/mcp.js');
async function call(name,args={}){
  let out; const res={setHeader(){},status(){return this},json(o){out=o}};
  await handler({method:'POST',body:{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}}},res);
  if(out.error) throw new Error(out.error.message);
  return out.result.structuredContent;
}
(async()=>{
  // exact anhao-equivalent compose
  const exact=await call('compose_recipe',{character_id:'char_284',costume_id:'charadb-O171',pose_id:'full_sexy_P003_low',lang:'en'});
  console.log('EXACT refs',exact.reference_images.map(r=>r.index+':'+r.role+':'+r.id).join(' '));
  console.log(exact.prompt_en); console.log('---ZH---'); console.log(exact.prompt_zh);
  // incompatible modifier must drop: jacket body on swimsuit character
  const katalog=require('../katalog.json');
  const jacket=katalog.find(e=>(e.tags.requires||[]).includes('jacket'));
  const drop=await call('compose_recipe',{character_id:'char_154',tema_id:katalog.find(e=>e.bucket==='tema').id,modifier_id:jacket.id});
  console.log('DROP test',jacket.id,drop.dropped_modifier);
  let fail=0, mods=0, zhEnglish=0, samples=3000;
  for(let i=0;i<samples;i++){
    const r=await call('random_kombo',{lang:i%2?'zh':'en'});
    if(r.anti_collision.modifier_count>1) fail++;
    if(r.character&&r.costume) fail++; // random must XOR
    if(r.library_pose&&r.tema&&r.prompt_en.includes(r.tema.geometry.action_en)) fail++; // tema action fighting pose
    if(r.modifier){mods++; const miss=(r.modifier.tags.requires||[]).filter(x=>!JSON.stringify(r).toLowerCase().includes(x)); /* provided check below */}
    // zh prompt: no long english sentences (allow 85mm, IDs)
    const zh=r.prompt_zh.replace(/85mm/g,'');
    if(/[A-Za-z]{4,}(\s+[A-Za-z]{3,}){3,}/.test(zh)) zhEnglish++;
    if(!r.reference_images.length) fail++;
    if(r.dropped_modifier) fail++; // random picks only compatible, drop = bug
  }
  console.log({samples,fail,mods,zhEnglish});
  const stats=await call('get_stats'); console.log(stats);
  if(fail||zhEnglish) process.exit(1);
})();
