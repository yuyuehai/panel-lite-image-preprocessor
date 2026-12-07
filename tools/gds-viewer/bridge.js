// Local browser worker transport. No file bytes are sent over HTTP.
let worker,readyPromise,resolveReady,rejectReady,sequence=0,currentInfo,lastGoodFile,workerHasLayout=false;
const pending=new Map();
export const browserGDS={onProgress:()=>{},get runtime(){return currentInfo},upload,selectCell};
function reset(error){
  worker?.terminate();worker=null;readyPromise=null;currentInfo=null;workerHasLayout=false;
  rejectReady?.(error);
  for(const entry of pending.values()){clearTimeout(entry.timer);entry.reject(error)}
  pending.clear();
}
function ready(){
  if(readyPromise)return readyPromise;
  readyPromise=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject});
  worker=new Worker(new URL('./gds-worker.js',import.meta.url));
  const bootTimer=setTimeout(()=>reset(Error('浏览器运行时加载超时，请检查资源连接后重新导入')),120000);
  worker.onmessage=({data})=>{
    if(data.type==='progress'){browserGDS.onProgress(data.message);return}
    if(data.type==='ready'){clearTimeout(bootTimer);currentInfo=data.info;resolveReady(data.info);return}
    if(data.type==='error'&&!data.requestId){clearTimeout(bootTimer);reset(Error(data.error));return}
    const item=pending.get(data.requestId);if(!item)return;
    clearTimeout(item.timer);pending.delete(data.requestId);
    data.type==='error'?item.reject(Error(data.error)):item.resolve(data.data);
  };
  worker.onerror=event=>{clearTimeout(bootTimer);reset(Error('浏览器解析线程失败：'+event.message))};
  worker.postMessage({type:'init'});
  return readyPromise;
}
async function call(message,transfers=[]){
  await ready();
  const requestId=++sequence;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reset(Error('解析超过 20 秒，已停止；请拆分文件或减少阵列规模')),20000);
    pending.set(requestId,{resolve,reject,timer});
    worker.postMessage({...message,requestId},transfers);
  });
}
async function upload(file){
  if(!file||!file.size)throw Error('文件为空，请选择真实 GDSII 文件');
  if(!/\.(gds|gdsii|gds2)$/i.test(file.name))throw Error('请选择 .gds、.gdsii 或 .gds2 文件；内容必须为真实 GDSII');
  if(file.size>25*1024*1024)throw Error('文件超过 25 MB 限制，请拆分文件');
  const bytes=await file.arrayBuffer();
  const result=await call({type:'upload',filename:file.name,identifier:crypto.randomUUID(),bytes},[bytes]);
  lastGoodFile=file;workerHasLayout=true;
  return result;
}
async function selectCell(cell){
  if(!workerHasLayout&&lastGoodFile)await upload(lastGoodFile);
  return call({type:'cell',cell});
}
