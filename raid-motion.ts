// Joint targets in radians. The combat engine still decides hits and recovery.
function ease(t:number){
  const x=Math.max(0,Math.min(1,t));
  return x*x*(3-2*x);
}
export function actionCurve(pose:string, ms:number){
  const kick=/^(kick|front|round|sweep)$/.test(pose);
  const punch=/^(attack|jab|hook|upper|punch)$/.test(pose);
  const peak=kick?64:pose==="jab"?52:65;
  const end=kick?292:pose==="jab"?183:218;
  const reach=(kick||punch)?ease(ms/peak)*(1-ease((ms-peak-24)/(end-peak-24))):0;
  const chamber=pose==="wind"?ease(ms/55):kick?
    1-ease(ms/74)+.68*ease((ms-90)/68)*(1-ease((ms-158)/125)):0;
  return {kick:kick?reach:0,punch:punch?reach:0,chamber,
    hook:pose==="hook"?reach:0,upper:pose==="upper"?reach:0,
    sweep:pose==="sweep"?reach:0,round:pose==="round"?reach:0};
}

export function combatMotion(robot,core,head,sides){
  let previous="",start=0,blend=0;
  const follow=(v:number,target:number)=>v+(target-v)*blend;
  return (now:number,dt:number,pose:string,yaw:number,guard:boolean)=>{
    if(previous!==pose){start=now;previous=pose}
    const age=now-start,t=now*.001,dir=yaw<0?-1:1;
    const {kick,punch,chamber,hook,upper,sweep,round}=actionCurve(pose,age);
    const block=guard||pose==="guard",walk=/run|walk/.test(pose);
    const hurt=pose==="hit"?Math.exp(-age/155):0;
    const fire=/shoot|beam|throw/.test(pose)?1:0;
    const wind=pose==="coil"?ease(age/85):0;
    const drive=punch+fire, lift=kick+chamber;
    blend=1-Math.exp(-Math.min(dt,65)/(drive+lift>.1?23:58));
    robot.rotation.y=follow(robot.rotation.y,yaw*Math.PI/180+dir*.18);
    robot.rotation.z=follow(robot.rotation.z,pose==="down"?dir*.8:0);
    core.position.y=follow(core.position.y,2+.023*Math.sin(t*3.8)-.085*chamber-.12*sweep-.06*wind-.07*hurt+.06*upper);
    core.rotation.x=follow(core.rotation.x,.04+.16*drive-.22*kick-.39*hurt+.17*sweep+.05*chamber);
    core.rotation.y=follow(core.rotation.y,dir*(.09+.36*drive+.34*hook-.23*wind-.16*chamber+.42*round));
    core.rotation.z=follow(core.rotation.z,dir*(.13*lift+.12*upper-.08*drive));
    head.rotation.y=follow(head.rotation.y,dir*(.27-.21*drive-.25*round+.13*wind));
    head.rotation.x=follow(head.rotation.x,.04-.32*hurt+.13*kick-.13*drive);
    sides.forEach(({arm,fore,leg,shin},i)=>{
      const sign=i?1:-1,lead=sign===-dir,step=walk?sign*Math.sin(t*10):0;
      const armX=pose==="win"?-2.64:block?-.87:lead?
        -.57-.99*drive+.31*wind+.39*upper+.19*hook+.41*lift:
        -.16-.32*drive-.55*lift-.19*wind;
      arm.rotation.x=follow(arm.rotation.x,armX+.42*step);
      arm.rotation.z=follow(arm.rotation.z,sign*(.215+.028*Math.sin(t*2)-.15*drive+.21*lift+(lead?.66*hook:0)));
      fore.rotation.x=follow(fore.rotation.x,block?-1.68:lead?
        -.84+.76*drive-.85*hook-.71*upper-.47*wind:-.85-.47*drive-.42*lift);
      leg.rotation.x=follow(leg.rotation.x,.58*step+(lead?
        -.23-1.08*chamber-1.46*kick+.58*sweep-.12*punch:.09-.16*lift+.12*punch));
      leg.rotation.z=follow(leg.rotation.z,sign*(.155+(lead?.36*round+.28*sweep:-.085*lift)));
      shin.rotation.x=follow(shin.rotation.x,Math.max(0,step)*.52+(lead?
        .25+1.22*chamber-.18*kick+.16*punch:.1+.29*chamber+.24*sweep+.14*wind));
    });
  };
}
