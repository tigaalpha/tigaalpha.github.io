import {useState, useEffect} from "react";
import {pickT} from "./lang-extra";
import {syncSnapshot, cloudSyncNow} from "./cloud-sync";

export function SyncIndicator({lang}) {
  const [status,setStatus]=useState(syncSnapshot);
  const [busy,setBusy]=useState(false);
  const [cool,setCool]=useState(false);
  useEffect(()=>{
    const refresh=()=>setStatus(syncSnapshot());
    window.addEventListener("tiga-sync-end",refresh);
    refresh();
    return ()=>window.removeEventListener("tiga-sync-end",refresh);
  },[]);
  useEffect(()=>{
    if (!cool) return;
    const id=setTimeout(()=>setCool(false),15000);
    return ()=>clearTimeout(id);
  },[cool]);
  if (!status.active) return null;
  const T=(th,en,zh)=>pickT(lang,th,en,zh);
  const text=busy ? T("กำลังซิงก์","Syncing","同步中") :
    status.failed ? T("ซิงก์ไม่สำเร็จ จะลองอีกครั้ง","Sync failed. Will retry.","同步失败，将重试") :
    !status.ready || status.pending ? T("รอซิงก์","Sync pending","等待同步") :
    T("ตรวจข้อมูลคลาวด์ล่าสุด","Last cloud check","上次检查") + " " + new Date(status.lastPullAt).toLocaleString();
  return <div className="sync-line">
    <span role="status">{text}</span>
    <button type="button" className="setbtn" disabled={busy||cool} onClick={async()=>{
      setBusy(true);setCool(true);
      try {await cloudSyncNow();} finally {setBusy(false);setStatus(syncSnapshot());}
    }}>{T("ซิงก์","Sync","同步")}</button>
  </div>;
}
