import { createApi } from './server.mjs';
const port=Number(process.env.PORT??8787);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid PORT');
const server=await createApi({directory:process.env.VELURE_DATA_DIR??'.velure/artifacts'});
server.listen(port,'127.0.0.1',()=>console.log('Velure local API on http://127.0.0.1:'+port));
