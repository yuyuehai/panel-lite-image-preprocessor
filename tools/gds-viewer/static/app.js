import {browserGDS} from '../bridge.js?v=gds-compat-20261213';
import {t, language, setLanguage, applyStatic} from './i18n.js?v=gds-compat-20261213';
const $=id=>document.getElementById(id), canvas=$('canvas'), ctx=canvas.getContext('2d');
const state={data:null, layers:{}, stack:[], zoom:1,tx:0,ty:0,measure:false,points:[],mode:'2d',size:[1,1],three:null,busy:false};
window.viewer=state;
const fmt=(v,n=3)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:n});
const logs=[{time:new Date(),source:'就绪：在浏览器 Worker 内解析；无需 Python 服务，版图不上传。'}];
let statusSource='等待文件',statusType='',distanceSource='滚轮缩放 · 拖动平移 · 两点测距';
function renderLogs(){$('logs').textContent=logs.map(e=>`${e.time.toLocaleTimeString({zh:'zh-CN',ja:'ja-JP',en:'en-US'}[language()])}  ${t(e.source)}`).join('\n');$('logs').scrollTop=$('logs').scrollHeight}
function log(source){logs.push({time:new Date(),source});renderLogs()}
function setDistance(source){distanceSource=source;$('distance').textContent=t(source)}
function status(s,type=''){statusSource=s;statusType=type;$('status').textContent=t(s);$('status').className=type}
function node(tag,text,parent,cls,translate=true){const e=document.createElement(tag);if(text!==undefined)e.textContent=translate?t(text):text;if(cls)e.className=cls;parent?.append(e);return e}
function screen(p){return [p[0]*state.zoom+state.tx,-p[1]*state.zoom+state.ty]}
function world(x,y){return [(x-state.tx)/state.zoom,-(y-state.ty)/state.zoom]}
function nice(v){const p=10**Math.floor(Math.log10(v));return [1,2,5,10].map(x=>x*p).find(x=>x>=v)}
const paths=new WeakMap();
function draw(){try{return drawCanvas()}catch(e){status('渲染失败','error');log('渲染失败：'+e.message);console.error(e);throw e}}
function drawCanvas(){const [w,h]=state.size,dpr=devicePixelRatio||1;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#0b141f';ctx.fillRect(0,0,w,h);
 const grid=nice(65/state.zoom), a=world(0,h),b=world(w,0);ctx.lineWidth=1;ctx.strokeStyle='#1b2c3b';ctx.beginPath();for(let x=Math.ceil(a[0]/grid)*grid;x<b[0];x+=grid){const [sx]=screen([x,0]);ctx.moveTo(sx,0);ctx.lineTo(sx,h)}for(let y=Math.ceil(a[1]/grid)*grid;y<b[1];y+=grid){const [,sy]=screen([0,y]);ctx.moveTo(0,sy);ctx.lineTo(w,sy)}ctx.stroke();
 ctx.strokeStyle='#416271';ctx.beginPath();ctx.moveTo(state.tx,0);ctx.lineTo(state.tx,h);ctx.moveTo(0,state.ty);ctx.lineTo(w,state.ty);ctx.stroke();
 if(state.data){
 ctx.save();
 for(const group of state.data.groups){
  const layer=state.layers[group.key];if(!layer.visible||group.kind==='label')continue;
  ctx.fillStyle=layer.color;ctx.strokeStyle=layer.color;ctx.globalAlpha=layer.opacity;ctx.lineWidth=.7/state.zoom;
  for(const shape of group.shapes){
   let cached=paths.get(shape);
   if(!cached){const path=new Path2D();let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(const ring of [shape.outer,...shape.holes]){ring.forEach((p,i)=>{i?path.lineTo(...p):path.moveTo(...p);minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);minY=Math.min(minY,p[1]);maxY=Math.max(maxY,p[1])});path.closePath()}
    cached={path,bounds:[minX,minY,maxX,maxY]};paths.set(shape,cached);
   }
   const bounds=cached.bounds;
   for(const [x,y] of shape.placements||[[0,0]]){
    if(bounds[2]+x<a[0]||bounds[0]+x>b[0]||bounds[3]+y<a[1]||bounds[1]+y>b[1])continue;
    // Overview LOD: sub-3px contours use their bounding mark. Zooming restores
    // the original contour and holes; the uploaded geometry is never altered.
    if(shape.placements && (bounds[2]-bounds[0])*state.zoom<3 && (bounds[3]-bounds[1])*state.zoom<3){
     ctx.setTransform(dpr,0,0,dpr,0,0);
     ctx.fillRect(state.tx+(x+bounds[0])*state.zoom,state.ty-(y+bounds[3])*state.zoom,(bounds[2]-bounds[0])*state.zoom,(bounds[3]-bounds[1])*state.zoom);
     continue;
    }
    ctx.setTransform(dpr*state.zoom,0,0,-dpr*state.zoom,dpr*(state.tx+x*state.zoom),dpr*(state.ty-y*state.zoom));
    ctx.fill(cached.path,'evenodd');ctx.stroke(cached.path);
   }
  }
 }
 ctx.restore();ctx.globalAlpha=1;
 for(const label of state.data.labels){const l=state.layers[label.key];if(l.visible){ctx.save();ctx.translate(...screen(label.position));ctx.rotate(-label.rotation);ctx.scale(1,label.x_reflection?-1:1);ctx.fillStyle=l.color;ctx.globalAlpha=l.opacity;ctx.font='12px sans-serif';ctx.fillText(label.text,0,0);ctx.restore()}}
 }
 const len=nice(70/state.zoom), px=len*state.zoom;ctx.globalAlpha=1;ctx.strokeStyle='#b5c9d7';ctx.fillStyle='#b5c9d7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(25,h-24);ctx.lineTo(25+px,h-24);ctx.stroke();ctx.font='11px monospace';ctx.fillText(`${fmt(len,6)} μm`,25,h-33);ctx.fillText('X →',w-48, h-12);ctx.fillText('Y ↑',12,22);
 if(state.points.length){ctx.strokeStyle='#ffffff';ctx.fillStyle='#fff';ctx.beginPath();state.points.forEach((p,i)=>{const q=screen(p);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.stroke();for(const p of state.points){const q=screen(p);ctx.beginPath();ctx.arc(...q,4,0,7);ctx.fill()}}
}
function resize(){const r=$('viewport').getBoundingClientRect();state.size=[r.width,r.height];canvas.width=r.width*devicePixelRatio;canvas.height=r.height*devicePixelRatio;state.three?.resize(r.width,r.height);draw()}
new ResizeObserver(resize).observe($('viewport'));
function fit(){if(!state.data?.bbox_um){state.zoom=1;state.tx=state.size[0]/2;state.ty=state.size[1]/2;draw();return}const [a,b]=state.data.bbox_um,[w,h]=state.size;state.zoom=Math.max(1e-12,Math.min(Math.max(w-100,1)/Math.max(b[0]-a[0],1e-6),Math.max(h-100,1)/Math.max(b[1]-a[1],1e-6)));state.tx=w/2-(a[0]+b[0])/2*state.zoom;state.ty=h/2+(a[1]+b[1])/2*state.zoom;draw()}
function updateLayers(){const root=$('layers');root.replaceChildren();$('layerCount').textContent=state.data.groups.length;state.data.groups.forEach((g,i)=>{const cfg=state.stack.find(s=>s.layer===g.layer&&s.datatype===g.datatype);const l=state.layers[g.key]??={visible:true,color:cfg?.color||['#48c9b0','#f8b95b','#71a9ff','#ec86c5'][i%4],opacity:.82};const div=node('div',undefined,root,'layer'),row=node('div',undefined,div,'row');const check=node('input',undefined,row);check.type='checkbox';check.checked=l.visible;check.setAttribute('aria-label',t(`显示 ${g.key}`));check.onchange=()=>{l.visible=check.checked;draw();state.three?.sync()};const color=node('input',undefined,row);color.type='color';color.value=l.color;color.setAttribute('aria-label',t(`颜色 ${g.key}`));color.oninput=()=>{l.color=color.value;draw();state.three?.sync()};node('b',g.kind==='label'?`L${g.layer} / T${g.texttype}`:`L${g.layer} / D${g.datatype}`,row);const alpha=node('input',undefined,div);alpha.type='range';alpha.min=0;alpha.max=1;alpha.step=.05;alpha.value=l.opacity;alpha.setAttribute('aria-label',t(`透明度 ${g.key}`));alpha.oninput=()=>{l.opacity=Number(alpha.value);draw();state.three?.sync()};node('small',g.kind==='label'?`${g.count} 个 Label · 面积不计`:(g.union_area_um2===null?t(`${g.count} 图形 · Σ ${fmt(g.area_sum_um2)} μm²\n并集 未计算（大型版图）`):`${g.count} 图形 · Σ ${fmt(g.area_sum_um2)} μm²\n并集 ${fmt(g.union_area_um2)} μm²`),div)})}
function renderStack(){const root=$('stack');root.replaceChildren();const missing=[];for(const g of state.data?.groups||[]){if(g.kind==='label')continue;let c=state.stack.find(s=>s.layer===g.layer&&s.datatype===g.datatype);const row=node('div',undefined,root,'stackrow');node('b',`L${g.layer} / D${g.datatype} · ${t(c?.name||'未配置')}`,row);if(!c){missing.push(g.key);const btn=node('button','设置此层',row);btn.onclick=()=>{state.stack.push({layer:g.layer,datatype:g.datatype,name:'自定义',z_base:0,thickness:1,color:state.layers[g.key].color});renderStack()};continue}for(const [key,title]of [['z_base','起始 Z / μm'],['thickness','厚度 / μm']]){const label=node('label',title,row),input=node('input',undefined,label);input.type='number';input.step='.1';if(key==='thickness')input.min='.001';input.value=c[key];input.setAttribute('aria-label',`${g.key} ${key}`);input.onchange=()=>{const v=Number(input.value);if(!Number.isFinite(v)||(key==='thickness'&&v<=0)){input.value=c[key];log('层叠参数无效：厚度必须大于零');return}c[key]=v}}} $('stackWarning').textContent=t(missing.length?`未配置图层 ${missing.join(', ')}：二维可见，需设置层叠参数后生成三维。`: '已配置几何图层 · 材料仅作元数据');}
function show(data,languageOnly=false){state.data=data;if(!languageOnly)state.points=[];setDistance('滚轮缩放 · 拖动平移 · 两点测距');$('empty').hidden=true;$('cell').replaceChildren();for(const c of data.cells){const o=node('option',(data.top_cells.includes(c.name)?'★ ':'')+c.name,$('cell'),undefined,false);o.value=c.name} $('cell').value=data.selected_cell;$('cell').disabled=false;const h=$('hierarchy');const opened=new Set([...h.querySelectorAll('details[open]')].map(e=>e.dataset.cell));h.replaceChildren();for(const c of data.cells){const d=node('details',undefined,h);d.dataset.cell=c.name;d.open=languageOnly?opened.has(c.name):c.name===data.selected_cell;const s=node('summary',`${c.name} · ${c.references.length} 引用对象`,d);s.title=t('点击 cell 名称可通过上方菜单选择');for(const r of c.references)node('div',`↳ ${r.cell} × ${r.instances}${r.rotation_rad?t(' · 旋转'):''}${r.x_reflection?t(' · 镜像'):''}`,d,'ref')}
 const info=$('info');info.replaceChildren();let dims=t('空几何');if(data.bbox_um){const [a,b]=data.bbox_um;dims=`${fmt(b[0]-a[0])} × ${fmt(b[1]-a[1])} μm`}const stats=[['文件',data.filename],['Library',data.library],['Cells / Top',`${data.cell_count} / ${data.top_cells.length}`],['当前 Cell',data.selected_cell],['包围盒尺寸',dims],['原始 unit',`${data.unit_m} m`],['原始 precision',`${data.precision_m} m (${fmt(data.precision_m/1e-9,6)} nm)`],['展开多边形',data.polygon_count],['展开 Label',data.label_count],['展开引用实例',Object.entries(data.expanded_instances).map(([k,v])=>`${k} × ${v}`).join(', ')||t('无')]];for(const [k,v]of stats){const row=node('div',undefined,info,'stat');node('span',k,row);node('strong',String(v),row,undefined,false)}if(data.bbox_um)node('p',`BBox：(${data.bbox_um[0].map(x=>fmt(x)).join(', ')}) → (${data.bbox_um[1].map(x=>fmt(x)).join(', ')}) μm`,info);updateLayers();renderStack();if(languageOnly)return;const renderStarted=performance.now();fit();log(`渲染提交完成：${(performance.now()-renderStarted).toFixed(1)} ms`);for(const s of data.logs)log(s);for(const s of data.warnings)log('提示：'+s);status(data.displayable===false?'没有可显示图形':'解析完成');log(`绘制完成：${data.selected_cell} · ${data.polygon_count} 多边形`);if(state.three||state.mode==='3d')build3();}
async function request(url,options){const started=performance.now();let r,body;try{r=await fetch(url,options);body=await r.json()}catch(e){throw Error('[读取失败] '+e.message)}if(!r.ok)throw Error(body.detail||`[读取失败] HTTP ${r.status}`);log(`响应读取完成：${(performance.now()-started).toFixed(1)} ms`);return body}
async function busy(work){if(state.busy)return;state.busy=true;status('读取 / 展开 / 转换中…','busy');$('demo').disabled=true;$('file').disabled=true;$('cell').disabled=true;try{await work()}catch(e){if(statusSource!=='渲染失败')status(e.message.includes('[读取失败]')?'读取失败':'解析失败','error');log('错误：'+e.message);console.error(e)}finally{state.busy=false;$('demo').disabled=false;$('file').disabled=false;$('cell').disabled=!state.data;if(state.data)$('cell').value=state.data.selected_cell}}
browserGDS.onProgress=message=>{status(message,'busy');log(message)};
async function upload(file){await busy(async()=>{if(!file)throw Error('未选择文件');log(`读取本机文件：${file.name}`);const data=await browserGDS.upload(file);state.layers={};show(data)})}
$('file').onchange=e=>{upload(e.target.files[0]);e.target.value=''};$('demo').onclick=async()=>{try{const r=await fetch('./samples/demo_layout.gds');if(!r.ok)throw Error('示例下载失败');await upload(new File([await r.blob()],'demo_layout.gds'))}catch(e){log(e.message)}};
$('cell').onchange=()=>busy(async()=>show(await browserGDS.selectCell($('cell').value)));
let drag=null;canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.offsetX,y:e.offsetY,tx:state.tx,ty:state.ty,moved:false}};canvas.onpointermove=e=>{const p=world(e.offsetX,e.offsetY);$('coords').textContent=`X ${fmt(p[0])}　Y ${fmt(p[1])} μm`;if(drag&&!state.measure){if(Math.hypot(e.offsetX-drag.x,e.offsetY-drag.y)>2)drag.moved=true;state.tx=drag.tx+e.offsetX-drag.x;state.ty=drag.ty+e.offsetY-drag.y;draw()}};canvas.onpointerup=e=>{if(state.measure&&drag&&state.data){if(state.points.length===2)state.points=[];state.points.push(world(e.offsetX,e.offsetY));if(state.points.length===2){const [a,b]=state.points;const distance=Math.hypot(b[0]-a[0],b[1]-a[1]);setDistance(`测距 ${fmt(distance,6)} μm · ΔX ${fmt(b[0]-a[0])} / ΔY ${fmt(b[1]-a[1])} μm`);log(distanceSource)}else setDistance('请选择第二个测量点');draw()}drag=null};canvas.onpointercancel=()=>drag=null;
canvas.addEventListener('wheel',e=>{e.preventDefault();const p=world(e.offsetX,e.offsetY);state.zoom=Math.max(1e-9,Math.min(1e9,state.zoom*Math.exp(-e.deltaY*.001)));state.tx=e.offsetX-p[0]*state.zoom;state.ty=e.offsetY+p[1]*state.zoom;draw()},{passive:false});
$('fit').onclick=()=>state.mode==='3d'?state.three?.reset():fit();$('measure').onclick=()=>{if(state.mode==='3d')setMode('2d');state.measure=!state.measure;$('measure').classList.toggle('active',state.measure);canvas.classList.toggle('measuring',state.measure);state.points=[];setDistance(state.measure?'请选择第一个测量点':'滚轮缩放 · 拖动平移');draw()};
let depth=0;document.addEventListener('dragenter',e=>{e.preventDefault();depth++;$('drop').hidden=false});document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('dragleave',e=>{e.preventDefault();if(--depth<=0){depth=0;$('drop').hidden=true}});document.addEventListener('drop',e=>{e.preventDefault();depth=0;$('drop').hidden=true;upload(e.dataTransfer.files[0])});
async function build3(){if(!state.data)return;try{log('三维：根据层叠配置拉伸，使用 Three.js / Earcut 三角剖分');if(!state.three){const {createPreview}=await import('./preview3d.js?v=gds-compat-20261213');state.three=createPreview($('three'),state)}state.three.build();state.three.resize(...state.size);log(`三维绘制完成：${state.three.meshCount} 个结构`)}catch(e){log('三维错误：'+e.message);status('三维预览失败，请查看处理日志','error');setMode('2d')}}
function setMode(mode){state.mode=mode;$('canvas').hidden=mode==='3d';$('three').hidden=mode!=='3d';$('mode2').classList.toggle('active',mode==='2d');$('mode3').classList.toggle('active',mode==='3d');$('viewLabel').textContent=t(mode==='3d'?'三维结构由层叠配置生成 · μm':'二维 · 工程 XY 坐标');if(mode==='3d')build3();else draw()}
$('mode2').onclick=()=>setMode('2d');$('mode3').onclick=()=>setMode('3d');$('refresh3').onclick=()=>setMode('3d');
$('stackFile').onchange=async e=>{try{const cfg=JSON.parse(await e.target.files[0].text()),factor={um:1,'μm':1,nm:.001,mm:1000,m:1e6}[cfg.unit];if(!factor||!Array.isArray(cfg.layers))throw Error('配置需要 unit (um/nm/mm/m) 和 layers 数组');const keys=new Set();state.stack=cfg.layers.map(c=>{if(!Number.isInteger(c.layer)||!Number.isInteger(c.datatype)||!Number.isFinite(c.z_base)||!Number.isFinite(c.thickness)||c.thickness<=0)throw Error('layer/datatype 必须为整数，Z/厚度必须为有限数且厚度为正');const key=`${c.layer}:${c.datatype}`;if(keys.has(key))throw Error('配置存在重复图层 '+key);keys.add(key);return {...c,z_base:c.z_base*factor,thickness:c.thickness*factor}});renderStack();if(state.data){for(const c of state.stack){const l=state.layers[`${c.layer}:${c.datatype}`];if(l&&/^#[\da-f]{6}$/i.test(c.color))l.color=c.color}updateLayers();draw();if(state.mode==='3d')build3()}log('层叠配置已导入，物理单位已转换为 μm')}catch(e){log('配置错误：'+e.message)}e.target.value=''};
$('exportStack').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({unit:'um',layers:state.stack},null,2)],{type:'application/json'}));a.download='layer_stack.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('clearLog').onclick=()=>{logs.length=0;renderLogs()};
Object.defineProperty(state,'language',{get:language});
$('language').onchange=()=>{
 const previousDistance=distanceSource;
 const panels=[...document.querySelectorAll('aside')].map(element=>({element,top:element.scrollTop,left:element.scrollLeft}));
 const logTop=$('logs').scrollTop,logPinned=$('logs').scrollHeight-$('logs').clientHeight-logTop<8;
 setLanguage($('language').value);
 // Translate the UI without reloading the file or rebuilding either renderer.
 if(state.data)show(state.data,true);
 status(statusSource,statusType);setDistance(previousDistance);
 $('viewLabel').textContent=t(state.mode==='3d'?'三维结构由层叠配置生成 · μm':'二维 · 工程 XY 坐标');
 log(`界面语言已切换：${language()}`);
 for(const {element,top,left} of panels){element.scrollTop=top;element.scrollLeft=left}
 if(!logPinned)$('logs').scrollTop=logTop;
};
applyStatic();status(statusSource);setDistance(distanceSource);$('viewLabel').textContent=t('二维 · 工程 XY 坐标');renderLogs();
try{state.stack=(await request('./samples/layer_stack.json')).layers}catch(e){log('层叠配置加载失败：'+e.message)}resize();fit();

