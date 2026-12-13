'use strict';
// Parsing uses the unchanged original Python module with the upstream gdstk WASM extension.
let runtimePromise, py, currentFile=null;
function progress(message){self.postMessage({type:'progress',message})}
async function initialize(){
  if(runtimePromise)return runtimePromise;
  runtimePromise=(async()=>{
    const base=new URL('./vendor/pyodide/',self.location.href).href;
    progress('加载本机浏览器 Python / WebAssembly 运行时…');
    importScripts(base+'pyodide.js');
    py=await loadPyodide({indexURL:base,stdout:progress,stderr:progress});
    progress('加载 NumPy 与 Shapely / GEOS 几何库…');
    await py.loadPackage(['numpy','shapely']);
    progress('加载原版 gdstk 1.0.2 WebAssembly 扩展…');
    const response=await fetch(base+'gdstk-1.0.2-cp313-cp313-pyodide_2025_0_wasm32.whl');
    if(!response.ok)throw Error('gdstk 浏览器依赖加载失败');
    py.unpackArchive(await response.arrayBuffer(),'zip',{extractDir:'/lib/python3.13/site-packages'});
    const parser=await fetch(new URL('./parser.py?v=gds-compat-20261213',self.location.href));
    if(!parser.ok)throw Error('原版解析模块加载失败');
    py.FS.writeFile('/panel_parser.py',await parser.text());
    const info=JSON.parse(await py.runPythonAsync(`import sys,json,gdstk,shapely,numpy
sys.path.insert(0,'/')
from panel_parser import parse
json.dumps({'python':sys.version.split()[0],'gdstk':gdstk.__version__,'shapely':shapely.__version__,'numpy':numpy.__version__,'geos':shapely.geos_version_string})`));
    self.postMessage({type:'ready',info});
    return info;
  })();
  return runtimePromise;
}
let queue=Promise.resolve();
self.onmessage=({data})=>{queue=queue.then(()=>handle(data))};
async function handle(data){
  try{
    if(data.type==='init'){await initialize();return}
    await initialize();
    let path='/current.gds',candidate;
    if(data.type==='upload'){
      path='/candidate.gds';
      py.FS.writeFile(path,new Uint8Array(data.bytes));
      candidate={id:data.identifier,filename:data.filename,file_bytes:data.bytes.byteLength};
    }else if(data.type!=='cell'||!currentFile)throw Error('文件不存在，请重新导入 GDSII');
    progress('校验 / 展开引用与阵列 / 修复几何拓扑…');
    py.globals.set('selected_cell',data.cell||null);
    py.globals.set('parse_path',path);
    const out=JSON.parse(await py.runPythonAsync("json.dumps(parse(parse_path,selected_cell),ensure_ascii=False,allow_nan=False)"));
    if(candidate){py.FS.rename('/candidate.gds','/current.gds');currentFile=candidate}
    Object.assign(out,currentFile);
    self.postMessage({type:'result',requestId:data.requestId,data:out});
  }catch(error){
    console.error(error);
    try{py?.FS.unlink('/candidate.gds')}catch{}
    let message=String(error.message||error);
    const validation=message.match(/(?:^|\n)(?:ValueError|RuntimeError): ([^\n]+)\s*$/);
    if(validation)message=validation[1];
    self.postMessage({type:'error',requestId:data.requestId,error:message});
  }
};
