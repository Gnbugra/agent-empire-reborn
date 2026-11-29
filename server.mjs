import {createServer} from "node:http";
import {createHash, randomBytes, timingSafeEqual} from "node:crypto";
import {mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";

const dataDir=resolve(process.env.AER_SAVE_DIR||".aer-saves");
const host=process.env.AER_HOST||"127.0.0.1";
const port=Number(process.env.AER_PORT||8080);
const maxSave=40*1024*1024;
const mime=new Map([
 ["/","text/html; charset=utf-8"],["/index.html","text/html; charset=utf-8"],
 ["/expansion.js","text/javascript; charset=utf-8"],["/management.js","text/javascript; charset=utf-8"],
 ["/leagues.js","text/javascript; charset=utf-8"],["/club-migration.js","text/javascript; charset=utf-8"],["/gameplay.js","text/javascript; charset=utf-8"],
 ["/career-operations.js","text/javascript; charset=utf-8"],["/career-storage.js","text/javascript; charset=utf-8"],
 ["/season-leagues.js","text/javascript; charset=utf-8"],["/real-rosters.js","text/javascript; charset=utf-8"],
 ["/real-rosters-2026-11.js","text/javascript; charset=utf-8"],
 ["/real-rosters-expansion-2026-11.js","text/javascript; charset=utf-8"],
 ["/player-market-2026-11.js","text/javascript; charset=utf-8"],["/player-model.js","text/javascript; charset=utf-8"],["/world-edition.js","text/javascript; charset=utf-8"],
 ["/locales.js","text/javascript; charset=utf-8"],["/manifest.json","application/manifest+json"],
 ["/career-ui.js","text/javascript; charset=utf-8"],["/career-ui.css","text/css; charset=utf-8"],["/career-icons.woff2","font/woff2"],
 ["/icon.svg","image/svg+xml"]
]);
const root=fileURLToPath(new URL(".",import.meta.url));
mkdirSync(dataDir,{recursive:true,mode:0o700});
const hash=value=>createHash("sha256").update(value).digest("hex");
const devicePath=id=>resolve(dataDir,id+".json");
function json(res,status,body,headers={}){
 res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers});
 res.end(JSON.stringify(body));
}
function etag(rev){return '"'+rev+'"'}
function writeSlot(id,data){
 const path=devicePath(id),temporary=path+".tmp";
 writeFileSync(temporary,JSON.stringify(data),{mode:0o600});
 renameSync(temporary,path);
}
async function bodyText(req,limit){
 const chunks=[];
 let size=0,tooLarge=false;
 for await(const chunk of req){
   size+=chunk.length;
   if(size>limit)tooLarge=true;
   if(!tooLarge)chunks.push(chunk);
 }
 if(tooLarge)throw Object.assign(Error("Save too large"),{status:413});
 return Buffer.concat(chunks).toString("utf8");
}
function authorizedSlot(id,secret){
 try{
   const slot=JSON.parse(readFileSync(devicePath(id),"utf8"));
   return timingSafeEqual(Buffer.from(slot.digest),Buffer.from(hash(secret)))?slot:null;
 }catch{return null}
}
function created(res){
 if(readdirSync(dataDir).filter(path=>path.endsWith(".json")).length>=1000)return json(res,507,{error:"Save slots full"});
 const id=randomBytes(10).toString("hex"),secret=randomBytes(24).toString("base64url");
 writeSlot(id,{digest:hash(secret),rev:0,save:null});
 return json(res,201,{code:id+"."+secret}, {ETag:etag(0)});
}
const server=createServer(async(req,res)=>{
 res.setHeader("X-Content-Type-Options","nosniff");
 res.setHeader("Referrer-Policy","no-referrer");
 const path=new URL(req.url,"http://local").pathname;
 try{
   if(path==="/api/cloud/status"&&req.method==="GET")return json(res,200,{available:true});
   if(path==="/api/cloud/slots"&&req.method==="POST"){
     await bodyText(req,1024);
     return created(res);
   }
   if(path==="/api/cloud/save"){
     const match=req.headers.authorization?.match(/^Bearer ([a-f0-9]{20})\.([A-Za-z0-9_-]{32})$/);
     if(!match)return json(res,401,{error:"Device code required"});
     const [,id,secret]=match;
     let slot=authorizedSlot(id,secret);
     if(!slot)return json(res,401,{error:"Invalid device code"});
     let incoming;
     if(req.method==="PUT"){
       if(req.headers["if-match"]!==etag(slot.rev))return json(res,409,{error:"Remote save changed"},{ETag:etag(slot.rev)});
       incoming=await bodyText(req,maxSave);
       let parsed;
       try{parsed=JSON.parse(incoming)}catch{return json(res,400,{error:"Invalid save"})}
       if(parsed?.phase!=="career"||!Number.isInteger(parsed.year)||!Number.isInteger(parsed.week)||parsed.week<1||parsed.week>52)
         return json(res,400,{error:"Invalid save metadata"});
     }
     if(req.method==="GET"){
       if(!slot.save)return json(res,404,{error:"No save yet"},{ETag:etag(slot.rev)});
       res.writeHead(200,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",ETag:etag(slot.rev)});
       res.end(slot.save);return;
     }
     if(req.method==="PUT"){
       slot=authorizedSlot(id,secret);
       if(!slot)return json(res,401,{error:"Invalid device code"});
       if(req.headers["if-match"]!==etag(slot.rev))return json(res,409,{error:"Remote save changed"},{ETag:etag(slot.rev)});
       slot.rev++;slot.save=incoming;writeSlot(id,slot);
       return json(res,200,{revision:slot.rev},{ETag:etag(slot.rev)});
     }
     return json(res,405,{error:"Method not allowed"});
   }
   if(mime.has(path)&&(req.method==="GET"||req.method==="HEAD")){
     const file=path==="/"?"index.html":path.slice(1);
     const data=readFileSync(resolve(root,file));
     res.writeHead(200,{"Content-Type":mime.get(path),"Content-Length":data.length,"Cache-Control":"no-cache"});
     res.end(req.method==="HEAD"?undefined:data);
     return;
   }
   return json(res,404,{error:"Not found"});
 }catch(error){
   if(!res.headersSent)json(res,error.status||500,{error:error.status?"Request too large":"Server error"});
   else res.end();
 }
});
server.requestTimeout=20000;
server.listen(port,host,()=>console.log(`Agent Empire Reborn http://${host}:${server.address().port}`));
