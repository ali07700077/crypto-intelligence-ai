const base=process.env.SUPABASE_URL,anon=process.env.SUPABASE_ANON_KEY,service=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!base||!anon||!service)throw new Error("Missing Supabase smoke-test secrets");const root=base.replace(/\/$/,""),admin={apikey:service,authorization:`Bearer ${service}`};
async function invoke(){const r=await fetch(`${root}/functions/v1/market-ingest?q=USDT`,{headers:{apikey:anon,authorization:`Bearer ${anon}`},signal:AbortSignal.timeout(45000)});const t=await r.text();if(!r.ok)throw new Error(`market-ingest HTTP ${r.status}: ${t.slice(0,250)}`);const j=JSON.parse(t);if(j.persistence!=="upserted"||j.discovered_pairs<1)throw new Error("No live market pairs persisted");return j;}
async function count(table){const r=await fetch(`${root}/rest/v1/${table}?source=eq.dexscreener&select=id`,{headers:{...admin,prefer:"count=exact",range:"0-0"}});if(!r.ok)throw new Error(`${table} count failed ${r.status}`);return Number((r.headers.get("content-range")??"*/0").split("/").pop());}
const first=await invoke();
const before=await Promise.all([count("assets"),count("pools"),count("pool_observations")]);
const second=await invoke();
const after=await Promise.all([count("assets"),count("pools"),count("pool_observations")]);
if(before.some(v=>v<1))throw new Error(`Missing persisted rows before retry: ${before.join(",")}`);
if(before.some((v,i)=>v!==after[i]))throw new Error(`Idempotency failure; row counts changed from ${before.join(",")} to ${after.join(",")}`);
if(!second.observations_upserted)throw new Error("Second invocation did not upsert observations");
console.log(JSON.stringify({status:"PASS",first,second,verified_counts:{assets:after[0],pools:after[1],observations:after[2]},idempotency:"row counts unchanged across repeat invocation"},null,2));
