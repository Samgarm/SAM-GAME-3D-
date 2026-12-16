import {CONFIG} from '../config.js';
export async function askGameAI({message,context={}}){const base=CONFIG.apiBase;const candidates=['chat','api/chat','v1/chat',''];let last;
 for(const route of candidates){try{const url=new URL(route,base.endsWith('/')?base:base+'/');const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,context,game:'SAM GAME',language:'fr'})});if(!r.ok){last=new Error(`API ${r.status} sur ${url.pathname}`);continue}const data=await r.json();return data.reply||data.message||data.text||JSON.stringify(data)}catch(e){last=e}}
 throw new Error(last?.message||'API indisponible. Le jeu continue avec ses dialogues locaux.');}
