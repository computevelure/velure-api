import { createApi } from './server.mjs';
const port=Number(process.env.PORT??8787);
const host=process.env.VELURE_HOST??'127.0.0.1';
const apiToken=process.env.VELURE_API_TOKEN||undefined;
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid PORT');
if(!['127.0.0.1','::1','0.0.0.0','::'].includes(host))throw new Error('Unsupported VELURE_HOST');
if(!['127.0.0.1','::1'].includes(host)&&!apiToken)throw new Error('VELURE_API_TOKEN required for non-loopback bind');
const server=await createApi({directory:process.env.VELURE_DATA_DIR??'.velure/artifacts',apiToken});
server.listen(port,host,()=>console.log('Velure API listening on '+host+':'+port));
let stopping=false;
function shutdown(){
 if(stopping)return;stopping=true;
 const timer=setTimeout(()=>{server.closeAllConnections();process.exit(1)},15000);timer.unref();
 server.close(error=>{clearTimeout(timer);process.exit(error?1:0);});
}
process.on('SIGTERM',shutdown);
process.on('SIGINT',shutdown);
