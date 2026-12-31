import { useEffect, useState } from "react";

// Mount the simulation only after all first-frame textures have been decoded.
// Parents key this boundary by mission so a previous flight cannot leak into the next.
export function ArtReady({urls, children, exit}: {
  urls:string[]; children:(images:HTMLImageElement[])=>React.ReactNode; exit:()=>void
}) {
  const [images,setImages] = useState<HTMLImageElement[]>();
  const [failed,setFailed] = useState(false);
  const [attempt,retry] = useState(0);
  const key = urls.join("\n");
  useEffect(()=>{
    if (!key) return;
    let live = true;
    const timeout = setTimeout(()=>{ if(live) setFailed(true); },15000);
    Promise.all(key.split("\n").map(async url=>{
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    })).then(loaded=>{ if(live) setImages(loaded); },()=>{ if(live) setFailed(true); })
      .finally(()=>clearTimeout(timeout));
    return ()=>{ live=false; clearTimeout(timeout); };
  },[key,attempt]);
  if (!key || images) return children(images || []);
  return <div className="adv-cine" style={{display:"grid",placeContent:"center",gap:16,background:"#060e23",color:"#8cfaff"}}>
    {failed ? <button className="adv-btn" onClick={()=>{setFailed(false);retry(n=>n+1)}}>↻ Retry</button> :
      <span role="status">Loading…</span>}
    <button className="adv-btn" onClick={exit}>← Back</button>
  </div>;
}
