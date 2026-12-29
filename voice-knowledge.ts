// Start in parallel with intent detection. A cold model or a slow settings
// request must not stall the conversation. The hub owns the learning switch.
export async function voiceKnowledge(question:string, getNow, load, budgetMs=450) {
  let timer:ReturnType<typeof setTimeout>;
  try {
    const query=async()=>{
      const hub=getNow() || await load();
      return hub ? await hub.getFullKBContext(question) : null;
    };
    const block=await Promise.race([
      query().catch(()=>null),
      new Promise<null>(resolve=>{timer=setTimeout(()=>resolve(null),budgetMs)})
    ]);
    if(typeof block==="string")return block;
    return getNow()?.getKBContext(question) || "";
  } catch {return ""}
  finally {clearTimeout(timer)}
}
