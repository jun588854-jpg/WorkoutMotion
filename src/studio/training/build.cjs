'use strict';
const path = require('node:path');
const fs = require('node:fs');
const rigs = require('./rigs.json');
const bindings = require('./bindings.json');
const catalog = require('./catalog.json');
const presets = require('./presets.json');

// Reuse the one canonical engine. Bind only the joints and shaders required
// by this family; no historical engine snapshots or models are embedded.
function assemble(source, family, patches, chunks) {
  const anchor='return {gym,inventory,actor,';
  for (const id of family.bind) {
    if (id === 'barefoot' || id === 'footwear') {
      const a=source.indexOf('    const shoeStart = j;');
      const b=source.indexOf(id === 'barefoot'?'    let hand = off(':'    if (!classicMale) wrapBand(a, k, 0.03',a);
      if(a<0 || b<a) throw Error('Training foot hook missing');
      const foot=id === 'barefoot' ? '    swimFoot(a,k,s,seated);\n'
        :'    if(seated?.farLeg){if(s<0)a.copy(seated.farLeg.A).setZ(-.348);feet45().paint(s,a,atlasConfig.current.o,s<0?seated.farLeg:seated)}else{'+source.slice(a,b)+'}\n';
      source=source.slice(0,a)+foot+source.slice(b);
    } else {
      const [before,after]=patches[id];
      if(!source.includes(before)) throw Error('Training hook missing '+id+' '+before);
      source=source.replace(before,()=>after);
    }
  }
  if (!source.includes(anchor)) throw Error('Training engine export missing');
  const code=family.files.map(key=>chunks[key]).join('\n');
  const entry=family.files.includes('scenes/swim')?'swimmer':'atlasScene';
  return source.replace(anchor,()=>code+'\nreturn {' +entry+',gym,inventory,actor,');
}

function register(base,rigs,patches,chunks,presets,assemble) {
  window.createWorkoutTraining=function(THREE,canvas){
    const ctx=canvas.getContext('2d');
    const surface=document.createElement('canvas');
    const engineThree=Object.create(THREE);
    let gl=null,active=null,wm=null,disposed=false;
    Object.defineProperty(engineThree,'WebGLRenderer',{value:function(options){
      if(!gl) gl=new THREE.WebGLRenderer({...options,canvas:surface});
      return gl;
    }});
    function activate(name){
      if(active===name) return;
      if(wm) wm.dispose();
      wm=null;active=null;
      // Only the closed, build-time table is compiled. Caller input never
      // enters source: the id selects a preset, and options are data only.
      const code=assemble(base,rigs[name],patches,chunks);
      const init=new Function('window', code+'\nreturn window.createWorkoutMotion;')({});
      wm=init(engineThree,canvas);
      active=name;
    }
    function draw(id,progress,options={}){
      if(disposed) throw Error('Training renderer disposed');
      if(!Object.prototype.hasOwnProperty.call(presets,id)) throw Error('Unknown training motion: '+id);
      if(!Number.isFinite(progress)) throw TypeError('Expected finite progress');
      const [name,kind,curve,angle,tilt,cx,cy,span,scale,extra]=presets[id];
      const u=Math.max(0,Math.min(1,progress));
      const q=.5-.5*Math.cos(2*Math.PI*u);
      const p=curve==='rep'?q:curve==='lower'?1-q:u;
      const o={x:540,y:960,center:[cx,cy,0],angle,tilt,span,scale,t:u*2,phase:u,
        meters:3.81/1.076*u,opacity:.84,seconds:u, ...extra,...options};
      if(name==='ruck'){
        const wave=-Math.cos(4*Math.PI*u-.672);
        o.bob??=wave*.0685/.82; o.slide??=-wave*.042/.82;
      }
      if(name==='jump') o.track??=!options.center;
      activate(name);
      ctx.save();
      try {
        ctx.resetTransform();
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.scale(canvas.width/1080,canvas.height/1920);
        if(name==='swim'){
          const {image,marks}=wm.swimmer({phase:p,turn:o.angle,pitch:o.tilt,view:o.span,focus:o.center});
          const size=o.scale*o.span;
          ctx.translate(o.x,o.y);ctx.rotate(o.rotation??Math.PI/2);
          ctx.drawImage(image,-size/2,-size/2,size,size);
          return marks;
        }
        const frame=wm.atlasScene(kind,p,o);
        if(frame?.surface){
          const size=o.scale*o.span;
          ctx.drawImage(frame.surface,o.x-size/2,o.y-size/2,size,size);
        }
        return frame;
      } finally {
        ctx.restore();
      }
    }
    return {draw,dispose(){
      if(disposed)return;
      disposed=true;
      wm?.dispose();wm=null;
      gl?.dispose();gl?.forceContextLoss();gl=null;
    }};
  };
}

module.exports=function buildTraining(baseSource,resolution=1024) {
  if(!Number.isInteger(resolution)||resolution<=0) throw RangeError('Invalid training resolution');
  const chunks={};
  for(const {files} of Object.values(rigs)){
    for(const name of files)chunks[name]??=fs.readFileSync(path.join(__dirname,name+'.js'),'utf8').replace(/\r/g,'');
  }
  const base=baseSource.replace(/\r/g,'')
    .replace(/R\.setSize\(\s*\d+,\s*\d+\);/,'R.setSize('+resolution+', '+resolution+');')
    .replace('R.dispose();','S.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});R.renderLists.dispose();R.resetState();');
  if(!base.includes('R.renderLists.dispose()')) throw Error('Training dispose hook missing');
  for (const {id} of catalog) if(!rigs[presets[id]?.[0]]) throw Error('Missing preset '+id);
  for (const [name,family] of Object.entries(rigs)) {
    try {new Function('window',assemble(base,family,bindings,chunks));}
    catch (error) {throw Error(name+': '+error.message);}
  }
  const data=[base,rigs,bindings,chunks,presets].map(x=>JSON.stringify(x).replace(/<\//g,'<\\/')).join(',');
  return ';('+register.toString()+')('+data+','+assemble.toString()+');\n';
};
