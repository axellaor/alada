import {createServer} from 'node:http';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import {createHash,randomUUID} from 'node:crypto';
const db=new DatabaseSync(process.env.DB||'alada.sqlite');const questions=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url)));const values=[10,25,45,70,100];
const site=process.env.SITE||'http://127.0.0.1:8787';
db.exec(`PRAGMA journal_mode=WAL;CREATE TABLE IF NOT EXISTS flights(day INTEGER,player TEXT,code TEXT UNIQUE,score INTEGER,PRIMARY KEY(day,player));CREATE TABLE IF NOT EXISTS votes(day INTEGER,q INTEGER,bird INTEGER,n INTEGER,PRIMARY KEY(day,q,bird));CREATE INDEX IF NOT EXISTS freq ON votes(q,day);`);
function hybrid(items,hits={}){
 const n=items.reduce((a,[id])=>a+(hits[id]||0),0),w=.7*n/(n+50);
 const ranks=new Map();for(let [id,base] of items){const k=hits[id]||0;let more=0,same=0;for(let [other] of items){let v=hits[other]||0;if(v>k)more++;if(v===k)same++}let social=(more+same/2)/items.length;let score=(1-w)*(base+.5)/5+w*social;ranks.set(id,Math.min(4,Math.floor(score*5)))}return ranks}
const day=()=>Math.floor(Date.parse(new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Madrid"}).format(new Date()))/86400000);
function snapshot(d){const out={};for(let [q] of Array.from({length:7},(_,i)=>[(d*7+i)%questions.length]))out[q]=Object.fromEntries(db.prepare('SELECT bird,sum(n) AS votes FROM votes WHERE day<? AND q=? GROUP BY bird').all(d,q).map(r=>[r.bird,r.votes]));return out}
const allowed=new Map();setInterval(()=>allowed.clear(),60000).unref();
const server=createServer(async(req,res)=>{const send=(x,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':site,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'});res.end(JSON.stringify(x))};try{
 if(req.headers.origin&&req.headers.origin!==site)return send({},403);if(req.method==='OPTIONS')return send({});
 const d=day(),url=new URL(req.url,'http://localhost');if(url.pathname==='/'&&process.env.LOCAL==='1'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});return res.end(readFileSync(new URL('../docs/index.html',import.meta.url)))}
 if(req.method==='GET'&&url.pathname==='/stats')return send({day:d,hits:snapshot(d)});
 if(req.method==='GET'&&url.pathname==='/rank')return send({day:d,rows:db.prepare('SELECT code,score FROM flights WHERE day=? ORDER BY score DESC,code LIMIT 100').all(d)});
 if(req.method==='GET'&&url.pathname==='/friend'){let item=db.prepare('SELECT day,code,score FROM flights WHERE code=?').get(url.searchParams.get('code'));return item?send(item):send({},404)}
 if(req.method!=='POST'||url.pathname!=='/flight')return send({},404);
 const addr=req.socket.remoteAddress,tries=(allowed.get(addr)||0)+1;allowed.set(addr,tries);if(tries>60)return send({},429);
 if(!req.headers['content-type']?.startsWith('application/json'))return send({},415);let body='';for await(let c of req){body+=c;if(body.length>2048)return send({},413)}
 const {player,date,answers}=JSON.parse(body);if(!/^[a-f0-9]{32}$/.test(player)||date!==d||!Array.isArray(answers)||answers.length!==7)return send({},400);
 const id=createHash('sha256').update(d+':'+player).digest('hex');let old=db.prepare('SELECT code,score FROM flights WHERE day=? AND player=?').get(d,id);if(old)return send(old);
 let hits=snapshot(d),used=new Set(),score=0;for(let pair of answers){if(!Array.isArray(pair))return send({},400);let [q,bird]=pair;if(!Number.isInteger(q)||!Object.hasOwn(hits,q)||used.has(q))return send({},400);used.add(q);if(bird===null)continue;const grade=hybrid(questions[q],hits[q]).get(bird);if(grade===undefined)return send({},400);score+=values[grade]}
 let code=randomUUID().slice(0,8).toUpperCase();db.exec('BEGIN IMMEDIATE');try{db.prepare('INSERT INTO flights VALUES(?,?,?,?)').run(d,id,code,score);for(let [q,b] of answers)if(b!==null)db.prepare('INSERT INTO votes VALUES(?,?,?,1) ON CONFLICT(day,q,bird) DO UPDATE SET n=n+1').run(d,q,b);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}return send({code,score});
 }catch{return send({},400)}});server.listen(Number(process.env.PORT||8787),process.env.HOST||'127.0.0.1',()=>console.log('ALADA ready'));
