import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {WIDTH,HEIGHT,xy,coordinates,viewport,mapPoint,zoomAround,moveView,terrainTiles,tileBounds,intersects} from '../../src/components/geoAtlasGeometry.mjs';
const data=JSON.parse(readFileSync('src/data/geoAtlasPhysical.json','utf8')),m=JSON.parse(readFileSync('src/data/geoAtlasManifest.json','utf8'));
assert.deepEqual(data.bounds,[11,25,50,43]);
assert.ok(data.land.length>=40&&data.lakes.length>=20&&data.rivers.length>=50);
let checks=0;
for(const lat of [25,27,31.78,32.88,36.36,41.9,43])for(const lon of [11,12.5,27.34,35.23,43.15,50]){
 const r=coordinates(...xy(lat,lon));assert.ok(Math.abs(r[0]-lat)<1e-9&&Math.abs(r[1]-lon)<1e-9);checks++;
}
for(const z of [1,2,4,8,16]){
 const v=viewport(z);assert.ok(v.x>=0&&v.y>=0&&v.x+v.w<=WIDTH+1e-9&&v.y+v.h<=HEIGHT+1e-9);
 assert.deepEqual(mapPoint(v,.5,.5),[WIDTH/2,HEIGHT/2]);checks++;
 const pan=moveView(v,-10000,10000);assert.equal(pan.x,0);assert.ok(Math.abs(pan.y+pan.h-HEIGHT)<1e-9);checks++;
}
const v=viewport(2),a=mapPoint(v,.25,.75),b=mapPoint(zoomAround(v,4,.25,.75),.25,.75);
assert.deepEqual(a,b);checks++;
assert.deepEqual(tileBounds(terrainTiles[0]),[11,34,20.75,43]);
assert.deepEqual(tileBounds(terrainTiles[7]),[40.25,25,50,34]);checks+=2;
assert.ok(terrainTiles.every(t=>intersects(viewport(1),t)));
assert.ok(terrainTiles.filter(t=>intersects(viewport(16,10,10),t)).length===1);checks+=2;
if(m.relief){assert.ok(existsSync('public/geo-atlas/overview.jpg'));checks++;}
if(m.detail)for(const t of terrainTiles){assert.ok(existsSync('public/geo-atlas/tile-'+t.id+'.jpg'));checks++;}
console.log('GEO_ATLAS_GEOMETRY '+JSON.stringify({checks,land:data.land.length,lakes:data.lakes.length,rivers:data.rivers.length,manifest:m}));
