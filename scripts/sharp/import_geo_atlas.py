#!/usr/bin/env python3
"""Build-time, fixed-area relief imagery. No user locations or API keys are transmitted."""
import io, json, os, struct, urllib.request, urllib.parse, concurrent.futures, zipfile
from pathlib import Path

root=Path(__file__).resolve().parents[2]
out=root/"public/geo-atlas"
out.mkdir(parents=True,exist_ok=True)
manifest=root/"src/data/geoAtlasManifest.json"
bbox=(11,25,50,43)
endpoint="https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi"
def request(url,limit,timeout=30):
    req=urllib.request.Request(url,headers={"User-Agent":"SwordDrill-Educational-Atlas/1.0"})
    with urllib.request.urlopen(req,timeout=timeout) as response:
        data=response.read(limit+1)
    if len(data)>limit: raise ValueError("asset exceeds budget")
    return data
def jpeg_size(data):
    if data[:2]!=b"\xff\xd8" or data[-2:]!=b"\xff\xd9": raise ValueError("not a complete JPEG")
    pos=2
    while pos<len(data)-4:
        if data[pos]!=255: raise ValueError("invalid JPEG header")
        while data[pos]==255: pos+=1
        marker=data[pos];pos+=1
        if marker in (0xd8,0xd9): continue
        length=int.from_bytes(data[pos:pos+2],"big")
        if length<2 or pos+length>len(data): raise ValueError("invalid JPEG segment")
        if marker in (0xc0,0xc1,0xc2,0xc3):
            h,w=struct.unpack(">HH",data[pos+3:pos+7])
            return w,h
        pos+=length
    raise ValueError("JPEG dimensions absent")
def nasa_image(name,bounds,width,height):
    params={"SERVICE":"WMS","VERSION":"1.1.1","REQUEST":"GetMap","LAYERS":"BlueMarble_ShadedRelief_Bathymetry","SRS":"EPSG:4326","BBOX":",".join(map(str,bounds)),"WIDTH":width,"HEIGHT":height,"FORMAT":"image/jpeg","STYLES":""}
    data=request(endpoint+"?"+urllib.parse.urlencode(params),8_000_000)
    if jpeg_size(data)!=(width,height): raise ValueError("unexpected image dimensions")
    (out/name).write_bytes(data)
    return len(data)
def bounds_for(i):
    col,row=i%4,i//4
    return (11+col*9.75,43-(row+1)*9,11+(col+1)*9.75,43-row*9)
result={"source":"Natural Earth physical geography","relief":False,"detail":False}
try:
    size=nasa_image("overview.jpg",bbox,1560,720)
    result={"source":"NASA Blue Marble — GIBS shaded relief","relief":True,"detail":False,"overviewBytes":size}
    def tile(i): return nasa_image(f"tile-{i}.jpg",bounds_for(i),1536,1418)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        sizes=list(pool.map(tile,range(8)))
    result.update(detail=True,detailBytes=sum(sizes))
except Exception as exc:
    print("GEO_ATLAS NASA source incomplete:",str(exc)[:180],flush=True)
    if not result["relief"]:
        # Natural Earth II is an idealized shaded-relief atlas, not historical imagery.
        # Optional fallback if the build environment already has Pillow installed.
        try:
            from PIL import Image
            data=request("https://naturalearth.s3.amazonaws.com/50m_raster/NE2_50M_SR.zip",55_000_000,45)
            with zipfile.ZipFile(io.BytesIO(data)) as archive:
                files=[x for x in archive.infolist() if x.filename.lower().endswith((".tif",".tiff"))]
                if len(files)!=1 or files[0].file_size>250_000_000: raise ValueError("unexpected Natural Earth raster archive")
                Image.MAX_IMAGE_PIXELS=70_000_000
                with Image.open(io.BytesIO(archive.read(files[0]))) as globe:
                    if globe.size!=(10800,5400): raise ValueError("unexpected geographic raster dimensions")
                    crop=globe.crop((5730,1410,6900,1950)).convert("RGB")
                    # 30 pixels per degree: west=11, east=50, north=43, south=25.
                    crop.save(out/"overview.jpg",quality=93)
            result={"source":"Natural Earth II — shaded relief","relief":True,"detail":False}
        except Exception as err:
            print("GEO_ATLAS relief fallback unavailable:",str(err)[:180],flush=True)
manifest.write_text(json.dumps(result)+"\n")
print("GEO_ATLAS_VERIFICATION "+json.dumps(result),flush=True)
