const express=require('express'), http=require('http'), crypto=require('crypto');
const {Server}=require('socket.io'); const {Pool}=require('pg');
const app=express(), server=http.createServer(app), io=new Server(server);
const password=process.env.ADMIN_PASSWORD; if(!password) throw Error('Set ADMIN_PASSWORD');
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):null;
let state=[{name:'참가자 A',score:'0.000'},{name:'참가자 B',score:'0.000'}], admin=null;
app.use(express.static('public')); app.get('/health',(req,res)=>res.send('OK'));
function validPassword(p){const a=Buffer.from(String(p)),b=Buffer.from(password);return a.length===b.length&&crypto.timingSafeEqual(a,b)}
let queue=Promise.resolve();
io.on('connection',s=>{s.emit('state',state);let attempts=0;
s.on('login',(p,cb)=>{if(typeof cb!=='function')return;if(++attempts>8)return cb('접속을 다시 시도하세요.');if(!validPassword(p))return cb('비밀번호가 틀렸습니다.');if(admin&&admin!==s.id)return cb('다른 관리자가 접속 중입니다.');admin=s.id;cb(null);});
s.on('save',(v,cb)=>{if(typeof cb!=='function')return; if(admin!==s.id)return cb('관리자 권한이 없습니다.');if(!Array.isArray(v)||v.length!==2||!v.every(x=>x&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.length<=60&&typeof x.score==='string'&&/^\d{1,9}(\.\d{1,3})?$/.test(x.score)))return cb('이름과 점수를 확인하세요.');const next=v.map(x=>({name:x.name.trim(),score:Number(x.score).toFixed(3)}));queue=queue.then(async()=>{if(admin!==s.id)return cb('관리자 연결이 종료되었습니다.');if(pool)await pool.query('UPDATE scoreboard SET data=$1 WHERE id=1',[JSON.stringify(next)]);state=next;io.emit('state',state);cb(null);}).catch(()=>cb('저장 실패. 다시 시도하세요.'));});
s.on('logout',()=>{if(admin===s.id)admin=null;});s.on('disconnect',()=>{if(admin===s.id)admin=null;});});
(async()=>{if(pool){await pool.query('CREATE TABLE IF NOT EXISTS scoreboard(id integer PRIMARY KEY,data jsonb NOT NULL)');await pool.query('INSERT INTO scoreboard VALUES(1,$1) ON CONFLICT DO NOTHING',[JSON.stringify(state)]);state=(await pool.query('SELECT data FROM scoreboard WHERE id=1')).rows[0].data;}server.listen(process.env.PORT||3000,'0.0.0.0');})().catch(e=>{console.error(e);process.exit(1)});
