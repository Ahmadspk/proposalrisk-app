import { createClient, createAccount, generatePrivateKey } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
const CONTRACT="0x8d048cb122c45232501cB2DE4491308ca845e0c2";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let pk=localStorage.getItem("proposalrisk-demo"); if(!pk){pk=generatePrivateKey();localStorage.setItem("proposalrisk-demo",pk);}
const account=createAccount(pk); const client=createClient({chain:studionet,account});
const log=m=>{$("log").textContent+=m+"\n";};
async function fund(){await fetch("https://studio.genlayer.com/api",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"sim_fundAccount",params:[account.address,10]})});}
async function write(fn,args){await fund();const est=await client.estimateTransactionFeesForWrite({address:CONTRACT,functionName:fn,args}).catch(()=>client.estimateTransactionFees());const hash=await client.writeContract({address:CONTRACT,functionName:fn,args,fees:{distribution:est.distribution,feeValue:est.feeValue}});log(fn+" tx "+hash+" waiting…");const r=await client.waitForTransactionReceipt({hash,waitUntil:"finalized",interval:5000,retries:90});log(fn+" finalized "+r.status);return r;}
const read=(f,a)=>client.readContract({address:CONTRACT,functionName:f,args:a});
async function refresh(){try{const s=await read("get_stats",[]);const ids=await read("list_proposal_ids",[]);
$("liveStatus").innerHTML='<span class="badge LOW">LIVE</span> Read '+new Date().toISOString()+' from contract '+CONTRACT;
$("stats").innerHTML=[["Proposals",s.total_proposals],["LOW",s.low],["MEDIUM",s.medium],["HIGH",s.high]].map(([k,v])=>`<div><b>${v}</b><span class="muted">${k}</span></div>`).join("");
let html="";for(const id of ids){const p=await read("get_proposal",[id]);let dims="";try{dims=JSON.parse(p.dimensions||"[]").map(d=>`<li>${esc(d.name)}: <b>${d.score}/25</b> — ${esc(d.evidence)}</li>`).join("");}catch(e){}
html+=`<div class="card"><h3>${esc(p.id)} · ${esc(p.title)}</h3><span class="badge ${esc(p.band||p.status)}">${esc(p.band||p.status)}</span> <b>${p.risk_score}/100</b><p class="mono"><a href="${esc(p.url)}">${esc(p.url)}</a></p><p>${esc(p.summary)}</p><ul>${dims}</ul></div>`;}
$("list").innerHTML=html||'<p class="muted">None yet.</p>';}catch(e){$("liveStatus").textContent="READ FAILED — "+(e?.message??e);}}
$("refresh").onclick=refresh;
function busy(btn,fn){return async()=>{btn.disabled=true;try{await fn();await refresh();}catch(e){log("Error: "+(e?.message??e));}finally{btn.disabled=false;}};}
$("submit").onclick=busy($("submit"),async()=>{const title=$("title").value.trim(),url=$("url").value.trim();const before=await read("list_proposal_ids",[]);await write("submit_proposal",[title,url,""]);let mine=null;for(let i=0;i<10&&!mine;i++){const ids=await read("list_proposal_ids",[]);for(const id of ids.filter(x=>!before.includes(x))){const rec=await read("get_proposal",[id]);if(rec.title===title&&rec.url===url&&rec.status==="PENDING"){mine=id;break;}}if(!mine)await new Promise(r=>setTimeout(r,2000));}if(!mine)throw new Error("Proposal submitted but its exact ID could not be verified; refresh and select it manually before assessing.");$("pid").value=mine;log("Submitted and verified as "+mine);await refresh();});
$("assess").onclick=busy($("assess"),async()=>{await write("assess_proposal",[$("pid").value.trim()]);});
refresh(); setInterval(refresh,60000);
