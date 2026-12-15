import { createServer } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { createComposer, planWorkflow } from 'velure-composer';
import { verifyText } from 'velure-verifier';

const LIMIT=1024*1024;
class HttpError extends Error { constructor(status,code){super(code);this.status=status;this.code=code;} }
async function readJson(req) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') throw new HttpError(415,'CONTENT_TYPE');
  if (Number(req.headers['content-length'])>LIMIT) throw new HttpError(413,'BODY_LIMIT');
  let size=0;const chunks=[];
  for await (const chunk of req) {
    size+=chunk.length;
    if(size>LIMIT) throw new HttpError(413,'BODY_LIMIT');
    chunks.push(chunk);
  }
  try { const body=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!body||typeof body!=='object'||Array.isArray(body)) throw Error();return body; }
  catch { throw new HttpError(400,'INVALID_JSON'); }
}
function reply(res,status,body){
  const data=JSON.stringify(body);
  res.writeHead(status,{'content-type':'application/json; charset=utf-8','content-length':Buffer.byteLength(data),'cache-control':'no-store','x-content-type-options':'nosniff'});
  res.end(data);
}
export async function createApi({directory,maxActive=2,apiToken}={}) {
  if(apiToken!==undefined&&(typeof apiToken!=='string'||!/^[A-Za-z0-9_-]{32,256}$/.test(apiToken)))throw new TypeError('API token must be 32–256 URL-safe characters');
  const hash=value=>createHash('sha256').update(value,'utf8').digest();
  const expected=apiToken===undefined?null:hash('Bearer '+apiToken);
  if(!Number.isSafeInteger(maxActive)||maxActive<1||maxActive>16)throw new RangeError('maxActive must be 1–16');
  const composer=await createComposer({directory});
  let active=0;
  return createServer({requestTimeout:30000,headersTimeout:10000},async(req,res)=>{
    // Restrict browser cross-origin requests; no CORS permission is granted.
    if(req.headers.origin){reply(res,403,{error:'ORIGIN_NOT_ALLOWED'});return;}
    if(req.method==='GET'&&req.url==='/health'){reply(res,200,{status:'ok',version:'0.2.0',scope:'self-hosted'});return;}
    if(req.method!=='POST'||!['/v1/resolve','/v1/workflows','/v1/verify'].includes(req.url)){reply(res,404,{error:'NOT_FOUND'});return;}
    if(expected&&!timingSafeEqual(expected,hash(req.headers.authorization??''))){
      reply(res,401,{error:'UNAUTHORIZED'});return;
    }
    if(active>=maxActive){reply(res,503,{error:'BUSY'});return;}
    active++;
    try{
      const body=await readJson(req);
      if(req.url==='/v1/verify'){
        if(typeof body.input!=='string')throw new HttpError(400,'INVALID_INPUT');
        reply(res,200,verifyText(body.input,body.artifact));return;
      }
      const steps=req.url==='/v1/resolve'?[{name:'result',input:body.input}]:body.steps;
      try{planWorkflow(steps);}catch{throw new HttpError(400,'INVALID_WORKFLOW');}
      const result=await composer.run(steps);
      reply(res,200,req.url==='/v1/resolve'?result.steps[0]:result);
    }catch(error){
      if(!res.destroyed&&!res.headersSent)reply(res,error.status??500,{error:error.status?error.code:'EXECUTION_FAILED'});
    }finally{active--;}
  });
}
