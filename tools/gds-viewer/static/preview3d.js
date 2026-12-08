import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';

export function createPreview(container,state){
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor('#0b141f');container.append(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.01,1e8);camera.up.set(0,0,1);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
 scene.add(new THREE.HemisphereLight(0xffffff,0x63738b,2.5));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(40,-50,100);scene.add(light);const model=new THREE.Group();scene.add(model);let center=new THREE.Vector3(),span=100,meshCount=0;
 function reset(){controls.enableDamping=false;controls.update();camera.position.copy(center).add(new THREE.Vector3(span*.7,-span,span*.95));controls.target.copy(center);camera.near=Math.max(span/10000,.000001);camera.far=span*1000;camera.updateProjectionMatrix();controls.update();controls.enableDamping=true}
 function sync(){model.traverse(o=>{if(o.isMesh){const layer=state.layers[o.userData.key];o.visible=layer.visible;o.material.color.set(layer.color);o.material.opacity=layer.opacity;o.material.transparent=layer.opacity<1;o.material.depthWrite=layer.opacity>=1}})}
 function build(){
  const expandedVertices=state.data.groups.reduce((total,g)=>{
   if(!state.stack.some(c=>c.layer===g.layer&&c.datatype===g.datatype))return total;
   return total+g.shapes.reduce((n,p)=>n+(p.outer.length+p.holes.reduce((k,h)=>k+h.length,0))*2*(p.placements?.length||1),0);
  },0);
  if(expandedVertices>2000000)throw new Error('三维展开规模超过预览上限，请选择较小 cell，或减少层叠配置中的图层；二维仍可完整查看。');
  for(const child of [...model.children]){child.geometry?.dispose();if(Array.isArray(child.material))child.material.forEach(m=>m.dispose());else child.material?.dispose();model.remove(child)}meshCount=0;
  const box=new THREE.Box3();for(const group of state.data.groups){if(group.kind==='label')continue;const cfg=state.stack.find(c=>c.layer===group.layer&&c.datatype===group.datatype);if(!cfg)continue;
   for(const p of group.shapes){
    const shape=new THREE.Shape(p.outer.map(v=>new THREE.Vector2(...v)));
    for(const hole of p.holes)shape.holes.push(new THREE.Path(hole.map(v=>new THREE.Vector2(...v))));
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:cfg.thickness,bevelEnabled:false,steps:1});
    geometry.translate(0,0,cfg.z_base);geometry.computeBoundingBox();
    const material=new THREE.MeshStandardMaterial({color:cfg.color||'#48c9b0',metalness:.12,roughness:.55,side:THREE.DoubleSide});
    let mesh;
    if(p.placements){
     mesh=new THREE.InstancedMesh(geometry,material,p.placements.length);
     const matrix=new THREE.Matrix4(),offset=new THREE.Vector3();
     for(let i=0;i<p.placements.length;i++){
      const [x,y]=p.placements[i];mesh.setMatrixAt(i,matrix.makeTranslation(x,y,0));
      box.union(geometry.boundingBox.clone().translate(offset.set(x,y,0)));
     }
     mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();meshCount+=p.placements.length;
    }else{mesh=new THREE.Mesh(geometry,material);box.union(geometry.boundingBox);meshCount++}
    mesh.userData={key:group.key,z_base:cfg.z_base,thickness:cfg.thickness};model.add(mesh);
   }
  }
  if(box.isEmpty()){center.set(0,0,0);span=100}else{box.getCenter(center);span=Math.max(...box.getSize(new THREE.Vector3()).toArray(),1)}sync();reset();
 }
 function resize(w,h){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
 renderer.setAnimationLoop(()=>{if(state.mode==='3d'){controls.update();renderer.render(scene,camera)}});
 return {build,sync,reset,resize,get meshCount(){return meshCount},model,scene,camera,controls,renderer};
}

