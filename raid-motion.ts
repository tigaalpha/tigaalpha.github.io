import { SABER_SPEED } from "./saber-timing";
// Joint targets in radians. The combat engine still decides hits and recovery.
function ease(t:number){
  const x=Math.max(0,Math.min(1,t));
  return x*x*(3-2*x);
}
export function actionCurve(pose:string, ms:number){
  const kick=/^(kick|front|round|sweep|wheel|axe)$/.test(pose);
  const punch=/^(attack|jab|hook|upper|punch|cross|riser)$/.test(pose);
  const peak=kick?64:pose==="jab"?52:65;
  const end=kick?310:pose==="jab"?183:245;
  const reach=(kick||punch)?ease(ms/peak)*(1-ease((ms-peak-24)/(end-peak-24))):0;
  const chamber=pose==="wind"?ease(ms/55):kick?
    1-ease(ms/66)+.68*ease((ms-90)/68)*(1-ease((ms-158)/125)):0;
  return {kick:kick?reach:0,punch:punch?reach:0,chamber,
    hook:pose==="hook"?reach:0,upper:pose==="upper"||pose==="riser"?reach:0,
    sweep:pose==="sweep"?reach:0,round:pose==="round"||pose==="wheel"?reach:0};
}

export function combatMotion(robot,core,head,sides){
  let previous="",start=0,blend=0,phase=0,gait=0,flight=0,landing=0;
  const follow=(v:number,target:number)=>v+(target-v)*blend;
  return (now:number,dt:number,pose:string,yaw:number,guard:boolean,dx=0,air=0)=>{
    if(previous!==pose){start=now;previous=pose}
    const age=(now-start)*(pose.startsWith("saber")?SABER_SPEED:1),t=now*.001,dir=yaw<0?-1:1;
    const {kick,punch,chamber,hook,upper,sweep,round}=actionCurve(pose,age);
    const block=guard||pose==="guard",walk=/run|walk/.test(pose);
    // Step phase is distance-driven, so backing up reverses the gait.
    const stepMs=Math.max(1,Math.min(65,dt));
    const distance=Math.max(-.035,Math.min(.035,dx*dir));
    const airborne=Math.min(1,Math.max(0,air));
    landing=Math.min(1,landing*Math.exp(-stepMs/95)+Math.max(0,flight-airborne));
    flight=airborne;
    const walking=walk?1:Math.min(1,Math.abs(distance)*3200/stepMs);
    gait+=(walking-gait)*(1-Math.exp(-stepMs/(walking>gait?48:95)));
    phase+=distance*37+(walk&&!dx?stepMs*.01:0);
    const stride=gait*(1-airborne)*(1-Math.max(kick,punch,chamber));
    const sway=Math.cos(phase)*stride;
    const hurt=pose==="hit"?Math.exp(-age/155)*Math.cos(age/98):0;
    // Load the trunk first, then open the elbow. Fold the knee before lowering the thigh.
    const turn=actionCurve(pose,age+15);
    const elbow=actionCurve(pose,Math.max(0,age-10));
    const followThrough=actionCurve(pose,Math.max(0,age-22));
    const twist=turn.punch+.55*turn.kick;
    const brace=.16*airborne+.24*landing;
    const breath=Math.sin(t*3.8);
    const fire=/shoot|beam|throw/.test(pose)?1:0;
    const wind=pose==="coil"?ease(age/85):0;
    const cut=pose.startsWith("saber")?ease((age-65)/115)*(1-ease((age-245)/180)):0;
    const load=pose.startsWith("saber")?ease(age/55)*(1-ease((age-78)/105)):0;
    const lateral=pose==="saberSide", twin=pose==="saberTwin";
    const cross=pose==="cross"?punch:0,rise=pose==="riser"?upper:0;
    const axe=pose==="axe"?kick:0,wheel=pose==="wheel"?round:0;
    const rear=pose==="cross"||pose==="wheel"||pose==="riser";
    const drive=punch+fire+cut, lift=kick+chamber;
    blend=1-Math.exp(-stepMs/(49-31*ease((drive+lift+hurt)*2)));
    robot.rotation.y=follow(robot.rotation.y,yaw*Math.PI/180+dir*(.18+.15*twist-.08*sway-.08*wind));
    robot.rotation.z=follow(robot.rotation.z,pose==="down"?dir*.8:0);
    core.position.y=follow(core.position.y,2+.025*breath-.046*Math.abs(sway)-.12*landing-.085*chamber-.12*sweep-.06*wind-.07*hurt+.12*upper+.12*rise-.13*sweep);
    core.rotation.x=follow(core.rotation.x,.04+.02*breath+.1*stride+.13*landing+.16*drive-.32*kick-.16*axe-.39*hurt+.17*sweep+.05*chamber);
    core.rotation.y=follow(core.rotation.y,dir*(.09+.14*sway+.22*drive+.14*twist+.34*hook-(lateral?.85:.48)*load+(lateral?.8:.37)*cut-.23*wind-.16*chamber+.58*round-1.07*wheel-.94*cross-.8*rise));
    core.rotation.z=follow(core.rotation.z,dir*(.13*lift+.18*upper-.11*drive+.16*round+.07*sway-.08*hurt));
    head.rotation.y=follow(head.rotation.y,dir*(.27-.06*sway-.21*drive-.25*round+.13*wind));
    head.rotation.x=follow(head.rotation.x,.04-.32*hurt+.13*kick-.13*drive);
    sides.forEach(({arm,fore,leg,shin},i)=>{
      const sign=i?1:-1,lead=sign===(rear?dir:-dir),step=sign*Math.sin(phase)*stride;
      const rising=pose==="saberRise"||(twin&&!lead);
      const swingLoad=rising?.62:lateral?-.45:-1.62;
      const armX=pose==="win"?-2.64:block?-.87:(lead||twin)?
        -.57+swingLoad*load-.99*drive-(rising?.68*cut:0)+.31*wind-.37*upper-.24*rise+.19*hook+.41*lift:
        -.28-.41*drive-.65*lift-.19*wind;
      arm.rotation.x=follow(arm.rotation.x,armX+.40*step-.24*airborne+.22*hurt);
      arm.rotation.z=follow(arm.rotation.z,sign*(.28+.028*Math.sin(t*2)+.026*breath-.15*drive+.21*lift+(lead?.66*hook:0)+(lateral&&lead?1.15*load-.44*cut:0)+(twin?.54*load-.16*cut:0)));
      arm.rotation.y=follow(arm.rotation.y,sign*(lead?-.33*hook-.15*upper:.16*drive));
      fore.rotation.x=follow(fore.rotation.x,block?-1.68:(lead||twin)?
        -.84-.5*load+.76*(elbow.punch+fire+cut)-.85*hook-.71*upper-.47*wind:-.9-.8*(followThrough.punch+fire)-.42*lift-.1*stride);
      leg.rotation.x=follow(leg.rotation.x,.48*step-brace-(lead?.46:.07)*airborne+(lead?
        -.23-1.08*chamber-1.46*kick+.73*sweep-.38*axe-.18*round-.12*punch:.09-.16*lift+.12*punch));
      leg.rotation.y=follow(leg.rotation.y,sign*(.16+.45*round+.12*twist));
      leg.rotation.z=follow(leg.rotation.z,sign*(.245+(lead?.52*round+.28*sweep:-.085*lift)));
      shin.rotation.x=follow(shin.rotation.x,2*brace+.34*airborne+Math.max(0,sign*sway)*.58+(lead?
        .25+1.22*chamber-.18*followThrough.kick+.16*punch:.1+.29*chamber+.24*sweep+.14*wind));
    });
  };
}
