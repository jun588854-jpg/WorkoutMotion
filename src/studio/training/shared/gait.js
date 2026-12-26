// Cache the projected sole support function across foot pitches. The
// integral of this height is the ankle's fore-aft roll, without skating.
let gaitSole;
function gaitFeet(){
 if(gaitSole)return gaitSole;
 const h=new Float32Array(761),roll=new Float32Array(761),points=studioBody.foot.attributes.position;
 for(let n=0;n<h.length;n++){
   const a=(n-380)/200,x=-sin(a)*1.12,y=cos(a);
   for(let i=0;i<points.count;i++)h[n]=Math.max(h[n],y*(.21665-points.getY(i))+x*points.getX(i))
 }
 for(let i=1;i<h.length;i++)roll[i]=roll[i-1]-(h[i-1]+h[i])/400;
 return gaitSole=a=>{
   const x=Math.max(0,Math.min(h.length-1.00001,380+a*200)),i=x|0;
   return [mix(h[i],h[i+1],x-i),mix(roll[i],roll[i+1],x-i)-roll[380]]
 }
}
