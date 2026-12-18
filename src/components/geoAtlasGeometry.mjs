export const WIDTH=740,HEIGHT=430,WEST=11,EAST=50,NORTH=43,SOUTH=25,MAX_ZOOM=16;
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export const xy=(lat,lon)=>[(lon-WEST)/(EAST-WEST)*WIDTH,(NORTH-lat)/(NORTH-SOUTH)*HEIGHT];
export const coordinates=(x,y)=>[NORTH-clamp(y,0,HEIGHT)/HEIGHT*(NORTH-SOUTH),WEST+clamp(x,0,WIDTH)/WIDTH*(EAST-WEST)];
export const viewport=(zoom=1,cx=WIDTH/2,cy=HEIGHT/2)=>{
 const z=clamp(zoom,1,MAX_ZOOM),w=WIDTH/z,h=HEIGHT/z;
 return {z,x:clamp(cx-w/2,0,WIDTH-w),y:clamp(cy-h/2,0,HEIGHT-h),w,h};
};
export const mapPoint=(v,fx,fy)=>[v.x+clamp(fx,0,1)*v.w,v.y+clamp(fy,0,1)*v.h];
export const zoomAround=(v,z,fx,fy)=>{
 const [x,y]=mapPoint(v,fx,fy),next=viewport(z);
 return viewport(next.z,x+(0.5-fx)*next.w,y+(0.5-fy)*next.h);
};
export const moveView=(v,dx,dy)=>viewport(v.z,v.x+v.w/2+dx,v.y+v.h/2+dy);
export const intersects=(v,t)=>v.x<t.x+t.w&&v.x+v.w>t.x&&v.y<t.y+t.h&&v.y+v.h>t.y;
export const terrainTiles=Array.from({length:8},(_,i)=>({id:i,x:(i%4)*WIDTH/4,y:Math.floor(i/4)*HEIGHT/2,w:WIDTH/4,h:HEIGHT/2}));
export const tileBounds=t=>[WEST+t.x/WIDTH*(EAST-WEST),NORTH-(t.y+t.h)/HEIGHT*(NORTH-SOUTH),WEST+(t.x+t.w)/WIDTH*(EAST-WEST),NORTH-t.y/HEIGHT*(NORTH-SOUTH)];
