import { createClient, createAccount, generatePrivateKey } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { readFileSync } from "fs";
const CONTRACT = JSON.parse(readFileSync(new URL("./deployment.json", import.meta.url),"utf8")).address;
const client = createClient({ chain: studionet, account: createAccount(generatePrivateKey()) });
const read=(f,a)=>client.readContract({address:CONTRACT,functionName:f,args:a});
const stats=await read("get_stats",[]); const ids=await read("list_proposal_ids",[]);
const proposals=[]; for(const id of ids) proposals.push(await read("get_proposal",[id]));
console.log(JSON.stringify({contract:CONTRACT,stats,ids,proposals},(_,v)=>typeof v==="bigint"?v.toString():v,2));
