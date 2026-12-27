/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const jo="173",md={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},wd={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Ah=0,vc=1,hh=2,xd=3,_d=0,Oc=1,uh=2,fn=3,Un=0,Nt=1,pn=2,Rn=0,Mi=1,Mc=2,yc=3,Bc=4,dh=5,Xn=100,fh=101,ph=102,gh=103,mh=104,wh=200,xh=201,_h=202,Eh=203,uo=204,fo=205,vh=206,Mh=207,yh=208,Bh=209,Ch=210,Sh=211,Th=212,bh=213,Dh=214,po=0,go=1,mo=2,Si=3,wo=4,xo=5,_o=6,Eo=7,or=0,Ih=1,Ph=2,Fn=0,Rh=1,Fh=2,Lh=3,Uh=4,Nh=5,Oh=6,Qh=7,Cc="attached",kh="detached",$o=300,Nn=301,Kn=302,Gs=303,zs=304,us=306,Vs=1e3,nn=1001,Ws=1002,Bt=1003,Qc=1004,Ed=1004,ns=1005,vd=1005,xt=1006,Rs=1007,Md=1007,gn=1008,yd=1008,xn=1009,kc=1010,Hc=1011,cs=1012,ea=1013,On=1014,Wt=1015,ds=1016,ta=1017,na=1018,Ti=1020,Gc=35902,zc=1021,Vc=1022,Ut=1023,Wc=1024,Yc=1025,yi=1026,bi=1027,ia=1028,ar=1029,Jc=1030,sa=1031,Bd=1032,ra=1033,Fs=33776,Ls=33777,Us=33778,Ns=33779,vo=35840,Mo=35841,yo=35842,Bo=35843,Co=36196,So=37492,To=37496,bo=37808,Do=37809,Io=37810,Po=37811,Ro=37812,Fo=37813,Lo=37814,Uo=37815,No=37816,Oo=37817,Qo=37818,ko=37819,Ho=37820,Go=37821,Os=36492,zo=36494,Vo=36495,Xc=36283,Wo=36284,Yo=36285,Jo=36286,Hh=2200,Gh=2201,zh=2202,Ys=2300,Xo=2301,lo=2302,xi=2400,_i=2401,Js=2402,oa=2500,Kc=2501,Cd=0,Sd=1,Td=2,Vh=3200,Wh=3201,bd=3202,Dd=3203,Zn=0,Yh=1,Dn="",zt="srgb",Di="srgb-linear",Xs="linear",at="srgb",Id=0,gi=7680,Pd=7681,Rd=7682,Fd=7683,Ld=34055,Ud=34056,Nd=5386,Od=512,Qd=513,kd=514,Hd=515,Gd=516,zd=517,Vd=518,Sc=519,Jh=512,Xh=513,Kh=514,qc=515,qh=516,Zh=517,jh=518,$h=519,Ks=35044,Wd=35048,Yd=35040,Jd=35045,Xd=35049,Kd=35041,qd=35046,Zd=35050,jd=35042,$d="100",Tc="300 es",An=2e3,qs=2001,ef={COMPUTE:"compute",RENDER:"render"};class En{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const i=n[e];if(i!==void 0){const s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let s=0,o=i.length;s<o;s++)i[s].call(this,e);e.target=null}}}const St=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Il=1234567;const Bi=Math.PI/180,ls=180/Math.PI;function Zt(){const r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(St[r&255]+St[r>>8&255]+St[r>>16&255]+St[r>>24&255]+"-"+St[e&255]+St[e>>8&255]+"-"+St[e>>16&15|64]+St[e>>24&255]+"-"+St[t&63|128]+St[t>>8&255]+"-"+St[t>>16&255]+St[t>>24&255]+St[n&255]+St[n>>8&255]+St[n>>16&255]+St[n>>24&255]).toLowerCase()}function Oe(r,e,t){return Math.max(e,Math.min(t,r))}function Zc(r,e){return(r%e+e)%e}function tf(r,e,t,n,i){return n+(r-e)*(i-n)/(t-e)}function nf(r,e,t){return r!==e?(t-r)/(e-r):0}function Qs(r,e,t){return(1-t)*r+t*e}function sf(r,e,t,n){return Qs(r,e,1-Math.exp(-t*n))}function rf(r,e=1){return e-Math.abs(Zc(r,e*2)-e)}function of(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*(3-2*r))}function af(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*r*(r*(r*6-15)+10))}function cf(r,e){return r+Math.floor(Math.random()*(e-r+1))}function lf(r,e){return r+Math.random()*(e-r)}function Af(r){return r*(.5-Math.random())}function hf(r){r!==void 0&&(Il=r);let e=Il+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function uf(r){return r*Bi}function df(r){return r*ls}function ff(r){return(r&r-1)===0&&r!==0}function pf(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function gf(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function mf(r,e,t,n,i){const s=Math.cos,o=Math.sin,a=s(t/2),c=o(t/2),l=s((e+n)/2),A=o((e+n)/2),h=s((e-n)/2),u=o((e-n)/2),d=s((n-e)/2),p=o((n-e)/2);switch(i){case"XYX":r.set(a*A,c*h,c*u,a*l);break;case"YZY":r.set(c*u,a*A,c*h,a*l);break;case"ZXZ":r.set(c*h,c*u,a*A,a*l);break;case"XZX":r.set(a*A,c*p,c*d,a*l);break;case"YXY":r.set(c*d,a*A,c*p,a*l);break;case"ZYZ":r.set(c*p,c*d,a*A,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Lt(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function Ge(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}const wf={DEG2RAD:Bi,RAD2DEG:ls,generateUUID:Zt,clamp:Oe,euclideanModulo:Zc,mapLinear:tf,inverseLerp:nf,lerp:Qs,damp:sf,pingpong:rf,smoothstep:of,smootherstep:af,randInt:cf,randFloat:lf,randFloatSpread:Af,seededRandom:hf,degToRad:uf,radToDeg:df,isPowerOfTwo:ff,ceilPowerOfTwo:pf,floorPowerOfTwo:gf,setQuaternionFromProperEuler:mf,normalize:Ge,denormalize:Lt};class q{constructor(e=0,t=0){q.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Oe(this.x,e.x,t.x),this.y=Oe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Oe(this.x,e,t),this.y=Oe(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Oe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Oe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*n-o*i+e.x,this.y=s*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Qe{constructor(e,t,n,i,s,o,a,c,l){Qe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,o,a,c,l)}set(e,t,n,i,s,o,a,c,l){const A=this.elements;return A[0]=e,A[1]=i,A[2]=a,A[3]=t,A[4]=s,A[5]=c,A[6]=n,A[7]=o,A[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],A=n[4],h=n[7],u=n[2],d=n[5],p=n[8],m=i[0],g=i[3],f=i[6],_=i[1],x=i[4],w=i[7],D=i[2],B=i[5],b=i[8];return s[0]=o*m+a*_+c*D,s[3]=o*g+a*x+c*B,s[6]=o*f+a*w+c*b,s[1]=l*m+A*_+h*D,s[4]=l*g+A*x+h*B,s[7]=l*f+A*w+h*b,s[2]=u*m+d*_+p*D,s[5]=u*g+d*x+p*B,s[8]=u*f+d*w+p*b,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],A=e[8];return t*o*A-t*a*l-n*s*A+n*a*c+i*s*l-i*o*c}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],A=e[8],h=A*o-a*l,u=a*c-A*s,d=l*s-o*c,p=t*h+n*u+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const m=1/p;return e[0]=h*m,e[1]=(i*l-A*n)*m,e[2]=(a*n-i*o)*m,e[3]=u*m,e[4]=(A*t-i*c)*m,e[5]=(i*s-a*t)*m,e[6]=d*m,e[7]=(n*c-l*t)*m,e[8]=(o*t-n*s)*m,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,o,a){const c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-i*l,i*c,-i*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(La.makeScale(e,t)),this}rotate(e){return this.premultiply(La.makeRotation(-e)),this}translate(e,t){return this.premultiply(La.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const La=new Qe;function eu(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}const xf={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};function is(r,e){return new xf[r](e)}function Zs(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function tu(){const r=Zs("canvas");return r.style.display="block",r}const Pl={};function ts(r){r in Pl||(Pl[r]=!0,console.warn(r))}function _f(r,e,t){return new Promise(function(n,i){function s(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}function Ef(r){const e=r.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function vf(r){const e=r.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Rl=new Qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Fl=new Qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Mf(){const r={enabled:!0,workingColorSpace:Di,spaces:{},convert:function(i,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===at&&(i.r=Ln(i.r),i.g=Ln(i.g),i.b=Ln(i.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===at&&(i.r=as(i.r),i.g=as(i.g),i.b=as(i.b))),i},fromWorkingColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},toWorkingColorSpace:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Dn?Xs:this.spaces[i].transfer},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,o){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[Di]:{primaries:e,whitePoint:n,transfer:Xs,toXYZ:Rl,fromXYZ:Fl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:zt},outputColorSpaceConfig:{drawingBufferColorSpace:zt}},[zt]:{primaries:e,whitePoint:n,transfer:at,toXYZ:Rl,fromXYZ:Fl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:zt}}}),r}const Xe=Mf();function Ln(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function as(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}let Ni;class nu{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Ni===void 0&&(Ni=Zs("canvas")),Ni.width=e.width,Ni.height=e.height;const n=Ni.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Ni}return t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Zs("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let o=0;o<s.length;o++)s[o]=Ln(s[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ln(t[n]/255)*255):t[n]=Ln(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let yf=0;class Ei{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:yf++}),this.uuid=Zt(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?s.push(Ua(i[o].image)):s.push(Ua(i[o]))}else s=Ua(i);n.url=s}return t||(e.images[this.uuid]=n),n}}function Ua(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?nu.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Bf=0;class ft extends En{constructor(e=ft.DEFAULT_IMAGE,t=ft.DEFAULT_MAPPING,n=nn,i=nn,s=xt,o=gn,a=Ut,c=xn,l=ft.DEFAULT_ANISOTROPY,A=Dn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Bf++}),this.uuid=Zt(),this.name="",this.source=new Ei(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new q(0,0),this.repeat=new q(1,1),this.center=new q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=A,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==$o)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Vs:e.x=e.x-Math.floor(e.x);break;case nn:e.x=e.x<0?0:1;break;case Ws:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Vs:e.y=e.y-Math.floor(e.y);break;case nn:e.y=e.y<0?0:1;break;case Ws:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}ft.DEFAULT_IMAGE=null;ft.DEFAULT_MAPPING=$o;ft.DEFAULT_ANISOTROPY=1;class je{constructor(e=0,t=0,n=0,i=1){je.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*s,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*s,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*s,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s;const c=e.elements,l=c[0],A=c[4],h=c[8],u=c[1],d=c[5],p=c[9],m=c[2],g=c[6],f=c[10];if(Math.abs(A-u)<.01&&Math.abs(h-m)<.01&&Math.abs(p-g)<.01){if(Math.abs(A+u)<.1&&Math.abs(h+m)<.1&&Math.abs(p+g)<.1&&Math.abs(l+d+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(l+1)/2,w=(d+1)/2,D=(f+1)/2,B=(A+u)/4,b=(h+m)/4,I=(p+g)/4;return x>w&&x>D?x<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(x),i=B/n,s=b/n):w>D?w<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(w),n=B/i,s=I/i):D<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(D),n=b/s,i=I/s),this.set(n,i,s,t),this}let _=Math.sqrt((g-p)*(g-p)+(h-m)*(h-m)+(u-A)*(u-A));return Math.abs(_)<.001&&(_=1),this.x=(g-p)/_,this.y=(h-m)/_,this.z=(u-A)/_,this.w=Math.acos((l+d+f-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Oe(this.x,e.x,t.x),this.y=Oe(this.y,e.y,t.y),this.z=Oe(this.z,e.z,t.z),this.w=Oe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Oe(this.x,e,t),this.y=Oe(this.y,e,t),this.z=Oe(this.z,e,t),this.w=Oe(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Oe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class aa extends En{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new je(0,0,e,t),this.scissorTest=!1,this.viewport=new je(0,0,e,t);const i={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const s=new ft(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);s.flipY=!1,s.generateMipmaps=n.generateMipmaps,s.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,s=this.textures.length;i<s;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;const t=Object.assign({},e.texture.image);return this.texture.source=new Ei(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class _n extends aa{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class cr extends ft{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Bt,this.minFilter=Bt,this.wrapR=nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Cf extends _n{constructor(e=1,t=1,n=1,i={}){super(e,t,i),this.isWebGLArrayRenderTarget=!0,this.depth=n,this.texture=new cr(null,e,t,n),this.texture.isRenderTargetTexture=!0}}class ca extends ft{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Bt,this.minFilter=Bt,this.wrapR=nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Sf extends _n{constructor(e=1,t=1,n=1,i={}){super(e,t,i),this.isWebGL3DRenderTarget=!0,this.depth=n,this.texture=new ca(null,e,t,n),this.texture.isRenderTargetTexture=!0}}class Yt{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,o,a){let c=n[i+0],l=n[i+1],A=n[i+2],h=n[i+3];const u=s[o+0],d=s[o+1],p=s[o+2],m=s[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=A,e[t+3]=h;return}if(a===1){e[t+0]=u,e[t+1]=d,e[t+2]=p,e[t+3]=m;return}if(h!==m||c!==u||l!==d||A!==p){let g=1-a;const f=c*u+l*d+A*p+h*m,_=f>=0?1:-1,x=1-f*f;if(x>Number.EPSILON){const D=Math.sqrt(x),B=Math.atan2(D,f*_);g=Math.sin(g*B)/D,a=Math.sin(a*B)/D}const w=a*_;if(c=c*g+u*w,l=l*g+d*w,A=A*g+p*w,h=h*g+m*w,g===1-a){const D=1/Math.sqrt(c*c+l*l+A*A+h*h);c*=D,l*=D,A*=D,h*=D}}e[t]=c,e[t+1]=l,e[t+2]=A,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,s,o){const a=n[i],c=n[i+1],l=n[i+2],A=n[i+3],h=s[o],u=s[o+1],d=s[o+2],p=s[o+3];return e[t]=a*p+A*h+c*d-l*u,e[t+1]=c*p+A*u+l*h-a*d,e[t+2]=l*p+A*d+a*u-c*h,e[t+3]=A*p-a*h-c*u-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,s=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),A=a(i/2),h=a(s/2),u=c(n/2),d=c(i/2),p=c(s/2);switch(o){case"XYZ":this._x=u*A*h+l*d*p,this._y=l*d*h-u*A*p,this._z=l*A*p+u*d*h,this._w=l*A*h-u*d*p;break;case"YXZ":this._x=u*A*h+l*d*p,this._y=l*d*h-u*A*p,this._z=l*A*p-u*d*h,this._w=l*A*h+u*d*p;break;case"ZXY":this._x=u*A*h-l*d*p,this._y=l*d*h+u*A*p,this._z=l*A*p+u*d*h,this._w=l*A*h-u*d*p;break;case"ZYX":this._x=u*A*h-l*d*p,this._y=l*d*h+u*A*p,this._z=l*A*p-u*d*h,this._w=l*A*h+u*d*p;break;case"YZX":this._x=u*A*h+l*d*p,this._y=l*d*h+u*A*p,this._z=l*A*p-u*d*h,this._w=l*A*h-u*d*p;break;case"XZY":this._x=u*A*h-l*d*p,this._y=l*d*h-u*A*p,this._z=l*A*p+u*d*h,this._w=l*A*h+u*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],s=t[8],o=t[1],a=t[5],c=t[9],l=t[2],A=t[6],h=t[10],u=n+a+h;if(u>0){const d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(A-c)*d,this._y=(s-l)*d,this._z=(o-i)*d}else if(n>a&&n>h){const d=2*Math.sqrt(1+n-a-h);this._w=(A-c)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(s+l)/d}else if(a>h){const d=2*Math.sqrt(1+a-n-h);this._w=(s-l)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(c+A)/d}else{const d=2*Math.sqrt(1+h-n-a);this._w=(o-i)/d,this._x=(s+l)/d,this._y=(c+A)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Oe(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,s=e._z,o=e._w,a=t._x,c=t._y,l=t._z,A=t._w;return this._x=n*A+o*a+i*l-s*c,this._y=i*A+o*c+s*a-n*l,this._z=s*A+o*l+n*c-i*a,this._w=o*A-n*a-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,s=this._z,o=this._w;let a=o*e._w+n*e._x+i*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=i,this._z=s,this;const c=1-a*a;if(c<=Number.EPSILON){const d=1-t;return this._w=d*o+t*this._w,this._x=d*n+t*this._x,this._y=d*i+t*this._y,this._z=d*s+t*this._z,this.normalize(),this}const l=Math.sqrt(c),A=Math.atan2(l,a),h=Math.sin((1-t)*A)/l,u=Math.sin(t*A)/l;return this._w=o*h+this._w*u,this._x=n*h+this._x*u,this._y=i*h+this._y*u,this._z=s*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class S{constructor(e=0,t=0,n=0){S.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ll.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ll.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=e.elements,o=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*o,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*o,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,s=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*i-a*n),A=2*(a*t-s*i),h=2*(s*n-o*t);return this.x=t+c*l+o*h-a*A,this.y=n+c*A+a*l-s*h,this.z=i+c*h+s*A-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Oe(this.x,e.x,t.x),this.y=Oe(this.y,e.y,t.y),this.z=Oe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Oe(this.x,e,t),this.y=Oe(this.y,e,t),this.z=Oe(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Oe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,s=e.z,o=t.x,a=t.y,c=t.z;return this.x=i*c-s*a,this.y=s*o-n*c,this.z=n*a-i*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Na.copy(this).projectOnVector(e),this.sub(Na)}reflect(e){return this.sub(Na.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Oe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Na=new S,Ll=new Yt;class Ot{constructor(e=new S(1/0,1/0,1/0),t=new S(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(on.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(on.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=on.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,on):on.fromBufferAttribute(s,o),on.applyMatrix4(e.matrixWorld),this.expandByPoint(on);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),wr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),wr.copy(n.boundingBox)),wr.applyMatrix4(e.matrixWorld),this.union(wr)}const i=e.children;for(let s=0,o=i.length;s<o;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,on),on.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(xs),xr.subVectors(this.max,xs),Oi.subVectors(e.a,xs),Qi.subVectors(e.b,xs),ki.subVectors(e.c,xs),kn.subVectors(Qi,Oi),Hn.subVectors(ki,Qi),ii.subVectors(Oi,ki);let t=[0,-kn.z,kn.y,0,-Hn.z,Hn.y,0,-ii.z,ii.y,kn.z,0,-kn.x,Hn.z,0,-Hn.x,ii.z,0,-ii.x,-kn.y,kn.x,0,-Hn.y,Hn.x,0,-ii.y,ii.x,0];return!Oa(t,Oi,Qi,ki,xr)||(t=[1,0,0,0,1,0,0,0,1],!Oa(t,Oi,Qi,ki,xr))?!1:(_r.crossVectors(kn,Hn),t=[_r.x,_r.y,_r.z],Oa(t,Oi,Qi,ki,xr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,on).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(on).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(yn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const yn=[new S,new S,new S,new S,new S,new S,new S,new S],on=new S,wr=new Ot,Oi=new S,Qi=new S,ki=new S,kn=new S,Hn=new S,ii=new S,xs=new S,xr=new S,_r=new S,si=new S;function Oa(r,e,t,n,i){for(let s=0,o=r.length-3;s<=o;s+=3){si.fromArray(r,s);const a=i.x*Math.abs(si.x)+i.y*Math.abs(si.y)+i.z*Math.abs(si.z),c=e.dot(si),l=t.dot(si),A=n.dot(si);if(Math.max(-Math.max(c,l,A),Math.min(c,l,A))>a)return!1}return!0}const Tf=new Ot,_s=new S,Qa=new S;class Dt{constructor(e=new S,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Tf.setFromPoints(e).getCenter(n);let i=0;for(let s=0,o=e.length;s<o;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;_s.subVectors(e,this.center);const t=_s.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(_s,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Qa.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(_s.copy(e.center).add(Qa)),this.expandByPoint(_s.copy(e.center).sub(Qa))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Bn=new S,ka=new S,Er=new S,Gn=new S,Ha=new S,vr=new S,Ga=new S;class fs{constructor(e=new S,t=new S(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Bn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Bn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Bn.copy(this.origin).addScaledVector(this.direction,t),Bn.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){ka.copy(e).add(t).multiplyScalar(.5),Er.copy(t).sub(e).normalize(),Gn.copy(this.origin).sub(ka);const s=e.distanceTo(t)*.5,o=-this.direction.dot(Er),a=Gn.dot(this.direction),c=-Gn.dot(Er),l=Gn.lengthSq(),A=Math.abs(1-o*o);let h,u,d,p;if(A>0)if(h=o*c-a,u=o*a-c,p=s*A,h>=0)if(u>=-p)if(u<=p){const m=1/A;h*=m,u*=m,d=h*(h+o*u+2*a)+u*(o*h+u+2*c)+l}else u=s,h=Math.max(0,-(o*u+a)),d=-h*h+u*(u+2*c)+l;else u=-s,h=Math.max(0,-(o*u+a)),d=-h*h+u*(u+2*c)+l;else u<=-p?(h=Math.max(0,-(-o*s+a)),u=h>0?-s:Math.min(Math.max(-s,-c),s),d=-h*h+u*(u+2*c)+l):u<=p?(h=0,u=Math.min(Math.max(-s,-c),s),d=u*(u+2*c)+l):(h=Math.max(0,-(o*s+a)),u=h>0?s:Math.min(Math.max(-s,-c),s),d=-h*h+u*(u+2*c)+l);else u=o>0?-s:s,h=Math.max(0,-(o*u+a)),d=-h*h+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(ka).addScaledVector(Er,u),d}intersectSphere(e,t){Bn.subVectors(e.center,this.origin);const n=Bn.dot(this.direction),i=Bn.dot(Bn)-n*n,s=e.radius*e.radius;if(i>s)return null;const o=Math.sqrt(s-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,o,a,c;const l=1/this.direction.x,A=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l),A>=0?(s=(e.min.y-u.y)*A,o=(e.max.y-u.y)*A):(s=(e.max.y-u.y)*A,o=(e.min.y-u.y)*A),n>o||s>i||((s>n||isNaN(n))&&(n=s),(o<i||isNaN(i))&&(i=o),h>=0?(a=(e.min.z-u.z)*h,c=(e.max.z-u.z)*h):(a=(e.max.z-u.z)*h,c=(e.min.z-u.z)*h),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Bn)!==null}intersectTriangle(e,t,n,i,s){Ha.subVectors(t,e),vr.subVectors(n,e),Ga.crossVectors(Ha,vr);let o=this.direction.dot(Ga),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Gn.subVectors(this.origin,e);const c=a*this.direction.dot(vr.crossVectors(Gn,vr));if(c<0)return null;const l=a*this.direction.dot(Ha.cross(Gn));if(l<0||c+l>o)return null;const A=-a*Gn.dot(Ga);return A<0?null:this.at(A/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Fe{constructor(e,t,n,i,s,o,a,c,l,A,h,u,d,p,m,g){Fe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,o,a,c,l,A,h,u,d,p,m,g)}set(e,t,n,i,s,o,a,c,l,A,h,u,d,p,m,g){const f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=i,f[1]=s,f[5]=o,f[9]=a,f[13]=c,f[2]=l,f[6]=A,f[10]=h,f[14]=u,f[3]=d,f[7]=p,f[11]=m,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Fe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/Hi.setFromMatrixColumn(e,0).length(),s=1/Hi.setFromMatrixColumn(e,1).length(),o=1/Hi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,s=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),A=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){const u=o*A,d=o*h,p=a*A,m=a*h;t[0]=c*A,t[4]=-c*h,t[8]=l,t[1]=d+p*l,t[5]=u-m*l,t[9]=-a*c,t[2]=m-u*l,t[6]=p+d*l,t[10]=o*c}else if(e.order==="YXZ"){const u=c*A,d=c*h,p=l*A,m=l*h;t[0]=u+m*a,t[4]=p*a-d,t[8]=o*l,t[1]=o*h,t[5]=o*A,t[9]=-a,t[2]=d*a-p,t[6]=m+u*a,t[10]=o*c}else if(e.order==="ZXY"){const u=c*A,d=c*h,p=l*A,m=l*h;t[0]=u-m*a,t[4]=-o*h,t[8]=p+d*a,t[1]=d+p*a,t[5]=o*A,t[9]=m-u*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){const u=o*A,d=o*h,p=a*A,m=a*h;t[0]=c*A,t[4]=p*l-d,t[8]=u*l+m,t[1]=c*h,t[5]=m*l+u,t[9]=d*l-p,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){const u=o*c,d=o*l,p=a*c,m=a*l;t[0]=c*A,t[4]=m-u*h,t[8]=p*h+d,t[1]=h,t[5]=o*A,t[9]=-a*A,t[2]=-l*A,t[6]=d*h+p,t[10]=u-m*h}else if(e.order==="XZY"){const u=o*c,d=o*l,p=a*c,m=a*l;t[0]=c*A,t[4]=-h,t[8]=l*A,t[1]=u*h+m,t[5]=o*A,t[9]=d*h-p,t[2]=p*h-d,t[6]=a*A,t[10]=m*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(bf,e,Df)}lookAt(e,t,n){const i=this.elements;return Kt.subVectors(e,t),Kt.lengthSq()===0&&(Kt.z=1),Kt.normalize(),zn.crossVectors(n,Kt),zn.lengthSq()===0&&(Math.abs(n.z)===1?Kt.x+=1e-4:Kt.z+=1e-4,Kt.normalize(),zn.crossVectors(n,Kt)),zn.normalize(),Mr.crossVectors(Kt,zn),i[0]=zn.x,i[4]=Mr.x,i[8]=Kt.x,i[1]=zn.y,i[5]=Mr.y,i[9]=Kt.y,i[2]=zn.z,i[6]=Mr.z,i[10]=Kt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],A=n[1],h=n[5],u=n[9],d=n[13],p=n[2],m=n[6],g=n[10],f=n[14],_=n[3],x=n[7],w=n[11],D=n[15],B=i[0],b=i[4],I=i[8],M=i[12],E=i[1],P=i[5],k=i[9],N=i[13],H=i[2],X=i[6],G=i[10],ie=i[14],z=i[3],ae=i[7],ge=i[11],Me=i[15];return s[0]=o*B+a*E+c*H+l*z,s[4]=o*b+a*P+c*X+l*ae,s[8]=o*I+a*k+c*G+l*ge,s[12]=o*M+a*N+c*ie+l*Me,s[1]=A*B+h*E+u*H+d*z,s[5]=A*b+h*P+u*X+d*ae,s[9]=A*I+h*k+u*G+d*ge,s[13]=A*M+h*N+u*ie+d*Me,s[2]=p*B+m*E+g*H+f*z,s[6]=p*b+m*P+g*X+f*ae,s[10]=p*I+m*k+g*G+f*ge,s[14]=p*M+m*N+g*ie+f*Me,s[3]=_*B+x*E+w*H+D*z,s[7]=_*b+x*P+w*X+D*ae,s[11]=_*I+x*k+w*G+D*ge,s[15]=_*M+x*N+w*ie+D*Me,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],o=e[1],a=e[5],c=e[9],l=e[13],A=e[2],h=e[6],u=e[10],d=e[14],p=e[3],m=e[7],g=e[11],f=e[15];return p*(+s*c*h-i*l*h-s*a*u+n*l*u+i*a*d-n*c*d)+m*(+t*c*d-t*l*u+s*o*u-i*o*d+i*l*A-s*c*A)+g*(+t*l*h-t*a*d-s*o*h+n*o*d+s*a*A-n*l*A)+f*(-i*a*A-t*c*h+t*a*u+i*o*h-n*o*u+n*c*A)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],A=e[8],h=e[9],u=e[10],d=e[11],p=e[12],m=e[13],g=e[14],f=e[15],_=h*g*l-m*u*l+m*c*d-a*g*d-h*c*f+a*u*f,x=p*u*l-A*g*l-p*c*d+o*g*d+A*c*f-o*u*f,w=A*m*l-p*h*l+p*a*d-o*m*d-A*a*f+o*h*f,D=p*h*c-A*m*c-p*a*u+o*m*u+A*a*g-o*h*g,B=t*_+n*x+i*w+s*D;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const b=1/B;return e[0]=_*b,e[1]=(m*u*s-h*g*s-m*i*d+n*g*d+h*i*f-n*u*f)*b,e[2]=(a*g*s-m*c*s+m*i*l-n*g*l-a*i*f+n*c*f)*b,e[3]=(h*c*s-a*u*s-h*i*l+n*u*l+a*i*d-n*c*d)*b,e[4]=x*b,e[5]=(A*g*s-p*u*s+p*i*d-t*g*d-A*i*f+t*u*f)*b,e[6]=(p*c*s-o*g*s-p*i*l+t*g*l+o*i*f-t*c*f)*b,e[7]=(o*u*s-A*c*s+A*i*l-t*u*l-o*i*d+t*c*d)*b,e[8]=w*b,e[9]=(p*h*s-A*m*s-p*n*d+t*m*d+A*n*f-t*h*f)*b,e[10]=(o*m*s-p*a*s+p*n*l-t*m*l-o*n*f+t*a*f)*b,e[11]=(A*a*s-o*h*s-A*n*l+t*h*l+o*n*d-t*a*d)*b,e[12]=D*b,e[13]=(A*m*i-p*h*i+p*n*u-t*m*u-A*n*g+t*h*g)*b,e[14]=(p*a*i-o*m*i-p*n*c+t*m*c+o*n*g-t*a*g)*b,e[15]=(o*h*i-A*a*i+A*n*c-t*h*c-o*n*u+t*a*u)*b,this}scale(e){const t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),s=1-n,o=e.x,a=e.y,c=e.z,l=s*o,A=s*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,A*a+n,A*c-i*o,0,l*c-i*a,A*c+i*o,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,o){return this.set(1,n,s,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,s=t._x,o=t._y,a=t._z,c=t._w,l=s+s,A=o+o,h=a+a,u=s*l,d=s*A,p=s*h,m=o*A,g=o*h,f=a*h,_=c*l,x=c*A,w=c*h,D=n.x,B=n.y,b=n.z;return i[0]=(1-(m+f))*D,i[1]=(d+w)*D,i[2]=(p-x)*D,i[3]=0,i[4]=(d-w)*B,i[5]=(1-(u+f))*B,i[6]=(g+_)*B,i[7]=0,i[8]=(p+x)*b,i[9]=(g-_)*b,i[10]=(1-(u+m))*b,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let s=Hi.set(i[0],i[1],i[2]).length();const o=Hi.set(i[4],i[5],i[6]).length(),a=Hi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],an.copy(this);const l=1/s,A=1/o,h=1/a;return an.elements[0]*=l,an.elements[1]*=l,an.elements[2]*=l,an.elements[4]*=A,an.elements[5]*=A,an.elements[6]*=A,an.elements[8]*=h,an.elements[9]*=h,an.elements[10]*=h,t.setFromRotationMatrix(an),n.x=s,n.y=o,n.z=a,this}makePerspective(e,t,n,i,s,o,a=An){const c=this.elements,l=2*s/(t-e),A=2*s/(n-i),h=(t+e)/(t-e),u=(n+i)/(n-i);let d,p;if(a===An)d=-(o+s)/(o-s),p=-2*o*s/(o-s);else if(a===qs)d=-o/(o-s),p=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=A,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=p,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,o,a=An){const c=this.elements,l=1/(t-e),A=1/(n-i),h=1/(o-s),u=(t+e)*l,d=(n+i)*A;let p,m;if(a===An)p=(o+s)*h,m=-2*h;else if(a===qs)p=s*h,m=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*A,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=m,c[14]=-p,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Hi=new S,an=new Fe,bf=new S(0,0,0),Df=new S(1,1,1),zn=new S,Mr=new S,Kt=new S,Ul=new Fe,Nl=new Yt;class jt{constructor(e=0,t=0,n=0,i=jt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,s=i[0],o=i[4],a=i[8],c=i[1],l=i[5],A=i[9],h=i[2],u=i[6],d=i[10];switch(t){case"XYZ":this._y=Math.asin(Oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-A,d),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Oe(A,-1,1)),Math.abs(A)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(Oe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Oe(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Oe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-A,l),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-A,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ul.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ul,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Nl.setFromEuler(this),this.setFromQuaternion(Nl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}jt.DEFAULT_ORDER="XYZ";class la{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let If=0;const Ol=new S,Gi=new Yt,Cn=new Fe,yr=new S,Es=new S,Pf=new S,Rf=new Yt,Ql=new S(1,0,0),kl=new S(0,1,0),Hl=new S(0,0,1),Gl={type:"added"},Ff={type:"removed"},zi={type:"childadded",child:null},za={type:"childremoved",child:null};class $e extends En{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:If++}),this.uuid=Zt(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=$e.DEFAULT_UP.clone();const e=new S,t=new jt,n=new Yt,i=new S(1,1,1);function s(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Fe},normalMatrix:{value:new Qe}}),this.matrix=new Fe,this.matrixWorld=new Fe,this.matrixAutoUpdate=$e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=$e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new la,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Gi.setFromAxisAngle(e,t),this.quaternion.multiply(Gi),this}rotateOnWorldAxis(e,t){return Gi.setFromAxisAngle(e,t),this.quaternion.premultiply(Gi),this}rotateX(e){return this.rotateOnAxis(Ql,e)}rotateY(e){return this.rotateOnAxis(kl,e)}rotateZ(e){return this.rotateOnAxis(Hl,e)}translateOnAxis(e,t){return Ol.copy(e).applyQuaternion(this.quaternion),this.position.add(Ol.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ql,e)}translateY(e){return this.translateOnAxis(kl,e)}translateZ(e){return this.translateOnAxis(Hl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Cn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?yr.copy(e):yr.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Es.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Cn.lookAt(Es,yr,this.up):Cn.lookAt(yr,Es,this.up),this.quaternion.setFromRotationMatrix(Cn),i&&(Cn.extractRotation(i.matrixWorld),Gi.setFromRotationMatrix(Cn),this.quaternion.premultiply(Gi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Gl),zi.child=e,this.dispatchEvent(zi),zi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ff),za.child=e,this.dispatchEvent(za),za.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Cn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Cn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Cn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Gl),zi.child=e,this.dispatchEvent(zi),zi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Es,e,Pf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Es,Rf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,A=c.length;l<A;l++){const h=c[l];s(e.shapes,h)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(e.materials,this.material[c]));i.material=a}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];i.animations.push(s(e.animations,c))}}if(t){const a=o(e.geometries),c=o(e.materials),l=o(e.textures),A=o(e.images),h=o(e.shapes),u=o(e.skeletons),d=o(e.animations),p=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),A.length>0&&(n.images=A),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){const c=[];for(const l in a){const A=a[l];delete A.metadata,c.push(A)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}$e.DEFAULT_UP=new S(0,1,0);$e.DEFAULT_MATRIX_AUTO_UPDATE=!0;$e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const cn=new S,Sn=new S,Va=new S,Tn=new S,Vi=new S,Wi=new S,zl=new S,Wa=new S,Ya=new S,Ja=new S,Xa=new je,Ka=new je,qa=new je;class Vt{constructor(e=new S,t=new S,n=new S){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),cn.subVectors(e,t),i.cross(cn);const s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){cn.subVectors(i,t),Sn.subVectors(n,t),Va.subVectors(e,t);const o=cn.dot(cn),a=cn.dot(Sn),c=cn.dot(Va),l=Sn.dot(Sn),A=Sn.dot(Va),h=o*l-a*a;if(h===0)return s.set(0,0,0),null;const u=1/h,d=(l*c-a*A)*u,p=(o*A-a*c)*u;return s.set(1-d-p,p,d)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Tn)===null?!1:Tn.x>=0&&Tn.y>=0&&Tn.x+Tn.y<=1}static getInterpolation(e,t,n,i,s,o,a,c){return this.getBarycoord(e,t,n,i,Tn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Tn.x),c.addScaledVector(o,Tn.y),c.addScaledVector(a,Tn.z),c)}static getInterpolatedAttribute(e,t,n,i,s,o){return Xa.setScalar(0),Ka.setScalar(0),qa.setScalar(0),Xa.fromBufferAttribute(e,t),Ka.fromBufferAttribute(e,n),qa.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(Xa,s.x),o.addScaledVector(Ka,s.y),o.addScaledVector(qa,s.z),o}static isFrontFacing(e,t,n,i){return cn.subVectors(n,t),Sn.subVectors(e,t),cn.cross(Sn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return cn.subVectors(this.c,this.b),Sn.subVectors(this.a,this.b),cn.cross(Sn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Vt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Vt.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return Vt.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return Vt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Vt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,s=this.c;let o,a;Vi.subVectors(i,n),Wi.subVectors(s,n),Wa.subVectors(e,n);const c=Vi.dot(Wa),l=Wi.dot(Wa);if(c<=0&&l<=0)return t.copy(n);Ya.subVectors(e,i);const A=Vi.dot(Ya),h=Wi.dot(Ya);if(A>=0&&h<=A)return t.copy(i);const u=c*h-A*l;if(u<=0&&c>=0&&A<=0)return o=c/(c-A),t.copy(n).addScaledVector(Vi,o);Ja.subVectors(e,s);const d=Vi.dot(Ja),p=Wi.dot(Ja);if(p>=0&&d<=p)return t.copy(s);const m=d*l-c*p;if(m<=0&&l>=0&&p<=0)return a=l/(l-p),t.copy(n).addScaledVector(Wi,a);const g=A*p-d*h;if(g<=0&&h-A>=0&&d-p>=0)return zl.subVectors(s,i),a=(h-A)/(h-A+(d-p)),t.copy(i).addScaledVector(zl,a);const f=1/(g+m+u);return o=m*f,a=u*f,t.copy(n).addScaledVector(Vi,o).addScaledVector(Wi,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const iu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vn={h:0,s:0,l:0},Br={h:0,s:0,l:0};function Za(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}class pe{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=zt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Xe.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=Xe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Xe.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=Xe.workingColorSpace){if(e=Zc(e,1),t=Oe(t,0,1),n=Oe(n,0,1),t===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+t):n+t-n*t,o=2*n-s;this.r=Za(o,s,e+1/3),this.g=Za(o,s,e),this.b=Za(o,s,e-1/3)}return Xe.toWorkingColorSpace(this,i),this}setStyle(e,t=zt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=i[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=zt){const n=iu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ln(e.r),this.g=Ln(e.g),this.b=Ln(e.b),this}copyLinearToSRGB(e){return this.r=as(e.r),this.g=as(e.g),this.b=as(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=zt){return Xe.fromWorkingColorSpace(Tt.copy(this),e),Math.round(Oe(Tt.r*255,0,255))*65536+Math.round(Oe(Tt.g*255,0,255))*256+Math.round(Oe(Tt.b*255,0,255))}getHexString(e=zt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Xe.workingColorSpace){Xe.fromWorkingColorSpace(Tt.copy(this),t);const n=Tt.r,i=Tt.g,s=Tt.b,o=Math.max(n,i,s),a=Math.min(n,i,s);let c,l;const A=(a+o)/2;if(a===o)c=0,l=0;else{const h=o-a;switch(l=A<=.5?h/(o+a):h/(2-o-a),o){case n:c=(i-s)/h+(i<s?6:0);break;case i:c=(s-n)/h+2;break;case s:c=(n-i)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=A,e}getRGB(e,t=Xe.workingColorSpace){return Xe.fromWorkingColorSpace(Tt.copy(this),t),e.r=Tt.r,e.g=Tt.g,e.b=Tt.b,e}getStyle(e=zt){Xe.fromWorkingColorSpace(Tt.copy(this),e);const t=Tt.r,n=Tt.g,i=Tt.b;return e!==zt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Vn),this.setHSL(Vn.h+e,Vn.s+t,Vn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Vn),e.getHSL(Br);const n=Qs(Vn.h,Br.h,t),i=Qs(Vn.s,Br.s,t),s=Qs(Vn.l,Br.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Tt=new pe;pe.NAMES=iu;let Lf=0;class It extends En{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Lf++}),this.uuid=Zt(),this.name="",this.type="Material",this.blending=Mi,this.side=Un,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=uo,this.blendDst=fo,this.blendEquation=Xn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new pe(0,0,0),this.blendAlpha=0,this.depthFunc=Si,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Sc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gi,this.stencilZFail=gi,this.stencilZPass=gi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Mi&&(n.blending=this.blending),this.side!==Un&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==uo&&(n.blendSrc=this.blendSrc),this.blendDst!==fo&&(n.blendDst=this.blendDst),this.blendEquation!==Xn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Si&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Sc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==gi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==gi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==gi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){const o=[];for(const a in s){const c=s[a];delete c.metadata,o.push(c)}return o}if(t){const s=i(e.textures),o=i(e.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class jn extends It{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new pe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.combine=or,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const In=Uf();function Uf(){const r=new ArrayBuffer(4),e=new Float32Array(r),t=new Uint32Array(r),n=new Uint32Array(512),i=new Uint32Array(512);for(let c=0;c<256;++c){const l=c-127;l<-27?(n[c]=0,n[c|256]=32768,i[c]=24,i[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,i[c]=-l-1,i[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,i[c]=13,i[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,i[c]=24,i[c|256]=24):(n[c]=31744,n[c|256]=64512,i[c]=13,i[c|256]=13)}const s=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,A=0;for(;!(l&8388608);)l<<=1,A-=8388608;l&=-8388609,A+=947912704,s[c]=l|A}for(let c=1024;c<2048;++c)s[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)o[c]=c<<23;o[31]=1199570944,o[32]=2147483648;for(let c=33;c<63;++c)o[c]=2147483648+(c-32<<23);o[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(a[c]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:s,exponentTable:o,offsetTable:a}}function Gt(r){Math.abs(r)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),r=Oe(r,-65504,65504),In.floatView[0]=r;const e=In.uint32View[0],t=e>>23&511;return In.baseTable[t]+((e&8388607)>>In.shiftTable[t])}function Is(r){const e=r>>10;return In.uint32View[0]=In.mantissaTable[In.offsetTable[e]+(r&1023)]+In.exponentTable[e],In.floatView[0]}const Nf={toHalfFloat:Gt,fromHalfFloat:Is},mt=new S,Cr=new q;let Of=0;class tt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Of++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ks,this.updateRanges=[],this.gpuType=Wt,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Cr.fromBufferAttribute(this,t),Cr.applyMatrix3(e),this.setXY(t,Cr.x,Cr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)mt.fromBufferAttribute(this,t),mt.applyMatrix3(e),this.setXYZ(t,mt.x,mt.y,mt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)mt.fromBufferAttribute(this,t),mt.applyMatrix4(e),this.setXYZ(t,mt.x,mt.y,mt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)mt.fromBufferAttribute(this,t),mt.applyNormalMatrix(e),this.setXYZ(t,mt.x,mt.y,mt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)mt.fromBufferAttribute(this,t),mt.transformDirection(e),this.setXYZ(t,mt.x,mt.y,mt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Lt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Ge(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Lt(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ge(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Lt(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ge(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Lt(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ge(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Lt(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ge(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array),i=Ge(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array),i=Ge(i,this.array),s=Ge(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ks&&(e.usage=this.usage),e}}class Qf extends tt{constructor(e,t,n){super(new Int8Array(e),t,n)}}class kf extends tt{constructor(e,t,n){super(new Uint8Array(e),t,n)}}class Hf extends tt{constructor(e,t,n){super(new Uint8ClampedArray(e),t,n)}}class Gf extends tt{constructor(e,t,n){super(new Int16Array(e),t,n)}}class jc extends tt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class zf extends tt{constructor(e,t,n){super(new Int32Array(e),t,n)}}class $c extends tt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Vf extends tt{constructor(e,t,n){super(new Uint16Array(e),t,n),this.isFloat16BufferAttribute=!0}getX(e){let t=Is(this.array[e*this.itemSize]);return this.normalized&&(t=Lt(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ge(t,this.array)),this.array[e*this.itemSize]=Gt(t),this}getY(e){let t=Is(this.array[e*this.itemSize+1]);return this.normalized&&(t=Lt(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ge(t,this.array)),this.array[e*this.itemSize+1]=Gt(t),this}getZ(e){let t=Is(this.array[e*this.itemSize+2]);return this.normalized&&(t=Lt(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ge(t,this.array)),this.array[e*this.itemSize+2]=Gt(t),this}getW(e){let t=Is(this.array[e*this.itemSize+3]);return this.normalized&&(t=Lt(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ge(t,this.array)),this.array[e*this.itemSize+3]=Gt(t),this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array)),this.array[e+0]=Gt(t),this.array[e+1]=Gt(n),this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array),i=Ge(i,this.array)),this.array[e+0]=Gt(t),this.array[e+1]=Gt(n),this.array[e+2]=Gt(i),this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array),i=Ge(i,this.array),s=Ge(s,this.array)),this.array[e+0]=Gt(t),this.array[e+1]=Gt(n),this.array[e+2]=Gt(i),this.array[e+3]=Gt(s),this}}class Be extends tt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Wf=0;const tn=new Fe,ja=new $e,Yi=new S,qt=new Ot,vs=new Ot,vt=new S;class ke extends En{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wf++}),this.uuid=Zt(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(eu(e)?$c:jc)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new Qe().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return tn.makeRotationFromQuaternion(e),this.applyMatrix4(tn),this}rotateX(e){return tn.makeRotationX(e),this.applyMatrix4(tn),this}rotateY(e){return tn.makeRotationY(e),this.applyMatrix4(tn),this}rotateZ(e){return tn.makeRotationZ(e),this.applyMatrix4(tn),this}translate(e,t,n){return tn.makeTranslation(e,t,n),this.applyMatrix4(tn),this}scale(e,t,n){return tn.makeScale(e,t,n),this.applyMatrix4(tn),this}lookAt(e){return ja.lookAt(e),ja.updateMatrix(),this.applyMatrix4(ja.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Yi).negate(),this.translate(Yi.x,Yi.y,Yi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let i=0,s=e.length;i<s;i++){const o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Be(n,3))}else{const n=Math.min(e.length,t.count);for(let i=0;i<n;i++){const s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ot);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new S(-1/0,-1/0,-1/0),new S(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const s=t[n];qt.setFromBufferAttribute(s),this.morphTargetsRelative?(vt.addVectors(this.boundingBox.min,qt.min),this.boundingBox.expandByPoint(vt),vt.addVectors(this.boundingBox.max,qt.max),this.boundingBox.expandByPoint(vt)):(this.boundingBox.expandByPoint(qt.min),this.boundingBox.expandByPoint(qt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Dt);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new S,1/0);return}if(e){const n=this.boundingSphere.center;if(qt.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){const a=t[s];vs.setFromBufferAttribute(a),this.morphTargetsRelative?(vt.addVectors(qt.min,vs.min),qt.expandByPoint(vt),vt.addVectors(qt.max,vs.max),qt.expandByPoint(vt)):(qt.expandByPoint(vs.min),qt.expandByPoint(vs.max))}qt.getCenter(n);let i=0;for(let s=0,o=e.count;s<o;s++)vt.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(vt));if(t)for(let s=0,o=t.length;s<o;s++){const a=t[s],c=this.morphTargetsRelative;for(let l=0,A=a.count;l<A;l++)vt.fromBufferAttribute(a,l),c&&(Yi.fromBufferAttribute(e,l),vt.add(Yi)),i=Math.max(i,n.distanceToSquared(vt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new tt(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],c=[];for(let I=0;I<n.count;I++)a[I]=new S,c[I]=new S;const l=new S,A=new S,h=new S,u=new q,d=new q,p=new q,m=new S,g=new S;function f(I,M,E){l.fromBufferAttribute(n,I),A.fromBufferAttribute(n,M),h.fromBufferAttribute(n,E),u.fromBufferAttribute(s,I),d.fromBufferAttribute(s,M),p.fromBufferAttribute(s,E),A.sub(l),h.sub(l),d.sub(u),p.sub(u);const P=1/(d.x*p.y-p.x*d.y);isFinite(P)&&(m.copy(A).multiplyScalar(p.y).addScaledVector(h,-d.y).multiplyScalar(P),g.copy(h).multiplyScalar(d.x).addScaledVector(A,-p.x).multiplyScalar(P),a[I].add(m),a[M].add(m),a[E].add(m),c[I].add(g),c[M].add(g),c[E].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let I=0,M=_.length;I<M;++I){const E=_[I],P=E.start,k=E.count;for(let N=P,H=P+k;N<H;N+=3)f(e.getX(N+0),e.getX(N+1),e.getX(N+2))}const x=new S,w=new S,D=new S,B=new S;function b(I){D.fromBufferAttribute(i,I),B.copy(D);const M=a[I];x.copy(M),x.sub(D.multiplyScalar(D.dot(M))).normalize(),w.crossVectors(B,M);const P=w.dot(c[I])<0?-1:1;o.setXYZW(I,x.x,x.y,x.z,P)}for(let I=0,M=_.length;I<M;++I){const E=_[I],P=E.start,k=E.count;for(let N=P,H=P+k;N<H;N+=3)b(e.getX(N+0)),b(e.getX(N+1)),b(e.getX(N+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new tt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);const i=new S,s=new S,o=new S,a=new S,c=new S,l=new S,A=new S,h=new S;if(e)for(let u=0,d=e.count;u<d;u+=3){const p=e.getX(u+0),m=e.getX(u+1),g=e.getX(u+2);i.fromBufferAttribute(t,p),s.fromBufferAttribute(t,m),o.fromBufferAttribute(t,g),A.subVectors(o,s),h.subVectors(i,s),A.cross(h),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,g),a.add(A),c.add(A),l.add(A),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let u=0,d=t.count;u<d;u+=3)i.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),A.subVectors(o,s),h.subVectors(i,s),A.cross(h),n.setXYZ(u+0,A.x,A.y,A.z),n.setXYZ(u+1,A.x,A.y,A.z),n.setXYZ(u+2,A.x,A.y,A.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)vt.fromBufferAttribute(e,t),vt.normalize(),e.setXYZ(t,vt.x,vt.y,vt.z)}toNonIndexed(){function e(a,c){const l=a.array,A=a.itemSize,h=a.normalized,u=new l.constructor(c.length*A);let d=0,p=0;for(let m=0,g=c.length;m<g;m++){a.isInterleavedBufferAttribute?d=c[m]*a.data.stride+a.offset:d=c[m]*A;for(let f=0;f<A;f++)u[p++]=l[d++]}return new tt(u,A,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new ke,n=this.index.array,i=this.attributes;for(const a in i){const c=i[a],l=e(c,n);t.setAttribute(a,l)}const s=this.morphAttributes;for(const a in s){const c=[],l=s[a];for(let A=0,h=l.length;A<h;A++){const u=l[A],d=e(u,n);c.push(d)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const i={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],A=[];for(let h=0,u=l.length;h<u;h++){const d=l[h];A.push(d.toJSON(e.data))}A.length>0&&(i[c]=A,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const i=e.attributes;for(const l in i){const A=i[l];this.setAttribute(l,A.clone(t))}const s=e.morphAttributes;for(const l in s){const A=[],h=s[l];for(let u=0,d=h.length;u<d;u++)A.push(h[u].clone(t));this.morphAttributes[l]=A}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let l=0,A=o.length;l<A;l++){const h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Vl=new Fe,ri=new fs,Sr=new Dt,Wl=new S,Tr=new S,br=new S,Dr=new S,$a=new S,Ir=new S,Yl=new S,Pr=new S;class wt extends $e{constructor(e=new ke,t=new jn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const a=this.morphTargetInfluences;if(s&&a){Ir.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const A=a[c],h=s[c];A!==0&&($a.fromBufferAttribute(h,e),o?Ir.addScaledVector($a,A):Ir.addScaledVector($a.sub(t),A))}t.add(Ir)}return t}raycast(e,t){const n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Sr.copy(n.boundingSphere),Sr.applyMatrix4(s),ri.copy(e.ray).recast(e.near),!(Sr.containsPoint(ri.origin)===!1&&(ri.intersectSphere(Sr,Wl)===null||ri.origin.distanceToSquared(Wl)>(e.far-e.near)**2))&&(Vl.copy(s).invert(),ri.copy(e.ray).applyMatrix4(Vl),!(n.boundingBox!==null&&ri.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ri)))}_computeIntersections(e,t,n){let i;const s=this.geometry,o=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,A=s.attributes.uv1,h=s.attributes.normal,u=s.groups,d=s.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,m=u.length;p<m;p++){const g=u[p],f=o[g.materialIndex],_=Math.max(g.start,d.start),x=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let w=_,D=x;w<D;w+=3){const B=a.getX(w),b=a.getX(w+1),I=a.getX(w+2);i=Rr(this,f,e,n,l,A,h,B,b,I),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{const p=Math.max(0,d.start),m=Math.min(a.count,d.start+d.count);for(let g=p,f=m;g<f;g+=3){const _=a.getX(g),x=a.getX(g+1),w=a.getX(g+2);i=Rr(this,o,e,n,l,A,h,_,x,w),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,m=u.length;p<m;p++){const g=u[p],f=o[g.materialIndex],_=Math.max(g.start,d.start),x=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let w=_,D=x;w<D;w+=3){const B=w,b=w+1,I=w+2;i=Rr(this,f,e,n,l,A,h,B,b,I),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{const p=Math.max(0,d.start),m=Math.min(c.count,d.start+d.count);for(let g=p,f=m;g<f;g+=3){const _=g,x=g+1,w=g+2;i=Rr(this,o,e,n,l,A,h,_,x,w),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}}}function Yf(r,e,t,n,i,s,o,a){let c;if(e.side===Nt?c=n.intersectTriangle(o,s,i,!0,a):c=n.intersectTriangle(i,s,o,e.side===Un,a),c===null)return null;Pr.copy(a),Pr.applyMatrix4(r.matrixWorld);const l=t.ray.origin.distanceTo(Pr);return l<t.near||l>t.far?null:{distance:l,point:Pr.clone(),object:r}}function Rr(r,e,t,n,i,s,o,a,c,l){r.getVertexPosition(a,Tr),r.getVertexPosition(c,br),r.getVertexPosition(l,Dr);const A=Yf(r,e,t,n,Tr,br,Dr,Yl);if(A){const h=new S;Vt.getBarycoord(Yl,Tr,br,Dr,h),i&&(A.uv=Vt.getInterpolatedAttribute(i,a,c,l,h,new q)),s&&(A.uv1=Vt.getInterpolatedAttribute(s,a,c,l,h,new q)),o&&(A.normal=Vt.getInterpolatedAttribute(o,a,c,l,h,new S),A.normal.dot(n.direction)>0&&A.normal.multiplyScalar(-1));const u={a,b:c,c:l,normal:new S,materialIndex:0};Vt.getNormal(Tr,br,Dr,u.normal),A.face=u,A.barycoord=h}return A}class Ri extends ke{constructor(e=1,t=1,n=1,i=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:o};const a=this;i=Math.floor(i),s=Math.floor(s),o=Math.floor(o);const c=[],l=[],A=[],h=[];let u=0,d=0;p("z","y","x",-1,-1,n,t,e,o,s,0),p("z","y","x",1,-1,n,t,-e,o,s,1),p("x","z","y",1,1,e,n,t,i,o,2),p("x","z","y",1,-1,e,n,-t,i,o,3),p("x","y","z",1,-1,e,t,n,i,s,4),p("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(c),this.setAttribute("position",new Be(l,3)),this.setAttribute("normal",new Be(A,3)),this.setAttribute("uv",new Be(h,2));function p(m,g,f,_,x,w,D,B,b,I,M){const E=w/b,P=D/I,k=w/2,N=D/2,H=B/2,X=b+1,G=I+1;let ie=0,z=0;const ae=new S;for(let ge=0;ge<G;ge++){const Me=ge*P-N;for(let He=0;He<X;He++){const it=He*E-k;ae[m]=it*_,ae[g]=Me*x,ae[f]=H,l.push(ae.x,ae.y,ae.z),ae[m]=0,ae[g]=0,ae[f]=B>0?1:-1,A.push(ae.x,ae.y,ae.z),h.push(He/b),h.push(1-ge/I),ie+=1}}for(let ge=0;ge<I;ge++)for(let Me=0;Me<b;Me++){const He=u+Me+X*ge,it=u+Me+X*(ge+1),J=u+(Me+1)+X*(ge+1),re=u+(Me+1)+X*ge;c.push(He,it,re),c.push(it,J,re),z+=6}a.addGroup(d,z,M),d+=z,u+=ie}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ri(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function As(r){const e={};for(const t in r){e[t]={};for(const n in r[t]){const i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Ft(r){const e={};for(let t=0;t<r.length;t++){const n=As(r[t]);for(const i in n)e[i]=n[i]}return e}function Jf(r){const e=[];for(let t=0;t<r.length;t++)e.push(r[t].clone());return e}function su(r){const e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Xe.workingColorSpace}const ru={clone:As,merge:Ft};var Xf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Kf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class hn extends It{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Xf,this.fragmentShader=Kf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=As(e.uniforms),this.uniformsGroups=Jf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const o=this.uniforms[i].value;o&&o.isTexture?t.uniforms[i]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[i]={type:"m4",value:o.toArray()}:t.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Aa extends $e{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Fe,this.projectionMatrix=new Fe,this.projectionMatrixInverse=new Fe,this.coordinateSystem=An}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Wn=new S,Jl=new q,Xl=new q;class yt extends Aa{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=ls*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Bi*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ls*2*Math.atan(Math.tan(Bi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Wn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Wn.x,Wn.y).multiplyScalar(-e/Wn.z),Wn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Wn.x,Wn.y).multiplyScalar(-e/Wn.z)}getViewSize(e,t){return this.getViewBounds(e,Jl,Xl),t.subVectors(Xl,Jl)}setViewOffset(e,t,n,i,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Bi*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;s+=o.offsetX*i/c,t-=o.offsetY*n/l,i*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Ji=-90,Xi=1;class ou extends $e{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new yt(Ji,Xi,e,t);i.layers=this.layers,this.add(i);const s=new yt(Ji,Xi,e,t);s.layers=this.layers,this.add(s);const o=new yt(Ji,Xi,e,t);o.layers=this.layers,this.add(o);const a=new yt(Ji,Xi,e,t);a.layers=this.layers,this.add(a);const c=new yt(Ji,Xi,e,t);c.layers=this.layers,this.add(c);const l=new yt(Ji,Xi,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,s,o,a,c]=t;for(const l of t)this.remove(l);if(e===An)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===qs)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,o,a,c,l,A]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;const m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,s),e.setRenderTarget(n,1,i),e.render(t,o),e.setRenderTarget(n,2,i),e.render(t,a),e.setRenderTarget(n,3,i),e.render(t,c),e.setRenderTarget(n,4,i),e.render(t,l),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,i),e.render(t,A),e.setRenderTarget(h,u,d),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class lr extends ft{constructor(e,t,n,i,s,o,a,c,l,A){e=e!==void 0?e:[],t=t!==void 0?t:Nn,super(e,t,n,i,s,o,a,c,l,A),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class au extends _n{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new lr(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:xt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Ri(5,5,5),s=new hn({name:"CubemapFromEquirect",uniforms:As(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Nt,blending:Rn});s.uniforms.tEquirect.value=t;const o=new wt(i,s),a=t.minFilter;return t.minFilter===gn&&(t.minFilter=xt),new ou(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,i){const s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(s)}}class ss extends $e{constructor(){super(),this.isGroup=!0,this.type="Group"}}const qf={type:"move"};class Ao{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ss,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ss,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new S,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new S),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ss,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new S,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new S),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,s=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(const m of e.hand.values()){const g=t.getJointPose(m,n),f=this._getHandJoint(l,m);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}const A=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=A.position.distanceTo(h.position),d=.02,p=.005;l.inputState.pinching&&u>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(qf)))}return a!==null&&(a.visible=i!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new ss;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class ha{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new pe(e),this.density=t}clone(){return new ha(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class ua{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new pe(e),this.near=t,this.far=n}clone(){return new ua(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class cu extends $e{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new jt,this.environmentIntensity=1,this.environmentRotation=new jt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class da{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ks,this.updateRanges=[],this.version=0,this.uuid=Zt()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,s=this.stride;i<s;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Zt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Zt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Rt=new S;class Ii{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix4(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyNormalMatrix(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.transformDirection(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Lt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Ge(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Ge(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Ge(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Ge(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Ge(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Lt(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Lt(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Lt(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Lt(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array),i=Ge(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Ge(t,this.array),n=Ge(n,this.array),i=Ge(i,this.array),s=Ge(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return new tt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Ii(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class el extends It{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new pe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Ki;const Ms=new S,qi=new S,Zi=new S,ji=new q,ys=new q,lu=new Fe,Fr=new S,Bs=new S,Lr=new S,Kl=new q,ec=new q,ql=new q;class Au extends $e{constructor(e=new el){if(super(),this.isSprite=!0,this.type="Sprite",Ki===void 0){Ki=new ke;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new da(t,5);Ki.setIndex([0,1,2,0,2,3]),Ki.setAttribute("position",new Ii(n,3,0,!1)),Ki.setAttribute("uv",new Ii(n,2,3,!1))}this.geometry=Ki,this.material=e,this.center=new q(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),qi.setFromMatrixScale(this.matrixWorld),lu.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Zi.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&qi.multiplyScalar(-Zi.z);const n=this.material.rotation;let i,s;n!==0&&(s=Math.cos(n),i=Math.sin(n));const o=this.center;Ur(Fr.set(-.5,-.5,0),Zi,o,qi,i,s),Ur(Bs.set(.5,-.5,0),Zi,o,qi,i,s),Ur(Lr.set(.5,.5,0),Zi,o,qi,i,s),Kl.set(0,0),ec.set(1,0),ql.set(1,1);let a=e.ray.intersectTriangle(Fr,Bs,Lr,!1,Ms);if(a===null&&(Ur(Bs.set(-.5,.5,0),Zi,o,qi,i,s),ec.set(0,1),a=e.ray.intersectTriangle(Fr,Lr,Bs,!1,Ms),a===null))return;const c=e.ray.origin.distanceTo(Ms);c<e.near||c>e.far||t.push({distance:c,point:Ms.clone(),uv:Vt.getInterpolation(Ms,Fr,Bs,Lr,Kl,ec,ql,new q),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function Ur(r,e,t,n,i,s){ji.subVectors(r,t).addScalar(.5).multiply(n),i!==void 0?(ys.x=s*ji.x-i*ji.y,ys.y=i*ji.x+s*ji.y):ys.copy(ji),r.copy(e),r.x+=ys.x,r.y+=ys.y,r.applyMatrix4(lu)}const Nr=new S,Zl=new S;class hu extends $e{constructor(){super(),this._currentLevel=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]},isLOD:{value:!0}}),this.autoUpdate=!0}copy(e){super.copy(e,!1);const t=e.levels;for(let n=0,i=t.length;n<i;n++){const s=t[n];this.addLevel(s.object.clone(),s.distance,s.hysteresis)}return this.autoUpdate=e.autoUpdate,this}addLevel(e,t=0,n=0){t=Math.abs(t);const i=this.levels;let s;for(s=0;s<i.length&&!(t<i[s].distance);s++);return i.splice(s,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){const t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){const i=t.splice(n,1);return this.remove(i[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getObjectForDistance(e){const t=this.levels;if(t.length>0){let n,i;for(n=1,i=t.length;n<i;n++){let s=t[n].distance;if(t[n].object.visible&&(s-=s*t[n].hysteresis),e<s)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){Nr.setFromMatrixPosition(this.matrixWorld);const i=e.ray.origin.distanceTo(Nr);this.getObjectForDistance(i).raycast(e,t)}}update(e){const t=this.levels;if(t.length>1){Nr.setFromMatrixPosition(e.matrixWorld),Zl.setFromMatrixPosition(this.matrixWorld);const n=Nr.distanceTo(Zl)/e.zoom;t[0].object.visible=!0;let i,s;for(i=1,s=t.length;i<s;i++){let o=t[i].distance;if(t[i].object.visible&&(o-=o*t[i].hysteresis),n>=o)t[i-1].object.visible=!1,t[i].object.visible=!0;else break}for(this._currentLevel=i-1;i<s;i++)t[i].object.visible=!1}}toJSON(e){const t=super.toJSON(e);this.autoUpdate===!1&&(t.object.autoUpdate=!1),t.object.levels=[];const n=this.levels;for(let i=0,s=n.length;i<s;i++){const o=n[i];t.object.levels.push({object:o.object.uuid,distance:o.distance,hysteresis:o.hysteresis})}return t}}const jl=new S,$l=new je,eA=new je,Zf=new S,tA=new Fe,Or=new S,tc=new Dt,nA=new Fe,nc=new fs;class uu extends wt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Cc,this.bindMatrix=new Fe,this.bindMatrixInverse=new Fe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Ot),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Or),this.boundingBox.expandByPoint(Or)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Dt),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Or),this.boundingSphere.expandByPoint(Or)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),tc.copy(this.boundingSphere),tc.applyMatrix4(i),e.ray.intersectsSphere(tc)!==!1&&(nA.copy(i).invert(),nc.copy(e.ray).applyMatrix4(nA),!(this.boundingBox!==null&&nc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,nc)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new je,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);const s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Cc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===kh?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,i=this.geometry;$l.fromBufferAttribute(i.attributes.skinIndex,e),eA.fromBufferAttribute(i.attributes.skinWeight,e),jl.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){const o=eA.getComponent(s);if(o!==0){const a=$l.getComponent(s);tA.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Zf.copy(jl).applyMatrix4(tA),o)}}return t.applyMatrix4(this.bindMatrixInverse)}}class tl extends $e{constructor(){super(),this.isBone=!0,this.type="Bone"}}class mn extends ft{constructor(e=null,t=1,n=1,i,s,o,a,c,l=Bt,A=Bt,h,u){super(null,o,a,c,l,A,i,s,h,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const iA=new Fe,jf=new Fe;class fa{constructor(e=[],t=[]){this.uuid=Zt(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Fe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new Fe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,o=e.length;s<o;s++){const a=e[s]?e[s].matrixWorld:jf;iA.multiplyMatrices(a,t[s]),iA.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new fa(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new mn(t,e,e,Ut,Wt);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){const s=e.bones[n];let o=t[s];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),o=new tl),this.bones.push(o),this.boneInverses.push(new Fe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){const o=t[i];e.bones.push(o.uuid);const a=n[i];e.boneInverses.push(a.toArray())}return e}}class hs extends tt{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const $i=new Fe,sA=new Fe,Qr=[],rA=new Ot,$f=new Fe,Cs=new wt,Ss=new Dt;class du extends wt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new hs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,$f)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ot),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,$i),rA.copy(e.boundingBox).applyMatrix4($i),this.boundingBox.union(rA)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Dt),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,$i),Ss.copy(e.boundingSphere).applyMatrix4($i),this.boundingSphere.union(Ss)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,o=e*s+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(e,t){const n=this.matrixWorld,i=this.count;if(Cs.geometry=this.geometry,Cs.material=this.material,Cs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ss.copy(this.boundingSphere),Ss.applyMatrix4(n),e.ray.intersectsSphere(Ss)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,$i),sA.multiplyMatrices(n,$i),Cs.matrixWorld=sA,Cs.raycast(e,Qr);for(let o=0,a=Qr.length;o<a;o++){const c=Qr[o];c.instanceId=s,c.object=this,t.push(c)}Qr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new hs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new mn(new Float32Array(i*this.count),i,this.count,ia,Wt));const s=this.morphTexture.source.data.data;let o=0;for(let l=0;l<n.length;l++)o+=n[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=i*e;s[c]=a,s.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}const ic=new S,ep=new S,tp=new Qe;class Jn{constructor(e=new S(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=ic.subVectors(n,t).cross(ep.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(ic),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||tp.getNormalMatrix(e),i=this.coplanarPoint(ic).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const oi=new Dt,kr=new S;class Ar{constructor(e=new Jn,t=new Jn,n=new Jn,i=new Jn,s=new Jn,o=new Jn){this.planes=[e,t,n,i,s,o]}set(e,t,n,i,s,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(s),a[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=An){const n=this.planes,i=e.elements,s=i[0],o=i[1],a=i[2],c=i[3],l=i[4],A=i[5],h=i[6],u=i[7],d=i[8],p=i[9],m=i[10],g=i[11],f=i[12],_=i[13],x=i[14],w=i[15];if(n[0].setComponents(c-s,u-l,g-d,w-f).normalize(),n[1].setComponents(c+s,u+l,g+d,w+f).normalize(),n[2].setComponents(c+o,u+A,g+p,w+_).normalize(),n[3].setComponents(c-o,u-A,g-p,w-_).normalize(),n[4].setComponents(c-a,u-h,g-m,w-x).normalize(),t===An)n[5].setComponents(c+a,u+h,g+m,w+x).normalize();else if(t===qs)n[5].setComponents(a,h,m,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),oi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),oi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(oi)}intersectsSprite(e){return oi.center.set(0,0,0),oi.radius=.7071067811865476,oi.applyMatrix4(e.matrixWorld),this.intersectsSphere(oi)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(kr.x=i.normal.x>0?e.max.x:e.min.x,kr.y=i.normal.y>0?e.max.y:e.min.y,kr.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(kr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function sc(r,e){return r-e}function np(r,e){return r.z-e.z}function ip(r,e){return e.z-r.z}class sp{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,n,i){const s=this.pool,o=this.list;this.index>=s.length&&s.push({start:-1,count:-1,z:-1,index:-1});const a=s[this.index];o.push(a),this.index++,a.start=e,a.count=t,a.z=n,a.index=i}reset(){this.list.length=0,this.index=0}}const Ht=new Fe,rp=new pe(1,1,1),rc=new Ar,Hr=new Ot,ai=new Dt,Ts=new S,oA=new S,op=new S,oc=new sp,bt=new wt,Gr=[];function ap(r,e,t=0){const n=e.itemSize;if(r.isInterleavedBufferAttribute||r.array.constructor!==e.array.constructor){const i=r.count;for(let s=0;s<i;s++)for(let o=0;o<n;o++)e.setComponent(s+t,o,r.getComponent(s,o))}else e.array.set(r.array,t*n);e.needsUpdate=!0}function ci(r,e){if(r.constructor!==e.constructor){const t=Math.min(r.length,e.length);for(let n=0;n<t;n++)e[n]=r[n]}else{const t=Math.min(r.length,e.length);e.set(new r.constructor(r.buffer,0,t))}}class fu extends wt{get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}constructor(e,t,n=t*2,i){super(new ke,i),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawInstances=null,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4),n=new mn(t,e,e,Ut,Wt);this._matricesTexture=n}_initIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);const t=new Uint32Array(e*e),n=new mn(t,e,e,ar,On);this._indirectTexture=n}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);const t=new Float32Array(e*e*4).fill(1),n=new mn(t,e,e,Ut,Wt);n.colorSpace=Xe.workingColorSpace,this._colorsTexture=n}_initializeGeometry(e){const t=this.geometry,n=this._maxVertexCount,i=this._maxIndexCount;if(this._geometryInitialized===!1){for(const s in e.attributes){const o=e.getAttribute(s),{array:a,itemSize:c,normalized:l}=o,A=new a.constructor(n*c),h=new tt(A,c,l);t.setAttribute(s,h)}if(e.getIndex()!==null){const s=n>65535?new Uint32Array(i):new Uint16Array(i);t.setIndex(new tt(s,1))}this._geometryInitialized=!0}}_validateGeometry(e){const t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(const n in t.attributes){if(!e.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);const i=e.getAttribute(n),s=t.getAttribute(n);if(i.itemSize!==s.itemSize||i.normalized!==s.normalized)throw new Error("THREE.BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}validateInstanceId(e){const t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){const t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ot);const e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let n=0,i=t.length;n<i;n++){if(t[n].active===!1)continue;const s=t[n].geometryIndex;this.getMatrixAt(n,Ht),this.getBoundingBoxAt(s,Hr).applyMatrix4(Ht),e.union(Hr)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Dt);const e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let n=0,i=t.length;n<i;n++){if(t[n].active===!1)continue;const s=t[n].geometryIndex;this.getMatrixAt(n,Ht),this.getBoundingSphereAt(s,ai).applyMatrix4(Ht),e.union(ai)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");const n={visible:!0,active:!0,geometryIndex:e};let i=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(sc),i=this._availableInstanceIds.shift(),this._instanceInfo[i]=n):(i=this._instanceInfo.length,this._instanceInfo.push(n));const s=this._matricesTexture;Ht.identity().toArray(s.image.data,i*16),s.needsUpdate=!0;const o=this._colorsTexture;return o&&(rp.toArray(o.image.data,i*4),o.needsUpdate=!0),this._visibilityChanged=!0,i}addGeometry(e,t=-1,n=-1){this._initializeGeometry(e),this._validateGeometry(e);const i={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},s=this._geometryInfo;i.vertexStart=this._nextVertexStart,i.reservedVertexCount=t===-1?e.getAttribute("position").count:t;const o=e.getIndex();if(o!==null&&(i.indexStart=this._nextIndexStart,i.reservedIndexCount=n===-1?o.count:n),i.indexStart!==-1&&i.indexStart+i.reservedIndexCount>this._maxIndexCount||i.vertexStart+i.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let c;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(sc),c=this._availableGeometryIds.shift(),s[c]=i):(c=this._geometryCount,this._geometryCount++,s.push(i)),this.setGeometryAt(c,e),this._nextIndexStart=i.indexStart+i.reservedIndexCount,this._nextVertexStart=i.vertexStart+i.reservedVertexCount,c}setGeometryAt(e,t){if(e>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(t);const n=this.geometry,i=n.getIndex()!==null,s=n.getIndex(),o=t.getIndex(),a=this._geometryInfo[e];if(i&&o.count>a.reservedIndexCount||t.attributes.position.count>a.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");const c=a.vertexStart,l=a.reservedVertexCount;a.vertexCount=t.getAttribute("position").count;for(const A in n.attributes){const h=t.getAttribute(A),u=n.getAttribute(A);ap(h,u,c);const d=h.itemSize;for(let p=h.count,m=l;p<m;p++){const g=c+p;for(let f=0;f<d;f++)u.setComponent(g,f,0)}u.needsUpdate=!0,u.addUpdateRange(c*d,l*d)}if(i){const A=a.indexStart,h=a.reservedIndexCount;a.indexCount=t.getIndex().count;for(let u=0;u<o.count;u++)s.setX(A+u,c+o.getX(u));for(let u=o.count,d=h;u<d;u++)s.setX(A+u,c);s.needsUpdate=!0,s.addUpdateRange(A,a.reservedIndexCount)}return a.start=i?a.indexStart:a.vertexStart,a.count=i?a.indexCount:a.vertexCount,a.boundingBox=null,t.boundingBox!==null&&(a.boundingBox=t.boundingBox.clone()),a.boundingSphere=null,t.boundingSphere!==null&&(a.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){const t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;const n=this._instanceInfo;for(let i=0,s=n.length;i<s;i++)n[i].active&&n[i].geometryIndex===e&&this.deleteInstance(i);return t[e].active=!1,this._availableGeometryIds.push(e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,this._availableInstanceIds.push(e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0;const n=this._geometryInfo,i=n.map((o,a)=>a).sort((o,a)=>n[o].vertexStart-n[a].vertexStart),s=this.geometry;for(let o=0,a=n.length;o<a;o++){const c=i[o],l=n[c];if(l.active!==!1){if(s.index!==null){if(l.indexStart!==t){const{indexStart:A,vertexStart:h,reservedIndexCount:u}=l,d=s.index,p=d.array,m=e-h;for(let g=A;g<A+u;g++)p[g]=p[g]+m;d.array.copyWithin(t,A,A+u),d.addUpdateRange(t,u),l.indexStart=t}t+=l.reservedIndexCount}if(l.vertexStart!==e){const{vertexStart:A,reservedVertexCount:h}=l,u=s.attributes;for(const d in u){const p=u[d],{array:m,itemSize:g}=p;m.copyWithin(e*g,A*g,(A+h)*g),p.addUpdateRange(e*g,h*g)}l.vertexStart=e}e+=l.reservedVertexCount,l.start=s.index?l.indexStart:l.vertexStart,this._nextIndexStart=s.index?l.indexStart+l.reservedIndexCount:0,this._nextVertexStart=l.vertexStart+l.reservedVertexCount}}return this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;const n=this.geometry,i=this._geometryInfo[e];if(i.boundingBox===null){const s=new Ot,o=n.index,a=n.attributes.position;for(let c=i.start,l=i.start+i.count;c<l;c++){let A=c;o&&(A=o.getX(A)),s.expandByPoint(Ts.fromBufferAttribute(a,A))}i.boundingBox=s}return t.copy(i.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;const n=this.geometry,i=this._geometryInfo[e];if(i.boundingSphere===null){const s=new Dt;this.getBoundingBoxAt(e,Hr),Hr.getCenter(s.center);const o=n.index,a=n.attributes.position;let c=0;for(let l=i.start,A=i.start+i.count;l<A;l++){let h=l;o&&(h=o.getX(h)),Ts.fromBufferAttribute(a,h),c=Math.max(c,s.center.distanceToSquared(Ts))}s.radius=Math.sqrt(c),i.boundingSphere=s}return t.copy(i.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);const n=this._matricesTexture,i=this._matricesTexture.image.data;return t.toArray(i,e*16),n.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t?this:(this._instanceInfo[e].visible=t,this._visibilityChanged=!0,this)}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);const n=this._geometryInfo[e];return t.vertexStart=n.vertexStart,t.vertexCount=n.vertexCount,t.reservedVertexCount=n.reservedVertexCount,t.indexStart=n.indexStart,t.indexCount=n.indexCount,t.reservedIndexCount=n.reservedIndexCount,t.start=n.start,t.count=n.count,t}setInstanceCount(e){const t=this._availableInstanceIds,n=this._instanceInfo;for(t.sort(sc);t[t.length-1]===n.length;)n.pop(),t.pop();if(e<n.length)throw new Error(`BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);const i=new Int32Array(e),s=new Int32Array(e);ci(this._multiDrawCounts,i),ci(this._multiDrawStarts,s),this._multiDrawCounts=i,this._multiDrawStarts=s,this._maxInstanceCount=e;const o=this._indirectTexture,a=this._matricesTexture,c=this._colorsTexture;o.dispose(),this._initIndirectTexture(),ci(o.image.data,this._indirectTexture.image.data),a.dispose(),this._initMatricesTexture(),ci(a.image.data,this._matricesTexture.image.data),c&&(c.dispose(),this._initColorsTexture(),ci(c.image.data,this._colorsTexture.image.data))}setGeometrySize(e,t){const n=[...this._geometryInfo].filter(a=>a.active);if(Math.max(...n.map(a=>a.vertexStart+a.reservedVertexCount))>e)throw new Error(`BatchedMesh: Geometry vertex values are being used outside the range ${t}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(c=>c.indexStart+c.reservedIndexCount))>t)throw new Error(`BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);const s=this.geometry;s.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new ke,this._initializeGeometry(s));const o=this.geometry;s.index&&ci(s.index.array,o.index.array);for(const a in s.attributes)ci(s.attributes[a].array,o.attributes[a].array)}raycast(e,t){const n=this._instanceInfo,i=this._geometryInfo,s=this.matrixWorld,o=this.geometry;bt.material=this.material,bt.geometry.index=o.index,bt.geometry.attributes=o.attributes,bt.geometry.boundingBox===null&&(bt.geometry.boundingBox=new Ot),bt.geometry.boundingSphere===null&&(bt.geometry.boundingSphere=new Dt);for(let a=0,c=n.length;a<c;a++){if(!n[a].visible||!n[a].active)continue;const l=n[a].geometryIndex,A=i[l];bt.geometry.setDrawRange(A.start,A.count),this.getMatrixAt(a,bt.matrixWorld).premultiply(s),this.getBoundingBoxAt(l,bt.geometry.boundingBox),this.getBoundingSphereAt(l,bt.geometry.boundingSphere),bt.raycast(e,Gr);for(let h=0,u=Gr.length;h<u;h++){const d=Gr[h];d.object=this,d.batchId=a,t.push(d)}Gr.length=0}bt.material=null,bt.geometry.index=null,bt.geometry.attributes={},bt.geometry.setDrawRange(0,1/0)}copy(e){return super.copy(e),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this._geometryInfo=e._geometryInfo.map(t=>({...t,boundingBox:t.boundingBox!==null?t.boundingBox.clone():null,boundingSphere:t.boundingSphere!==null?t.boundingSphere.clone():null})),this._instanceInfo=e._instanceInfo.map(t=>({...t})),this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._geometryCount=e._geometryCount,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){return this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this}onBeforeRender(e,t,n,i,s){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;const o=i.getIndex(),a=o===null?1:o.array.BYTES_PER_ELEMENT,c=this._instanceInfo,l=this._multiDrawStarts,A=this._multiDrawCounts,h=this._geometryInfo,u=this.perObjectFrustumCulled,d=this._indirectTexture,p=d.image.data;u&&(Ht.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).multiply(this.matrixWorld),rc.setFromProjectionMatrix(Ht,e.coordinateSystem));let m=0;if(this.sortObjects){Ht.copy(this.matrixWorld).invert(),Ts.setFromMatrixPosition(n.matrixWorld).applyMatrix4(Ht),oA.set(0,0,-1).transformDirection(n.matrixWorld).transformDirection(Ht);for(let _=0,x=c.length;_<x;_++)if(c[_].visible&&c[_].active){const w=c[_].geometryIndex;this.getMatrixAt(_,Ht),this.getBoundingSphereAt(w,ai).applyMatrix4(Ht);let D=!1;if(u&&(D=!rc.intersectsSphere(ai)),!D){const B=h[w],b=op.subVectors(ai.center,Ts).dot(oA);oc.push(B.start,B.count,b,_)}}const g=oc.list,f=this.customSort;f===null?g.sort(s.transparent?ip:np):f.call(this,g,n);for(let _=0,x=g.length;_<x;_++){const w=g[_];l[m]=w.start*a,A[m]=w.count,p[m]=w.index,m++}oc.reset()}else for(let g=0,f=c.length;g<f;g++)if(c[g].visible&&c[g].active){const _=c[g].geometryIndex;let x=!1;if(u&&(this.getMatrixAt(g,Ht),this.getBoundingSphereAt(_,ai).applyMatrix4(Ht),x=!rc.intersectsSphere(ai)),!x){const w=h[_];l[m]=w.start*a,A[m]=w.count,p[m]=g,m++}}d.needsUpdate=!0,this._multiDrawCount=m,this._visibilityChanged=!1}onBeforeShadow(e,t,n,i,s,o){this.onBeforeRender(e,null,i,s,o)}}class Qt extends It{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new pe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Ko=new S,qo=new S,aA=new Fe,bs=new fs,zr=new Dt,ac=new S,cA=new S;class qn extends $e{constructor(e=new ke,t=new Qt){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)Ko.fromBufferAttribute(t,i-1),qo.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Ko.distanceTo(qo);e.setAttribute("lineDistance",new Be(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),zr.copy(n.boundingSphere),zr.applyMatrix4(i),zr.radius+=s,e.ray.intersectsSphere(zr)===!1)return;aA.copy(i).invert(),bs.copy(e.ray).applyMatrix4(aA);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,A=n.index,u=n.attributes.position;if(A!==null){const d=Math.max(0,o.start),p=Math.min(A.count,o.start+o.count);for(let m=d,g=p-1;m<g;m+=l){const f=A.getX(m),_=A.getX(m+1),x=Vr(this,e,bs,c,f,_,m);x&&t.push(x)}if(this.isLineLoop){const m=A.getX(p-1),g=A.getX(d),f=Vr(this,e,bs,c,m,g,p-1);f&&t.push(f)}}else{const d=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let m=d,g=p-1;m<g;m+=l){const f=Vr(this,e,bs,c,m,m+1,m);f&&t.push(f)}if(this.isLineLoop){const m=Vr(this,e,bs,c,p-1,d,p-1);m&&t.push(m)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function Vr(r,e,t,n,i,s,o){const a=r.geometry.attributes.position;if(Ko.fromBufferAttribute(a,i),qo.fromBufferAttribute(a,s),t.distanceSqToSegment(Ko,qo,ac,cA)>n)return;ac.applyMatrix4(r.matrixWorld);const l=e.ray.origin.distanceTo(ac);if(!(l<e.near||l>e.far))return{distance:l,point:cA.clone().applyMatrix4(r.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:r}}const lA=new S,AA=new S;class vn extends qn{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)lA.fromBufferAttribute(t,i),AA.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+lA.distanceTo(AA);e.setAttribute("lineDistance",new Be(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class pu extends qn{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class nl extends It{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new pe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const hA=new Fe,bc=new fs,Wr=new Dt,Yr=new S;class gu extends $e{constructor(e=new ke,t=new nl){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Wr.copy(n.boundingSphere),Wr.applyMatrix4(i),Wr.radius+=s,e.ray.intersectsSphere(Wr)===!1)return;hA.copy(i).invert(),bc.copy(e.ray).applyMatrix4(hA);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,h=n.attributes.position;if(l!==null){const u=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let p=u,m=d;p<m;p++){const g=l.getX(p);Yr.fromBufferAttribute(h,g),uA(Yr,g,c,i,e,t,this)}}else{const u=Math.max(0,o.start),d=Math.min(h.count,o.start+o.count);for(let p=u,m=d;p<m;p++)Yr.fromBufferAttribute(h,p),uA(Yr,p,c,i,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function uA(r,e,t,n,i,s,o){const a=bc.distanceSqToPoint(r);if(a<t){const c=new S;bc.closestPointToPoint(r,c),c.applyMatrix4(n);const l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;s.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}class mu extends ft{constructor(e,t,n,i,s,o,a,c,l){super(e,t,n,i,s,o,a,c,l),this.isVideoTexture=!0,this.minFilter=o!==void 0?o:xt,this.magFilter=s!==void 0?s:xt,this.generateMipmaps=!1;const A=this;function h(){A.needsUpdate=!0,e.requestVideoFrameCallback(h)}"requestVideoFrameCallback"in e&&e.requestVideoFrameCallback(h)}clone(){return new this.constructor(this.image).copy(this)}update(){const e=this.image;"requestVideoFrameCallback"in e===!1&&e.readyState>=e.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}}class cp extends mu{constructor(e,t,n,i,s,o,a,c){super({},e,t,n,i,s,o,a,c),this.isVideoFrameTexture=!0}update(){}clone(){return new this.constructor().copy(this)}setFrame(e){this.image=e,this.needsUpdate=!0}}class lp extends ft{constructor(e,t){super({width:e,height:t}),this.isFramebufferTexture=!0,this.magFilter=Bt,this.minFilter=Bt,this.generateMipmaps=!1,this.needsUpdate=!0}}class pa extends ft{constructor(e,t,n,i,s,o,a,c,l,A,h,u){super(null,o,a,c,l,A,i,s,h,u),this.isCompressedTexture=!0,this.image={width:t,height:n},this.mipmaps=e,this.flipY=!1,this.generateMipmaps=!1}}class Ap extends pa{constructor(e,t,n,i,s,o){super(e,t,n,s,o),this.isCompressedArrayTexture=!0,this.image.depth=i,this.wrapR=nn,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class hp extends pa{constructor(e,t,n){super(void 0,e[0].width,e[0].height,t,n,Nn),this.isCompressedCubeTexture=!0,this.isCubeTexture=!0,this.image=e}}class up extends ft{constructor(e,t,n,i,s,o,a,c,l){super(e,t,n,i,s,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class il extends ft{constructor(e,t,n,i,s,o,a,c,l,A=yi){if(A!==yi&&A!==bi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&A===yi&&(n=On),n===void 0&&A===bi&&(n=Ti),super(null,i,s,o,a,c,A,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:Bt,this.minFilter=c!==void 0?c:Bt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class un{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,i=this.getPoint(0),s=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const n=this.getLengths();let i=0;const s=n.length;let o;t?o=t:o=e*n[s-1];let a=0,c=s-1,l;for(;a<=c;)if(i=Math.floor(a+(c-a)/2),l=n[i]-o,l<0)a=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===o)return i/(s-1);const A=n[i],u=n[i+1]-A,d=(o-A)/u;return(i+d)/(s-1)}getTangent(e,t){let i=e-1e-4,s=e+1e-4;i<0&&(i=0),s>1&&(s=1);const o=this.getPoint(i),a=this.getPoint(s),c=t||(o.isVector2?new q:new S);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){const n=new S,i=[],s=[],o=[],a=new S,c=new Fe;for(let d=0;d<=e;d++){const p=d/e;i[d]=this.getTangentAt(p,new S)}s[0]=new S,o[0]=new S;let l=Number.MAX_VALUE;const A=Math.abs(i[0].x),h=Math.abs(i[0].y),u=Math.abs(i[0].z);A<=l&&(l=A,n.set(1,0,0)),h<=l&&(l=h,n.set(0,1,0)),u<=l&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),o[0].crossVectors(i[0],s[0]);for(let d=1;d<=e;d++){if(s[d]=s[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(i[d-1],i[d]),a.length()>Number.EPSILON){a.normalize();const p=Math.acos(Oe(i[d-1].dot(i[d]),-1,1));s[d].applyMatrix4(c.makeRotationAxis(a,p))}o[d].crossVectors(i[d],s[d])}if(t===!0){let d=Math.acos(Oe(s[0].dot(s[e]),-1,1));d/=e,i[0].dot(a.crossVectors(s[0],s[e]))>0&&(d=-d);for(let p=1;p<=e;p++)s[p].applyMatrix4(c.makeRotationAxis(i[p],d*p)),o[p].crossVectors(i[p],s[p])}return{tangents:i,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class ga extends un{constructor(e=0,t=0,n=1,i=1,s=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new q){const n=t,i=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(o?s=0:s=i),this.aClockwise===!0&&!o&&(s===i?s=-i:s=s-i);const a=this.aStartAngle+e*s;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const A=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=c-this.aX,d=l-this.aY;c=u*A-d*h+this.aX,l=u*h+d*A+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class wu extends ga{constructor(e,t,n,i,s,o){super(e,t,n,n,i,s,o),this.isArcCurve=!0,this.type="ArcCurve"}}function sl(){let r=0,e=0,t=0,n=0;function i(s,o,a,c){r=s,e=a,t=-3*s+3*o-2*a-c,n=2*s-2*o+a+c}return{initCatmullRom:function(s,o,a,c,l){i(o,a,l*(a-s),l*(c-o))},initNonuniformCatmullRom:function(s,o,a,c,l,A,h){let u=(o-s)/l-(a-s)/(l+A)+(a-o)/A,d=(a-o)/A-(c-o)/(A+h)+(c-a)/h;u*=A,d*=A,i(o,a,u,d)},calc:function(s){const o=s*s,a=o*s;return r+e*s+t*o+n*a}}}const Jr=new S,cc=new sl,lc=new sl,Ac=new sl;class xu extends un{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new S){const n=t,i=this.points,s=i.length,o=(s-(this.closed?0:1))*e;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:c===0&&a===s-1&&(a=s-2,c=1);let l,A;this.closed||a>0?l=i[(a-1)%s]:(Jr.subVectors(i[0],i[1]).add(i[0]),l=Jr);const h=i[a%s],u=i[(a+1)%s];if(this.closed||a+2<s?A=i[(a+2)%s]:(Jr.subVectors(i[s-1],i[s-2]).add(i[s-1]),A=Jr),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let p=Math.pow(l.distanceToSquared(h),d),m=Math.pow(h.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(A),d);m<1e-4&&(m=1),p<1e-4&&(p=m),g<1e-4&&(g=m),cc.initNonuniformCatmullRom(l.x,h.x,u.x,A.x,p,m,g),lc.initNonuniformCatmullRom(l.y,h.y,u.y,A.y,p,m,g),Ac.initNonuniformCatmullRom(l.z,h.z,u.z,A.z,p,m,g)}else this.curveType==="catmullrom"&&(cc.initCatmullRom(l.x,h.x,u.x,A.x,this.tension),lc.initCatmullRom(l.y,h.y,u.y,A.y,this.tension),Ac.initCatmullRom(l.z,h.z,u.z,A.z,this.tension));return n.set(cc.calc(c),lc.calc(c),Ac.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new S().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function dA(r,e,t,n,i){const s=(n-e)*.5,o=(i-t)*.5,a=r*r,c=r*a;return(2*t-2*n+s+o)*c+(-3*t+3*n-2*s-o)*a+s*r+t}function dp(r,e){const t=1-r;return t*t*e}function fp(r,e){return 2*(1-r)*r*e}function pp(r,e){return r*r*e}function ks(r,e,t,n){return dp(r,e)+fp(r,t)+pp(r,n)}function gp(r,e){const t=1-r;return t*t*t*e}function mp(r,e){const t=1-r;return 3*t*t*r*e}function wp(r,e){return 3*(1-r)*r*r*e}function xp(r,e){return r*r*r*e}function Hs(r,e,t,n,i){return gp(r,e)+mp(r,t)+wp(r,n)+xp(r,i)}class rl extends un{constructor(e=new q,t=new q,n=new q,i=new q){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new q){const n=t,i=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(Hs(e,i.x,s.x,o.x,a.x),Hs(e,i.y,s.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class _u extends un{constructor(e=new S,t=new S,n=new S,i=new S){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new S){const n=t,i=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(Hs(e,i.x,s.x,o.x,a.x),Hs(e,i.y,s.y,o.y,a.y),Hs(e,i.z,s.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class ol extends un{constructor(e=new q,t=new q){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new q){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new q){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Eu extends un{constructor(e=new S,t=new S){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new S){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new S){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class al extends un{constructor(e=new q,t=new q,n=new q){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new q){const n=t,i=this.v0,s=this.v1,o=this.v2;return n.set(ks(e,i.x,s.x,o.x),ks(e,i.y,s.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class cl extends un{constructor(e=new S,t=new S,n=new S){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new S){const n=t,i=this.v0,s=this.v1,o=this.v2;return n.set(ks(e,i.x,s.x,o.x),ks(e,i.y,s.y,o.y),ks(e,i.z,s.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class ll extends un{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new q){const n=t,i=this.points,s=(i.length-1)*e,o=Math.floor(s),a=s-o,c=i[o===0?o:o-1],l=i[o],A=i[o>i.length-2?i.length-1:o+1],h=i[o>i.length-3?i.length-1:o+2];return n.set(dA(a,c.x,l.x,A.x,h.x),dA(a,c.y,l.y,A.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new q().fromArray(i))}return this}}var Zo=Object.freeze({__proto__:null,ArcCurve:wu,CatmullRomCurve3:xu,CubicBezierCurve:rl,CubicBezierCurve3:_u,EllipseCurve:ga,LineCurve:ol,LineCurve3:Eu,QuadraticBezierCurve:al,QuadraticBezierCurve3:cl,SplineCurve:ll});class vu extends un{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Zo[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),i=this.getCurveLengths();let s=0;for(;s<i.length;){if(i[s]>=n){const o=i[s]-n,a=this.curves[s],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}s++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let i=0,s=this.curves;i<s.length;i++){const o=s[i],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){const A=c[l];n&&n.equals(A)||(t.push(A),n=A)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const i=e.curves[t];this.curves.push(new Zo[i.type]().fromJSON(i))}return this}}class js extends vu{constructor(e){super(),this.type="Path",this.currentPoint=new q,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new ol(this.currentPoint.clone(),new q(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){const s=new al(this.currentPoint.clone(),new q(e,t),new q(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,s,o){const a=new rl(this.currentPoint.clone(),new q(e,t),new q(n,i),new q(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new ll(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,s,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,i,s,o),this}absarc(e,t,n,i,s,o){return this.absellipse(e,t,n,n,i,s,o),this}ellipse(e,t,n,i,s,o,a,c){const l=this.currentPoint.x,A=this.currentPoint.y;return this.absellipse(e+l,t+A,n,i,s,o,a,c),this}absellipse(e,t,n,i,s,o,a,c){const l=new ga(e,t,n,i,s,o,a,c);if(this.curves.length>0){const h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);const A=l.getPoint(1);return this.currentPoint.copy(A),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class hr extends ke{constructor(e=[new q(0,-.5),new q(.5,0),new q(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=Oe(i,0,Math.PI*2);const s=[],o=[],a=[],c=[],l=[],A=1/t,h=new S,u=new q,d=new S,p=new S,m=new S;let g=0,f=0;for(let _=0;_<=e.length-1;_++)switch(_){case 0:g=e[_+1].x-e[_].x,f=e[_+1].y-e[_].y,d.x=f*1,d.y=-g,d.z=f*0,m.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case e.length-1:c.push(m.x,m.y,m.z);break;default:g=e[_+1].x-e[_].x,f=e[_+1].y-e[_].y,d.x=f*1,d.y=-g,d.z=f*0,p.copy(d),d.x+=m.x,d.y+=m.y,d.z+=m.z,d.normalize(),c.push(d.x,d.y,d.z),m.copy(p)}for(let _=0;_<=t;_++){const x=n+_*A*i,w=Math.sin(x),D=Math.cos(x);for(let B=0;B<=e.length-1;B++){h.x=e[B].x*w,h.y=e[B].y,h.z=e[B].x*D,o.push(h.x,h.y,h.z),u.x=_/t,u.y=B/(e.length-1),a.push(u.x,u.y);const b=c[3*B+0]*w,I=c[3*B+1],M=c[3*B+0]*D;l.push(b,I,M)}}for(let _=0;_<t;_++)for(let x=0;x<e.length-1;x++){const w=x+_*e.length,D=w,B=w+e.length,b=w+e.length+1,I=w+1;s.push(D,B,I),s.push(b,I,B)}this.setIndex(s),this.setAttribute("position",new Be(o,3)),this.setAttribute("uv",new Be(a,2)),this.setAttribute("normal",new Be(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new hr(e.points,e.segments,e.phiStart,e.phiLength)}}class ma extends hr{constructor(e=1,t=1,n=4,i=8){const s=new js;s.absarc(0,-t/2,e,Math.PI*1.5,0),s.absarc(0,t/2,e,0,Math.PI*.5),super(s.getPoints(n),i),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:n,radialSegments:i}}static fromJSON(e){return new ma(e.radius,e.length,e.capSegments,e.radialSegments)}}class wa extends ke{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);const s=[],o=[],a=[],c=[],l=new S,A=new q;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,u=3;h<=t;h++,u+=3){const d=n+h/t*i;l.x=e*Math.cos(d),l.y=e*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),A.x=(o[u]/e+1)/2,A.y=(o[u+1]/e+1)/2,c.push(A.x,A.y)}for(let h=1;h<=t;h++)s.push(h,h+1,0);this.setIndex(s),this.setAttribute("position",new Be(o,3)),this.setAttribute("normal",new Be(a,3)),this.setAttribute("uv",new Be(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wa(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class ps extends ke{constructor(e=1,t=1,n=1,i=32,s=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:c};const l=this;i=Math.floor(i),s=Math.floor(s);const A=[],h=[],u=[],d=[];let p=0;const m=[],g=n/2;let f=0;_(),o===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(A),this.setAttribute("position",new Be(h,3)),this.setAttribute("normal",new Be(u,3)),this.setAttribute("uv",new Be(d,2));function _(){const w=new S,D=new S;let B=0;const b=(t-e)/n;for(let I=0;I<=s;I++){const M=[],E=I/s,P=E*(t-e)+e;for(let k=0;k<=i;k++){const N=k/i,H=N*c+a,X=Math.sin(H),G=Math.cos(H);D.x=P*X,D.y=-E*n+g,D.z=P*G,h.push(D.x,D.y,D.z),w.set(X,b,G).normalize(),u.push(w.x,w.y,w.z),d.push(N,1-E),M.push(p++)}m.push(M)}for(let I=0;I<i;I++)for(let M=0;M<s;M++){const E=m[M][I],P=m[M+1][I],k=m[M+1][I+1],N=m[M][I+1];(e>0||M!==0)&&(A.push(E,P,N),B+=3),(t>0||M!==s-1)&&(A.push(P,k,N),B+=3)}l.addGroup(f,B,0),f+=B}function x(w){const D=p,B=new q,b=new S;let I=0;const M=w===!0?e:t,E=w===!0?1:-1;for(let k=1;k<=i;k++)h.push(0,g*E,0),u.push(0,E,0),d.push(.5,.5),p++;const P=p;for(let k=0;k<=i;k++){const H=k/i*c+a,X=Math.cos(H),G=Math.sin(H);b.x=M*G,b.y=g*E,b.z=M*X,h.push(b.x,b.y,b.z),u.push(0,E,0),B.x=X*.5+.5,B.y=G*.5*E+.5,d.push(B.x,B.y),p++}for(let k=0;k<i;k++){const N=D+k,H=P+k;w===!0?A.push(H,H+1,N):A.push(H+1,H,N),I+=3}l.addGroup(f,I,w===!0?1:2),f+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ps(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class xa extends ps{constructor(e=1,t=1,n=32,i=1,s=!1,o=0,a=Math.PI*2){super(0,e,t,n,i,s,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:s,thetaStart:o,thetaLength:a}}static fromJSON(e){return new xa(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class $n extends ke{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};const s=[],o=[];a(i),l(n),A(),this.setAttribute("position",new Be(s,3)),this.setAttribute("normal",new Be(s.slice(),3)),this.setAttribute("uv",new Be(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(_){const x=new S,w=new S,D=new S;for(let B=0;B<t.length;B+=3)d(t[B+0],x),d(t[B+1],w),d(t[B+2],D),c(x,w,D,_)}function c(_,x,w,D){const B=D+1,b=[];for(let I=0;I<=B;I++){b[I]=[];const M=_.clone().lerp(w,I/B),E=x.clone().lerp(w,I/B),P=B-I;for(let k=0;k<=P;k++)k===0&&I===B?b[I][k]=M:b[I][k]=M.clone().lerp(E,k/P)}for(let I=0;I<B;I++)for(let M=0;M<2*(B-I)-1;M++){const E=Math.floor(M/2);M%2===0?(u(b[I][E+1]),u(b[I+1][E]),u(b[I][E])):(u(b[I][E+1]),u(b[I+1][E+1]),u(b[I+1][E]))}}function l(_){const x=new S;for(let w=0;w<s.length;w+=3)x.x=s[w+0],x.y=s[w+1],x.z=s[w+2],x.normalize().multiplyScalar(_),s[w+0]=x.x,s[w+1]=x.y,s[w+2]=x.z}function A(){const _=new S;for(let x=0;x<s.length;x+=3){_.x=s[x+0],_.y=s[x+1],_.z=s[x+2];const w=g(_)/2/Math.PI+.5,D=f(_)/Math.PI+.5;o.push(w,1-D)}p(),h()}function h(){for(let _=0;_<o.length;_+=6){const x=o[_+0],w=o[_+2],D=o[_+4],B=Math.max(x,w,D),b=Math.min(x,w,D);B>.9&&b<.1&&(x<.2&&(o[_+0]+=1),w<.2&&(o[_+2]+=1),D<.2&&(o[_+4]+=1))}}function u(_){s.push(_.x,_.y,_.z)}function d(_,x){const w=_*3;x.x=e[w+0],x.y=e[w+1],x.z=e[w+2]}function p(){const _=new S,x=new S,w=new S,D=new S,B=new q,b=new q,I=new q;for(let M=0,E=0;M<s.length;M+=9,E+=6){_.set(s[M+0],s[M+1],s[M+2]),x.set(s[M+3],s[M+4],s[M+5]),w.set(s[M+6],s[M+7],s[M+8]),B.set(o[E+0],o[E+1]),b.set(o[E+2],o[E+3]),I.set(o[E+4],o[E+5]),D.copy(_).add(x).add(w).divideScalar(3);const P=g(D);m(B,E+0,_,P),m(b,E+2,x,P),m(I,E+4,w,P)}}function m(_,x,w,D){D<0&&_.x===1&&(o[x]=_.x-1),w.x===0&&w.z===0&&(o[x]=D/2/Math.PI+.5)}function g(_){return Math.atan2(_.z,-_.x)}function f(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new $n(e.vertices,e.indices,e.radius,e.details)}}class _a extends $n{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,i=1/n,s=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(s,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new _a(e.radius,e.detail)}}const Xr=new S,Kr=new S,hc=new S,qr=new Vt;class Mu extends ke{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){const i=Math.pow(10,4),s=Math.cos(Bi*t),o=e.getIndex(),a=e.getAttribute("position"),c=o?o.count:a.count,l=[0,0,0],A=["a","b","c"],h=new Array(3),u={},d=[];for(let p=0;p<c;p+=3){o?(l[0]=o.getX(p),l[1]=o.getX(p+1),l[2]=o.getX(p+2)):(l[0]=p,l[1]=p+1,l[2]=p+2);const{a:m,b:g,c:f}=qr;if(m.fromBufferAttribute(a,l[0]),g.fromBufferAttribute(a,l[1]),f.fromBufferAttribute(a,l[2]),qr.getNormal(hc),h[0]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,h[1]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,h[2]=`${Math.round(f.x*i)},${Math.round(f.y*i)},${Math.round(f.z*i)}`,!(h[0]===h[1]||h[1]===h[2]||h[2]===h[0]))for(let _=0;_<3;_++){const x=(_+1)%3,w=h[_],D=h[x],B=qr[A[_]],b=qr[A[x]],I=`${w}_${D}`,M=`${D}_${w}`;M in u&&u[M]?(hc.dot(u[M].normal)<=s&&(d.push(B.x,B.y,B.z),d.push(b.x,b.y,b.z)),u[M]=null):I in u||(u[I]={index0:l[_],index1:l[x],normal:hc.clone()})}}for(const p in u)if(u[p]){const{index0:m,index1:g}=u[p];Xr.fromBufferAttribute(a,m),Kr.fromBufferAttribute(a,g),d.push(Xr.x,Xr.y,Xr.z),d.push(Kr.x,Kr.y,Kr.z)}this.setAttribute("position",new Be(d,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}class Ci extends js{constructor(e){super(e),this.uuid=Zt(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const i=e.holes[t];this.holes.push(new js().fromJSON(i))}return this}}const _p={triangulate:function(r,e,t=2){const n=e&&e.length,i=n?e[0]*t:r.length;let s=yu(r,0,i,t,!0);const o=[];if(!s||s.next===s.prev)return o;let a,c,l,A,h,u,d;if(n&&(s=Bp(r,e,s,t)),r.length>80*t){a=l=r[0],c=A=r[1];for(let p=t;p<i;p+=t)h=r[p],u=r[p+1],h<a&&(a=h),u<c&&(c=u),h>l&&(l=h),u>A&&(A=u);d=Math.max(l-a,A-c),d=d!==0?32767/d:0}return $s(s,o,t,a,c,d,0),o}};function yu(r,e,t,n,i){let s,o;if(i===Up(r,e,t,n)>0)for(s=e;s<t;s+=n)o=fA(s,r[s],r[s+1],o);else for(s=t-n;s>=e;s-=n)o=fA(s,r[s],r[s+1],o);return o&&Ea(o,o.next)&&(tr(o),o=o.next),o}function Pi(r,e){if(!r)return r;e||(e=r);let t=r,n;do if(n=!1,!t.steiner&&(Ea(t,t.next)||At(t.prev,t,t.next)===0)){if(tr(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function $s(r,e,t,n,i,s,o){if(!r)return;!o&&s&&Dp(r,n,i,s);let a=r,c,l;for(;r.prev!==r.next;){if(c=r.prev,l=r.next,s?vp(r,n,i,s):Ep(r)){e.push(c.i/t|0),e.push(r.i/t|0),e.push(l.i/t|0),tr(r),r=l.next,a=l.next;continue}if(r=l,r===a){o?o===1?(r=Mp(Pi(r),e,t),$s(r,e,t,n,i,s,2)):o===2&&yp(r,e,t,n,i,s):$s(Pi(r),e,t,n,i,s,1);break}}}function Ep(r){const e=r.prev,t=r,n=r.next;if(At(e,t,n)>=0)return!1;const i=e.x,s=t.x,o=n.x,a=e.y,c=t.y,l=n.y,A=i<s?i<o?i:o:s<o?s:o,h=a<c?a<l?a:l:c<l?c:l,u=i>s?i>o?i:o:s>o?s:o,d=a>c?a>l?a:l:c>l?c:l;let p=n.next;for(;p!==e;){if(p.x>=A&&p.x<=u&&p.y>=h&&p.y<=d&&rs(i,a,s,c,o,l,p.x,p.y)&&At(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function vp(r,e,t,n){const i=r.prev,s=r,o=r.next;if(At(i,s,o)>=0)return!1;const a=i.x,c=s.x,l=o.x,A=i.y,h=s.y,u=o.y,d=a<c?a<l?a:l:c<l?c:l,p=A<h?A<u?A:u:h<u?h:u,m=a>c?a>l?a:l:c>l?c:l,g=A>h?A>u?A:u:h>u?h:u,f=Dc(d,p,e,t,n),_=Dc(m,g,e,t,n);let x=r.prevZ,w=r.nextZ;for(;x&&x.z>=f&&w&&w.z<=_;){if(x.x>=d&&x.x<=m&&x.y>=p&&x.y<=g&&x!==i&&x!==o&&rs(a,A,c,h,l,u,x.x,x.y)&&At(x.prev,x,x.next)>=0||(x=x.prevZ,w.x>=d&&w.x<=m&&w.y>=p&&w.y<=g&&w!==i&&w!==o&&rs(a,A,c,h,l,u,w.x,w.y)&&At(w.prev,w,w.next)>=0))return!1;w=w.nextZ}for(;x&&x.z>=f;){if(x.x>=d&&x.x<=m&&x.y>=p&&x.y<=g&&x!==i&&x!==o&&rs(a,A,c,h,l,u,x.x,x.y)&&At(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;w&&w.z<=_;){if(w.x>=d&&w.x<=m&&w.y>=p&&w.y<=g&&w!==i&&w!==o&&rs(a,A,c,h,l,u,w.x,w.y)&&At(w.prev,w,w.next)>=0)return!1;w=w.nextZ}return!0}function Mp(r,e,t){let n=r;do{const i=n.prev,s=n.next.next;!Ea(i,s)&&Bu(i,n,n.next,s)&&er(i,s)&&er(s,i)&&(e.push(i.i/t|0),e.push(n.i/t|0),e.push(s.i/t|0),tr(n),tr(n.next),n=r=s),n=n.next}while(n!==r);return Pi(n)}function yp(r,e,t,n,i,s){let o=r;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Rp(o,a)){let c=Cu(o,a);o=Pi(o,o.next),c=Pi(c,c.next),$s(o,e,t,n,i,s,0),$s(c,e,t,n,i,s,0);return}a=a.next}o=o.next}while(o!==r)}function Bp(r,e,t,n){const i=[];let s,o,a,c,l;for(s=0,o=e.length;s<o;s++)a=e[s]*n,c=s<o-1?e[s+1]*n:r.length,l=yu(r,a,c,n,!1),l===l.next&&(l.steiner=!0),i.push(Pp(l));for(i.sort(Cp),s=0;s<i.length;s++)t=Sp(i[s],t);return t}function Cp(r,e){return r.x-e.x}function Sp(r,e){const t=Tp(r,e);if(!t)return e;const n=Cu(t,r);return Pi(n,n.next),Pi(t,t.next)}function Tp(r,e){let t=e,n=-1/0,i;const s=r.x,o=r.y;do{if(o<=t.y&&o>=t.next.y&&t.next.y!==t.y){const u=t.x+(o-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=s&&u>n&&(n=u,i=t.x<t.next.x?t:t.next,u===s))return i}t=t.next}while(t!==e);if(!i)return null;const a=i,c=i.x,l=i.y;let A=1/0,h;t=i;do s>=t.x&&t.x>=c&&s!==t.x&&rs(o<l?s:n,o,c,l,o<l?n:s,o,t.x,t.y)&&(h=Math.abs(o-t.y)/(s-t.x),er(t,r)&&(h<A||h===A&&(t.x>i.x||t.x===i.x&&bp(i,t)))&&(i=t,A=h)),t=t.next;while(t!==a);return i}function bp(r,e){return At(r.prev,r,e.prev)<0&&At(e.next,r,r.next)<0}function Dp(r,e,t,n){let i=r;do i.z===0&&(i.z=Dc(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==r);i.prevZ.nextZ=null,i.prevZ=null,Ip(i)}function Ip(r){let e,t,n,i,s,o,a,c,l=1;do{for(t=r,r=null,s=null,o=0;t;){for(o++,n=t,a=0,e=0;e<l&&(a++,n=n.nextZ,!!n);e++);for(c=l;a>0||c>0&&n;)a!==0&&(c===0||!n||t.z<=n.z)?(i=t,t=t.nextZ,a--):(i=n,n=n.nextZ,c--),s?s.nextZ=i:r=i,i.prevZ=s,s=i;t=n}s.nextZ=null,l*=2}while(o>1);return r}function Dc(r,e,t,n,i){return r=(r-t)*i|0,e=(e-n)*i|0,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,r=(r|r<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,r|e<<1}function Pp(r){let e=r,t=r;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==r);return t}function rs(r,e,t,n,i,s,o,a){return(i-o)*(e-a)>=(r-o)*(s-a)&&(r-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(s-a)>=(i-o)*(n-a)}function Rp(r,e){return r.next.i!==e.i&&r.prev.i!==e.i&&!Fp(r,e)&&(er(r,e)&&er(e,r)&&Lp(r,e)&&(At(r.prev,r,e.prev)||At(r,e.prev,e))||Ea(r,e)&&At(r.prev,r,r.next)>0&&At(e.prev,e,e.next)>0)}function At(r,e,t){return(e.y-r.y)*(t.x-e.x)-(e.x-r.x)*(t.y-e.y)}function Ea(r,e){return r.x===e.x&&r.y===e.y}function Bu(r,e,t,n){const i=jr(At(r,e,t)),s=jr(At(r,e,n)),o=jr(At(t,n,r)),a=jr(At(t,n,e));return!!(i!==s&&o!==a||i===0&&Zr(r,t,e)||s===0&&Zr(r,n,e)||o===0&&Zr(t,r,n)||a===0&&Zr(t,e,n))}function Zr(r,e,t){return e.x<=Math.max(r.x,t.x)&&e.x>=Math.min(r.x,t.x)&&e.y<=Math.max(r.y,t.y)&&e.y>=Math.min(r.y,t.y)}function jr(r){return r>0?1:r<0?-1:0}function Fp(r,e){let t=r;do{if(t.i!==r.i&&t.next.i!==r.i&&t.i!==e.i&&t.next.i!==e.i&&Bu(t,t.next,r,e))return!0;t=t.next}while(t!==r);return!1}function er(r,e){return At(r.prev,r,r.next)<0?At(r,e,r.next)>=0&&At(r,r.prev,e)>=0:At(r,e,r.prev)<0||At(r,r.next,e)<0}function Lp(r,e){let t=r,n=!1;const i=(r.x+e.x)/2,s=(r.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&i<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==r);return n}function Cu(r,e){const t=new Ic(r.i,r.x,r.y),n=new Ic(e.i,e.x,e.y),i=r.next,s=e.prev;return r.next=e,e.prev=r,t.next=i,i.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function fA(r,e,t,n){const i=new Ic(r,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function tr(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function Ic(r,e,t){this.i=r,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Up(r,e,t,n){let i=0;for(let s=e,o=t-n;s<t;s+=n)i+=(r[o]-r[s])*(r[s+1]+r[o+1]),o=s;return i}class wn{static area(e){const t=e.length;let n=0;for(let i=t-1,s=0;s<t;i=s++)n+=e[i].x*e[s].y-e[s].x*e[i].y;return n*.5}static isClockWise(e){return wn.area(e)<0}static triangulateShape(e,t){const n=[],i=[],s=[];pA(e),gA(n,e);let o=e.length;t.forEach(pA);for(let c=0;c<t.length;c++)i.push(o),o+=t[c].length,gA(n,t[c]);const a=_p.triangulate(n,i);for(let c=0;c<a.length;c+=3)s.push(a.slice(c,c+3));return s}}function pA(r){const e=r.length;e>2&&r[e-1].equals(r[0])&&r.pop()}function gA(r,e){for(let t=0;t<e.length;t++)r.push(e[t].x),r.push(e[t].y)}class va extends ke{constructor(e=new Ci([new q(.5,.5),new q(-.5,.5),new q(-.5,-.5),new q(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,i=[],s=[];for(let a=0,c=e.length;a<c;a++){const l=e[a];o(l)}this.setAttribute("position",new Be(i,3)),this.setAttribute("uv",new Be(s,2)),this.computeVertexNormals();function o(a){const c=[],l=t.curveSegments!==void 0?t.curveSegments:12,A=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1;let u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,d=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:d-.1,m=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3;const f=t.extrudePath,_=t.UVGenerator!==void 0?t.UVGenerator:Np;let x,w=!1,D,B,b,I;f&&(x=f.getSpacedPoints(A),w=!0,u=!1,D=f.computeFrenetFrames(A,!1),B=new S,b=new S,I=new S),u||(g=0,d=0,p=0,m=0);const M=a.extractPoints(l);let E=M.shape;const P=M.holes;if(!wn.isClockWise(E)){E=E.reverse();for(let $=0,j=P.length;$<j;$++){const T=P[$];wn.isClockWise(T)&&(P[$]=T.reverse())}}const N=wn.triangulateShape(E,P),H=E;for(let $=0,j=P.length;$<j;$++){const T=P[$];E=E.concat(T)}function X($,j,T){return j||console.error("THREE.ExtrudeGeometry: vec does not exist"),$.clone().addScaledVector(j,T)}const G=E.length,ie=N.length;function z($,j,T){let Se,ee,we;const se=$.x-j.x,Re=$.y-j.y,ue=T.x-$.x,C=T.y-$.y,v=se*se+Re*Re,U=se*C-Re*ue;if(Math.abs(U)>Number.EPSILON){const W=Math.sqrt(v),Z=Math.sqrt(ue*ue+C*C),Y=j.x-Re/W,Ce=j.y+se/W,le=T.x-C/Z,me=T.y+ue/Z,Ye=((le-Y)*C-(me-Ce)*ue)/(se*C-Re*ue);Se=Y+se*Ye-$.x,ee=Ce+Re*Ye-$.y;const ne=Se*Se+ee*ee;if(ne<=2)return new q(Se,ee);we=Math.sqrt(ne/2)}else{let W=!1;se>Number.EPSILON?ue>Number.EPSILON&&(W=!0):se<-Number.EPSILON?ue<-Number.EPSILON&&(W=!0):Math.sign(Re)===Math.sign(C)&&(W=!0),W?(Se=-Re,ee=se,we=Math.sqrt(v)):(Se=se,ee=Re,we=Math.sqrt(v/2))}return new q(Se/we,ee/we)}const ae=[];for(let $=0,j=H.length,T=j-1,Se=$+1;$<j;$++,T++,Se++)T===j&&(T=0),Se===j&&(Se=0),ae[$]=z(H[$],H[T],H[Se]);const ge=[];let Me,He=ae.concat();for(let $=0,j=P.length;$<j;$++){const T=P[$];Me=[];for(let Se=0,ee=T.length,we=ee-1,se=Se+1;Se<ee;Se++,we++,se++)we===ee&&(we=0),se===ee&&(se=0),Me[Se]=z(T[Se],T[we],T[se]);ge.push(Me),He=He.concat(Me)}for(let $=0;$<g;$++){const j=$/g,T=d*Math.cos(j*Math.PI/2),Se=p*Math.sin(j*Math.PI/2)+m;for(let ee=0,we=H.length;ee<we;ee++){const se=X(H[ee],ae[ee],Se);oe(se.x,se.y,-T)}for(let ee=0,we=P.length;ee<we;ee++){const se=P[ee];Me=ge[ee];for(let Re=0,ue=se.length;Re<ue;Re++){const C=X(se[Re],Me[Re],Se);oe(C.x,C.y,-T)}}}const it=p+m;for(let $=0;$<G;$++){const j=u?X(E[$],He[$],it):E[$];w?(b.copy(D.normals[0]).multiplyScalar(j.x),B.copy(D.binormals[0]).multiplyScalar(j.y),I.copy(x[0]).add(b).add(B),oe(I.x,I.y,I.z)):oe(j.x,j.y,0)}for(let $=1;$<=A;$++)for(let j=0;j<G;j++){const T=u?X(E[j],He[j],it):E[j];w?(b.copy(D.normals[$]).multiplyScalar(T.x),B.copy(D.binormals[$]).multiplyScalar(T.y),I.copy(x[$]).add(b).add(B),oe(I.x,I.y,I.z)):oe(T.x,T.y,h/A*$)}for(let $=g-1;$>=0;$--){const j=$/g,T=d*Math.cos(j*Math.PI/2),Se=p*Math.sin(j*Math.PI/2)+m;for(let ee=0,we=H.length;ee<we;ee++){const se=X(H[ee],ae[ee],Se);oe(se.x,se.y,h+T)}for(let ee=0,we=P.length;ee<we;ee++){const se=P[ee];Me=ge[ee];for(let Re=0,ue=se.length;Re<ue;Re++){const C=X(se[Re],Me[Re],Se);w?oe(C.x,C.y+x[A-1].y,x[A-1].x+T):oe(C.x,C.y,h+T)}}}J(),re();function J(){const $=i.length/3;if(u){let j=0,T=G*j;for(let Se=0;Se<ie;Se++){const ee=N[Se];be(ee[2]+T,ee[1]+T,ee[0]+T)}j=A+g*2,T=G*j;for(let Se=0;Se<ie;Se++){const ee=N[Se];be(ee[0]+T,ee[1]+T,ee[2]+T)}}else{for(let j=0;j<ie;j++){const T=N[j];be(T[2],T[1],T[0])}for(let j=0;j<ie;j++){const T=N[j];be(T[0]+G*A,T[1]+G*A,T[2]+G*A)}}n.addGroup($,i.length/3-$,0)}function re(){const $=i.length/3;let j=0;ye(H,j),j+=H.length;for(let T=0,Se=P.length;T<Se;T++){const ee=P[T];ye(ee,j),j+=ee.length}n.addGroup($,i.length/3-$,1)}function ye($,j){let T=$.length;for(;--T>=0;){const Se=T;let ee=T-1;ee<0&&(ee=$.length-1);for(let we=0,se=A+g*2;we<se;we++){const Re=G*we,ue=G*(we+1),C=j+Se+Re,v=j+ee+Re,U=j+ee+ue,W=j+Se+ue;Ke(C,v,U,W)}}}function oe($,j,T){c.push($),c.push(j),c.push(T)}function be($,j,T){Te($),Te(j),Te(T);const Se=i.length/3,ee=_.generateTopUV(n,i,Se-3,Se-2,Se-1);nt(ee[0]),nt(ee[1]),nt(ee[2])}function Ke($,j,T,Se){Te($),Te(j),Te(Se),Te(j),Te(T),Te(Se);const ee=i.length/3,we=_.generateSideWallUV(n,i,ee-6,ee-3,ee-2,ee-1);nt(we[0]),nt(we[1]),nt(we[3]),nt(we[1]),nt(we[2]),nt(we[3])}function Te($){i.push(c[$*3+0]),i.push(c[$*3+1]),i.push(c[$*3+2])}function nt($){s.push($.x),s.push($.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Op(t,n,e)}static fromJSON(e,t){const n=[];for(let s=0,o=e.shapes.length;s<o;s++){const a=t[e.shapes[s]];n.push(a)}const i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new Zo[i.type]().fromJSON(i)),new va(n,e.options)}}const Np={generateTopUV:function(r,e,t,n,i){const s=e[t*3],o=e[t*3+1],a=e[n*3],c=e[n*3+1],l=e[i*3],A=e[i*3+1];return[new q(s,o),new q(a,c),new q(l,A)]},generateSideWallUV:function(r,e,t,n,i,s){const o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[n*3],A=e[n*3+1],h=e[n*3+2],u=e[i*3],d=e[i*3+1],p=e[i*3+2],m=e[s*3],g=e[s*3+1],f=e[s*3+2];return Math.abs(a-A)<Math.abs(o-l)?[new q(o,1-c),new q(l,1-h),new q(u,1-p),new q(m,1-f)]:[new q(a,1-c),new q(A,1-h),new q(d,1-p),new q(g,1-f)]}};function Op(r,e,t){if(t.shapes=[],Array.isArray(r))for(let n=0,i=r.length;n<i;n++){const s=r[n];t.shapes.push(s.uuid)}else t.shapes.push(r.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Ma extends $n{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ma(e.radius,e.detail)}}class ur extends $n{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new ur(e.radius,e.detail)}}class gs extends ke{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const s=e/2,o=t/2,a=Math.floor(n),c=Math.floor(i),l=a+1,A=c+1,h=e/a,u=t/c,d=[],p=[],m=[],g=[];for(let f=0;f<A;f++){const _=f*u-o;for(let x=0;x<l;x++){const w=x*h-s;p.push(w,-_,0),m.push(0,0,1),g.push(x/a),g.push(1-f/c)}}for(let f=0;f<c;f++)for(let _=0;_<a;_++){const x=_+l*f,w=_+l*(f+1),D=_+1+l*(f+1),B=_+1+l*f;d.push(x,w,B),d.push(w,D,B)}this.setIndex(d),this.setAttribute("position",new Be(p,3)),this.setAttribute("normal",new Be(m,3)),this.setAttribute("uv",new Be(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new gs(e.width,e.height,e.widthSegments,e.heightSegments)}}class ya extends ke{constructor(e=.5,t=1,n=32,i=1,s=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:s,thetaLength:o},n=Math.max(3,n),i=Math.max(1,i);const a=[],c=[],l=[],A=[];let h=e;const u=(t-e)/i,d=new S,p=new q;for(let m=0;m<=i;m++){for(let g=0;g<=n;g++){const f=s+g/n*o;d.x=h*Math.cos(f),d.y=h*Math.sin(f),c.push(d.x,d.y,d.z),l.push(0,0,1),p.x=(d.x/t+1)/2,p.y=(d.y/t+1)/2,A.push(p.x,p.y)}h+=u}for(let m=0;m<i;m++){const g=m*(n+1);for(let f=0;f<n;f++){const _=f+g,x=_,w=_+n+1,D=_+n+2,B=_+1;a.push(x,w,B),a.push(w,D,B)}}this.setIndex(a),this.setAttribute("position",new Be(c,3)),this.setAttribute("normal",new Be(l,3)),this.setAttribute("uv",new Be(A,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ya(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Ba extends ke{constructor(e=new Ci([new q(0,.5),new q(-.5,-.5),new q(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const n=[],i=[],s=[],o=[];let a=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let A=0;A<e.length;A++)l(e[A]),this.addGroup(a,c,A),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new Be(i,3)),this.setAttribute("normal",new Be(s,3)),this.setAttribute("uv",new Be(o,2));function l(A){const h=i.length/3,u=A.extractPoints(t);let d=u.shape;const p=u.holes;wn.isClockWise(d)===!1&&(d=d.reverse());for(let g=0,f=p.length;g<f;g++){const _=p[g];wn.isClockWise(_)===!0&&(p[g]=_.reverse())}const m=wn.triangulateShape(d,p);for(let g=0,f=p.length;g<f;g++){const _=p[g];d=d.concat(_)}for(let g=0,f=d.length;g<f;g++){const _=d[g];i.push(_.x,_.y,0),s.push(0,0,1),o.push(_.x,_.y)}for(let g=0,f=m.length;g<f;g++){const _=m[g],x=_[0]+h,w=_[1]+h,D=_[2]+h;n.push(x,w,D),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return Qp(t,e)}static fromJSON(e,t){const n=[];for(let i=0,s=e.shapes.length;i<s;i++){const o=t[e.shapes[i]];n.push(o)}return new Ba(n,e.curveSegments)}}function Qp(r,e){if(e.shapes=[],Array.isArray(r))for(let t=0,n=r.length;t<n;t++){const i=r[t];e.shapes.push(i.uuid)}else e.shapes.push(r.uuid);return e}class dr extends ke{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(o+a,Math.PI);let l=0;const A=[],h=new S,u=new S,d=[],p=[],m=[],g=[];for(let f=0;f<=n;f++){const _=[],x=f/n;let w=0;f===0&&o===0?w=.5/t:f===n&&c===Math.PI&&(w=-.5/t);for(let D=0;D<=t;D++){const B=D/t;h.x=-e*Math.cos(i+B*s)*Math.sin(o+x*a),h.y=e*Math.cos(o+x*a),h.z=e*Math.sin(i+B*s)*Math.sin(o+x*a),p.push(h.x,h.y,h.z),u.copy(h).normalize(),m.push(u.x,u.y,u.z),g.push(B+w,1-x),_.push(l++)}A.push(_)}for(let f=0;f<n;f++)for(let _=0;_<t;_++){const x=A[f][_+1],w=A[f][_],D=A[f+1][_],B=A[f+1][_+1];(f!==0||o>0)&&d.push(x,w,B),(f!==n-1||c<Math.PI)&&d.push(w,D,B)}this.setIndex(d),this.setAttribute("position",new Be(p,3)),this.setAttribute("normal",new Be(m,3)),this.setAttribute("uv",new Be(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new dr(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Ca extends $n{constructor(e=1,t=0){const n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],i=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,i,e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ca(e.radius,e.detail)}}class Sa extends ke{constructor(e=1,t=.4,n=12,i=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:s},n=Math.floor(n),i=Math.floor(i);const o=[],a=[],c=[],l=[],A=new S,h=new S,u=new S;for(let d=0;d<=n;d++)for(let p=0;p<=i;p++){const m=p/i*s,g=d/n*Math.PI*2;h.x=(e+t*Math.cos(g))*Math.cos(m),h.y=(e+t*Math.cos(g))*Math.sin(m),h.z=t*Math.sin(g),a.push(h.x,h.y,h.z),A.x=e*Math.cos(m),A.y=e*Math.sin(m),u.subVectors(h,A).normalize(),c.push(u.x,u.y,u.z),l.push(p/i),l.push(d/n)}for(let d=1;d<=n;d++)for(let p=1;p<=i;p++){const m=(i+1)*d+p-1,g=(i+1)*(d-1)+p-1,f=(i+1)*(d-1)+p,_=(i+1)*d+p;o.push(m,g,_),o.push(g,f,_)}this.setIndex(o),this.setAttribute("position",new Be(a,3)),this.setAttribute("normal",new Be(c,3)),this.setAttribute("uv",new Be(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Sa(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class Ta extends ke{constructor(e=1,t=.4,n=64,i=8,s=2,o=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:e,tube:t,tubularSegments:n,radialSegments:i,p:s,q:o},n=Math.floor(n),i=Math.floor(i);const a=[],c=[],l=[],A=[],h=new S,u=new S,d=new S,p=new S,m=new S,g=new S,f=new S;for(let x=0;x<=n;++x){const w=x/n*s*Math.PI*2;_(w,s,o,e,d),_(w+.01,s,o,e,p),g.subVectors(p,d),f.addVectors(p,d),m.crossVectors(g,f),f.crossVectors(m,g),m.normalize(),f.normalize();for(let D=0;D<=i;++D){const B=D/i*Math.PI*2,b=-t*Math.cos(B),I=t*Math.sin(B);h.x=d.x+(b*f.x+I*m.x),h.y=d.y+(b*f.y+I*m.y),h.z=d.z+(b*f.z+I*m.z),c.push(h.x,h.y,h.z),u.subVectors(h,d).normalize(),l.push(u.x,u.y,u.z),A.push(x/n),A.push(D/i)}}for(let x=1;x<=n;x++)for(let w=1;w<=i;w++){const D=(i+1)*(x-1)+(w-1),B=(i+1)*x+(w-1),b=(i+1)*x+w,I=(i+1)*(x-1)+w;a.push(D,B,I),a.push(B,b,I)}this.setIndex(a),this.setAttribute("position",new Be(c,3)),this.setAttribute("normal",new Be(l,3)),this.setAttribute("uv",new Be(A,2));function _(x,w,D,B,b){const I=Math.cos(x),M=Math.sin(x),E=D/w*x,P=Math.cos(E);b.x=B*(2+P)*.5*I,b.y=B*(2+P)*M*.5,b.z=B*Math.sin(E)*.5}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ta(e.radius,e.tube,e.tubularSegments,e.radialSegments,e.p,e.q)}}class ba extends ke{constructor(e=new cl(new S(-1,-1,0),new S(-1,1,0),new S(1,1,0)),t=64,n=1,i=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:s};const o=e.computeFrenetFrames(t,s);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;const a=new S,c=new S,l=new q;let A=new S;const h=[],u=[],d=[],p=[];m(),this.setIndex(p),this.setAttribute("position",new Be(h,3)),this.setAttribute("normal",new Be(u,3)),this.setAttribute("uv",new Be(d,2));function m(){for(let x=0;x<t;x++)g(x);g(s===!1?t:0),_(),f()}function g(x){A=e.getPointAt(x/t,A);const w=o.normals[x],D=o.binormals[x];for(let B=0;B<=i;B++){const b=B/i*Math.PI*2,I=Math.sin(b),M=-Math.cos(b);c.x=M*w.x+I*D.x,c.y=M*w.y+I*D.y,c.z=M*w.z+I*D.z,c.normalize(),u.push(c.x,c.y,c.z),a.x=A.x+n*c.x,a.y=A.y+n*c.y,a.z=A.z+n*c.z,h.push(a.x,a.y,a.z)}}function f(){for(let x=1;x<=t;x++)for(let w=1;w<=i;w++){const D=(i+1)*(x-1)+(w-1),B=(i+1)*x+(w-1),b=(i+1)*x+w,I=(i+1)*(x-1)+w;p.push(D,B,I),p.push(B,b,I)}}function _(){for(let x=0;x<=t;x++)for(let w=0;w<=i;w++)l.x=x/t,l.y=w/i,d.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new ba(new Zo[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class Su extends ke{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){const t=[],n=new Set,i=new S,s=new S;if(e.index!==null){const o=e.attributes.position,a=e.index;let c=e.groups;c.length===0&&(c=[{start:0,count:a.count,materialIndex:0}]);for(let l=0,A=c.length;l<A;++l){const h=c[l],u=h.start,d=h.count;for(let p=u,m=u+d;p<m;p+=3)for(let g=0;g<3;g++){const f=a.getX(p+g),_=a.getX(p+(g+1)%3);i.fromBufferAttribute(o,f),s.fromBufferAttribute(o,_),mA(i,s,n)===!0&&(t.push(i.x,i.y,i.z),t.push(s.x,s.y,s.z))}}}else{const o=e.attributes.position;for(let a=0,c=o.count/3;a<c;a++)for(let l=0;l<3;l++){const A=3*a+l,h=3*a+(l+1)%3;i.fromBufferAttribute(o,A),s.fromBufferAttribute(o,h),mA(i,s,n)===!0&&(t.push(i.x,i.y,i.z),t.push(s.x,s.y,s.z))}}this.setAttribute("position",new Be(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}function mA(r,e,t){const n=`${r.x},${r.y},${r.z}-${e.x},${e.y},${e.z}`,i=`${e.x},${e.y},${e.z}-${r.x},${r.y},${r.z}`;return t.has(n)===!0||t.has(i)===!0?!1:(t.add(n),t.add(i),!0)}var wA=Object.freeze({__proto__:null,BoxGeometry:Ri,CapsuleGeometry:ma,CircleGeometry:wa,ConeGeometry:xa,CylinderGeometry:ps,DodecahedronGeometry:_a,EdgesGeometry:Mu,ExtrudeGeometry:va,IcosahedronGeometry:Ma,LatheGeometry:hr,OctahedronGeometry:ur,PlaneGeometry:gs,PolyhedronGeometry:$n,RingGeometry:ya,ShapeGeometry:Ba,SphereGeometry:dr,TetrahedronGeometry:Ca,TorusGeometry:Sa,TorusKnotGeometry:Ta,TubeGeometry:ba,WireframeGeometry:Su});class Tu extends It{constructor(e){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new pe(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}}class bu extends hn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Al extends It{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new pe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zn,this.normalScale=new q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Du extends Al{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new q(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Oe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new pe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new pe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new pe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Iu extends It{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new pe(16777215),this.specular=new pe(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zn,this.normalScale=new q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.combine=or,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Pu extends It{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new pe(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zn,this.normalScale=new q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}class Ru extends It{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zn,this.normalScale=new q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}}class Fu extends It{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new pe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zn,this.normalScale=new q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.combine=or,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class hl extends It{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Vh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class ul extends It{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Lu extends It{constructor(e){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new pe(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zn,this.normalScale=new q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={MATCAP:""},this.color.copy(e.color),this.matcap=e.matcap,this.map=e.map,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Uu extends Qt{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}}function vi(r,e,t){return!r||!t&&r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function Nu(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function Ou(r){function e(i,s){return r[i]-r[s]}const t=r.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Pc(r,e,t){const n=r.length,i=new r.constructor(n);for(let s=0,o=0;o!==n;++s){const a=t[s]*e;for(let c=0;c!==e;++c)i[o++]=r[a+c]}return i}function dl(r,e,t,n){let i=1,s=r[0];for(;s!==void 0&&s[n]===void 0;)s=r[i++];if(s===void 0)return;let o=s[n];if(o!==void 0)if(Array.isArray(o))do o=s[n],o!==void 0&&(e.push(s.time),t.push.apply(t,o)),s=r[i++];while(s!==void 0);else if(o.toArray!==void 0)do o=s[n],o!==void 0&&(e.push(s.time),o.toArray(t,t.length)),s=r[i++];while(s!==void 0);else do o=s[n],o!==void 0&&(e.push(s.time),t.push(o)),s=r[i++];while(s!==void 0)}function kp(r,e,t,n,i=30){const s=r.clone();s.name=e;const o=[];for(let c=0;c<s.tracks.length;++c){const l=s.tracks[c],A=l.getValueSize(),h=[],u=[];for(let d=0;d<l.times.length;++d){const p=l.times[d]*i;if(!(p<t||p>=n)){h.push(l.times[d]);for(let m=0;m<A;++m)u.push(l.values[d*A+m])}}h.length!==0&&(l.times=vi(h,l.times.constructor),l.values=vi(u,l.values.constructor),o.push(l))}s.tracks=o;let a=1/0;for(let c=0;c<s.tracks.length;++c)a>s.tracks[c].times[0]&&(a=s.tracks[c].times[0]);for(let c=0;c<s.tracks.length;++c)s.tracks[c].shift(-1*a);return s.resetDuration(),s}function Hp(r,e=0,t=r,n=30){n<=0&&(n=30);const i=t.tracks.length,s=e/n;for(let o=0;o<i;++o){const a=t.tracks[o],c=a.ValueTypeName;if(c==="bool"||c==="string")continue;const l=r.tracks.find(function(f){return f.name===a.name&&f.ValueTypeName===c});if(l===void 0)continue;let A=0;const h=a.getValueSize();a.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(A=h/3);let u=0;const d=l.getValueSize();l.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(u=d/3);const p=a.times.length-1;let m;if(s<=a.times[0]){const f=A,_=h-A;m=a.values.slice(f,_)}else if(s>=a.times[p]){const f=p*h+A,_=f+h-A;m=a.values.slice(f,_)}else{const f=a.createInterpolant(),_=A,x=h-A;f.evaluate(s),m=f.resultBuffer.slice(_,x)}c==="quaternion"&&new Yt().fromArray(m).normalize().conjugate().toArray(m);const g=l.times.length;for(let f=0;f<g;++f){const _=f*d+u;if(c==="quaternion")Yt.multiplyQuaternionsFlat(l.values,_,m,0,l.values,_);else{const x=d-u*2;for(let w=0;w<x;++w)l.values[_+w]-=m[w]}}}return r.blendMode=Kc,r}const Gp={convertArray:vi,isTypedArray:Nu,getKeyframeOrder:Ou,sortedArray:Pc,flattenJSON:dl,subclip:kp,makeClipAdditive:Hp};class fr{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,i=t[n],s=t[n-1];e:{t:{let o;n:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=t[++n],e<i)break t}o=t.length;break n}if(!(e>=s)){const a=t[1];e<a&&(n=2,s=a);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=t[--n-1],e>=s)break t}o=n,n=0;break n}break e}for(;n<o;){const a=n+o>>>1;e<t[a]?o=a:n=a+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let o=0;o!==i;++o)t[o]=n[s+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class Qu extends fr{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:xi,endingEnd:xi}}intervalChanged_(e,t,n){const i=this.parameterPositions;let s=e-2,o=e+1,a=i[s],c=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case _i:s=e,a=2*t-n;break;case Js:s=i.length-2,a=t+i[s]-i[s+1];break;default:s=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case _i:o=e,c=2*n-t;break;case Js:o=1,c=n+i[1]-i[0];break;default:o=e-1,c=t}const l=(n-t)*.5,A=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=s*A,this._offsetNext=o*A}interpolate_(e,t,n,i){const s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,A=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-t)/(i-t),m=p*p,g=m*p,f=-u*g+2*u*m-u*p,_=(1+u)*g+(-1.5-2*u)*m+(-.5+u)*p+1,x=(-1-d)*g+(1.5+d)*m+.5*p,w=d*g-d*m;for(let D=0;D!==a;++D)s[D]=f*o[A+D]+_*o[l+D]+x*o[c+D]+w*o[h+D];return s}}class fl extends fr{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,A=(n-t)/(i-t),h=1-A;for(let u=0;u!==a;++u)s[u]=o[l+u]*h+o[c+u]*A;return s}}class ku extends fr{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}}class dn{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=vi(t,this.TimeBufferType),this.values=vi(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:vi(e.times,Array),values:vi(e.values,Array)};const i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ku(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new fl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Qu(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ys:t=this.InterpolantFactoryMethodDiscrete;break;case Xo:t=this.InterpolantFactoryMethodLinear;break;case lo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ys;case this.InterpolantFactoryMethodLinear:return Xo;case this.InterpolantFactoryMethodSmooth:return lo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){const n=this.times,i=n.length;let s=0,o=i-1;for(;s!==i&&n[s]<e;)++s;for(;o!==-1&&n[o]>t;)--o;if(++o,s!==0||o!==i){s>=o&&(o=Math.max(o,1),s=o-1);const a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){const c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(i!==void 0&&Nu(i))for(let a=0,c=i.length;a!==c;++a){const l=i[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===lo,s=e.length-1;let o=1;for(let a=1;a<s;++a){let c=!1;const l=e[a],A=e[a+1];if(l!==A&&(a!==1||l!==e[0]))if(i)c=!0;else{const h=a*n,u=h-n,d=h+n;for(let p=0;p!==n;++p){const m=t[h+p];if(m!==t[u+p]||m!==t[d+p]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];const h=a*n,u=o*n;for(let d=0;d!==n;++d)t[u+d]=t[h+d]}++o}}if(s>0){e[o]=e[s];for(let a=s*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}}dn.prototype.TimeBufferType=Float32Array;dn.prototype.ValueBufferType=Float32Array;dn.prototype.DefaultInterpolation=Xo;class Fi extends dn{constructor(e,t,n){super(e,t,n)}}Fi.prototype.ValueTypeName="bool";Fi.prototype.ValueBufferType=Array;Fi.prototype.DefaultInterpolation=Ys;Fi.prototype.InterpolantFactoryMethodLinear=void 0;Fi.prototype.InterpolantFactoryMethodSmooth=void 0;class pl extends dn{}pl.prototype.ValueTypeName="color";class nr extends dn{}nr.prototype.ValueTypeName="number";class Hu extends fr{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(i-t);let l=e*a;for(let A=l+a;l!==A;l+=4)Yt.slerpFlat(s,0,o,l-a,o,l,c);return s}}class pr extends dn{InterpolantFactoryMethodLinear(e){return new Hu(this.times,this.values,this.getValueSize(),e)}}pr.prototype.ValueTypeName="quaternion";pr.prototype.InterpolantFactoryMethodSmooth=void 0;class Li extends dn{constructor(e,t,n){super(e,t,n)}}Li.prototype.ValueTypeName="string";Li.prototype.ValueBufferType=Array;Li.prototype.DefaultInterpolation=Ys;Li.prototype.InterpolantFactoryMethodLinear=void 0;Li.prototype.InterpolantFactoryMethodSmooth=void 0;class ir extends dn{}ir.prototype.ValueTypeName="vector";class sr{constructor(e="",t=-1,n=[],i=oa){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Zt(),this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,i=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(Vp(n[o]).scale(i));const s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s}static toJSON(e){const t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let s=0,o=n.length;s!==o;++s)t.push(dn.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(e,t,n,i){const s=t.length,o=[];for(let a=0;a<s;a++){let c=[],l=[];c.push((a+s-1)%s,a,(a+1)%s),l.push(0,1,0);const A=Ou(c);c=Pc(c,1,A),l=Pc(l,1,A),!i&&c[0]===0&&(c.push(s),l.push(l[0])),o.push(new nr(".morphTargetInfluences["+t[a].name+"]",c,l).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const i={},s=/^([\w-]*?)([\d]+)$/;for(let a=0,c=e.length;a<c;a++){const l=e[a],A=l.name.match(s);if(A&&A.length>1){const h=A[1];let u=i[h];u||(i[h]=u=[]),u.push(l)}}const o=[];for(const a in i)o.push(this.CreateFromMorphTargetSequence(a,i[a],t,n));return o}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(h,u,d,p,m){if(d.length!==0){const g=[],f=[];dl(d,g,f,p),g.length!==0&&m.push(new h(u,g,f))}},i=[],s=e.name||"default",o=e.fps||30,a=e.blendMode;let c=e.length||-1;const l=e.hierarchy||[];for(let h=0;h<l.length;h++){const u=l[h].keys;if(!(!u||u.length===0))if(u[0].morphTargets){const d={};let p;for(p=0;p<u.length;p++)if(u[p].morphTargets)for(let m=0;m<u[p].morphTargets.length;m++)d[u[p].morphTargets[m]]=-1;for(const m in d){const g=[],f=[];for(let _=0;_!==u[p].morphTargets.length;++_){const x=u[p];g.push(x.time),f.push(x.morphTarget===m?1:0)}i.push(new nr(".morphTargetInfluence["+m+"]",g,f))}c=d.length*o}else{const d=".bones["+t[h].name+"]";n(ir,d+".position",u,"pos",i),n(pr,d+".quaternion",u,"rot",i),n(ir,d+".scale",u,"scl",i)}}return i.length===0?null:new this(s,c,i,a)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,i=e.length;n!==i;++n){const s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}}function zp(r){switch(r.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return nr;case"vector":case"vector2":case"vector3":case"vector4":return ir;case"color":return pl;case"quaternion":return pr;case"bool":case"boolean":return Fi;case"string":return Li}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+r)}function Vp(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=zp(r.type);if(r.times===void 0){const t=[],n=[];dl(r.keys,t,n,"value"),r.times=t,r.values=n}return e.parse!==void 0?e.parse(r):new e(r.name,r.times,r.values,r.interpolation)}const Pn={enabled:!1,files:{},add:function(r,e){this.enabled!==!1&&(this.files[r]=e)},get:function(r){if(this.enabled!==!1)return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}};class gl{constructor(e,t,n){const i=this;let s=!1,o=0,a=0,c;const l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(A){a++,s===!1&&i.onStart!==void 0&&i.onStart(A,o,a),s=!0},this.itemEnd=function(A){o++,i.onProgress!==void 0&&i.onProgress(A,o,a),o===a&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(A){i.onError!==void 0&&i.onError(A)},this.resolveURL=function(A){return c?c(A):A},this.setURLModifier=function(A){return c=A,this},this.addHandler=function(A,h){return l.push(A,h),this},this.removeHandler=function(A){const h=l.indexOf(A);return h!==-1&&l.splice(h,2),this},this.getHandler=function(A){for(let h=0,u=l.length;h<u;h+=2){const d=l[h],p=l[h+1];if(d.global&&(d.lastIndex=0),d.test(A))return p}return null}}}const Gu=new gl;class Jt{constructor(e){this.manager=e!==void 0?e:Gu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}}Jt.DEFAULT_MATERIAL_NAME="__DEFAULT";const bn={};class Wp extends Error{constructor(e,t){super(e),this.response=t}}class Qn extends Jt{constructor(e){super(e)}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=Pn.get(e);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(bn[e]!==void 0){bn[e].push({onLoad:t,onProgress:n,onError:i});return}bn[e]=[],bn[e].push({onLoad:t,onProgress:n,onError:i});const o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;const A=bn[e],h=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=u?parseInt(u):0,p=d!==0;let m=0;const g=new ReadableStream({start(f){_();function _(){h.read().then(({done:x,value:w})=>{if(x)f.close();else{m+=w.byteLength;const D=new ProgressEvent("progress",{lengthComputable:p,loaded:m,total:d});for(let B=0,b=A.length;B<b;B++){const I=A[B];I.onProgress&&I.onProgress(D)}f.enqueue(w),_()}},x=>{f.error(x)})}}});return new Response(g)}else throw new Wp(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(A=>new DOMParser().parseFromString(A,a));case"json":return l.json();default:if(a===void 0)return l.text();{const h=/charset="?([^;"\s]*)"?/i.exec(a),u=h&&h[1]?h[1].toLowerCase():void 0,d=new TextDecoder(u);return l.arrayBuffer().then(p=>d.decode(p))}}}).then(l=>{Pn.add(e,l);const A=bn[e];delete bn[e];for(let h=0,u=A.length;h<u;h++){const d=A[h];d.onLoad&&d.onLoad(l)}}).catch(l=>{const A=bn[e];if(A===void 0)throw this.manager.itemError(e),l;delete bn[e];for(let h=0,u=A.length;h<u;h++){const d=A[h];d.onError&&d.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}}class Yp extends Jt{constructor(e){super(e)}load(e,t,n,i){const s=this,o=new Qn(this.manager);o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(e,function(a){try{t(s.parse(JSON.parse(a)))}catch(c){i?i(c):console.error(c),s.manager.itemError(e)}},n,i)}parse(e){const t=[];for(let n=0;n<e.length;n++){const i=sr.parse(e[n]);t.push(i)}return t}}class Jp extends Jt{constructor(e){super(e)}load(e,t,n,i){const s=this,o=[],a=new pa,c=new Qn(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(s.withCredentials);let l=0;function A(h){c.load(e[h],function(u){const d=s.parse(u,!0);o[h]={width:d.width,height:d.height,format:d.format,mipmaps:d.mipmaps},l+=1,l===6&&(d.mipmapCount===1&&(a.minFilter=xt),a.image=o,a.format=d.format,a.needsUpdate=!0,t&&t(a))},n,i)}if(Array.isArray(e))for(let h=0,u=e.length;h<u;++h)A(h);else c.load(e,function(h){const u=s.parse(h,!0);if(u.isCubemap){const d=u.mipmaps.length/u.mipmapCount;for(let p=0;p<d;p++){o[p]={mipmaps:[]};for(let m=0;m<u.mipmapCount;m++)o[p].mipmaps.push(u.mipmaps[p*u.mipmapCount+m]),o[p].format=u.format,o[p].width=u.width,o[p].height=u.height}a.image=o}else a.image.width=u.width,a.image.height=u.height,a.mipmaps=u.mipmaps;u.mipmapCount===1&&(a.minFilter=xt),a.format=u.format,a.needsUpdate=!0,t&&t(a)},n,i);return a}}class rr extends Jt{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=this,o=Pn.get(e);if(o!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(o),s.manager.itemEnd(e)},0),o;const a=Zs("img");function c(){A(),Pn.add(e,this),t&&t(this),s.manager.itemEnd(e)}function l(h){A(),i&&i(h),s.manager.itemError(e),s.manager.itemEnd(e)}function A(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),s.manager.itemStart(e),a.src=e,a}}class Xp extends Jt{constructor(e){super(e)}load(e,t,n,i){const s=new lr;s.colorSpace=zt;const o=new rr(this.manager);o.setCrossOrigin(this.crossOrigin),o.setPath(this.path);let a=0;function c(l){o.load(e[l],function(A){s.images[l]=A,a++,a===6&&(s.needsUpdate=!0,t&&t(s))},void 0,i)}for(let l=0;l<e.length;++l)c(l);return s}}class Kp extends Jt{constructor(e){super(e)}load(e,t,n,i){const s=this,o=new mn,a=new Qn(this.manager);return a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(s.withCredentials),a.load(e,function(c){let l;try{l=s.parse(c)}catch(A){if(i!==void 0)i(A);else{console.error(A);return}}l.image!==void 0?o.image=l.image:l.data!==void 0&&(o.image.width=l.width,o.image.height=l.height,o.image.data=l.data),o.wrapS=l.wrapS!==void 0?l.wrapS:nn,o.wrapT=l.wrapT!==void 0?l.wrapT:nn,o.magFilter=l.magFilter!==void 0?l.magFilter:xt,o.minFilter=l.minFilter!==void 0?l.minFilter:xt,o.anisotropy=l.anisotropy!==void 0?l.anisotropy:1,l.colorSpace!==void 0&&(o.colorSpace=l.colorSpace),l.flipY!==void 0&&(o.flipY=l.flipY),l.format!==void 0&&(o.format=l.format),l.type!==void 0&&(o.type=l.type),l.mipmaps!==void 0&&(o.mipmaps=l.mipmaps,o.minFilter=gn),l.mipmapCount===1&&(o.minFilter=xt),l.generateMipmaps!==void 0&&(o.generateMipmaps=l.generateMipmaps),o.needsUpdate=!0,t&&t(o,l)},n,i),o}}class qp extends Jt{constructor(e){super(e)}load(e,t,n,i){const s=new ft,o=new rr(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){s.image=a,s.needsUpdate=!0,t!==void 0&&t(s)},n,i),s}}class ei extends $e{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new pe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class zu extends ei{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy($e.DEFAULT_UP),this.updateMatrix(),this.groundColor=new pe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const uc=new Fe,xA=new S,_A=new S;class ml{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new q(512,512),this.map=null,this.mapPass=null,this.matrix=new Fe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ar,this._frameExtents=new q(1,1),this._viewportCount=1,this._viewports=[new je(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;xA.setFromMatrixPosition(e.matrixWorld),t.position.copy(xA),_A.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(_A),t.updateMatrixWorld(),uc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(uc),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(uc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class Zp extends ml{constructor(){super(new yt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){const t=this.camera,n=ls*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,s=e.distance||t.far;(n!==t.fov||i!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=i,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class Vu extends ei{constructor(e,t,n=0,i=Math.PI/3,s=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy($e.DEFAULT_UP),this.updateMatrix(),this.target=new $e,this.distance=n,this.angle=i,this.penumbra=s,this.decay=o,this.map=null,this.shadow=new Zp}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const EA=new Fe,Ds=new S,dc=new S;class jp extends ml{constructor(){super(new yt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new q(4,2),this._viewportCount=6,this._viewports=[new je(2,1,1,1),new je(0,1,1,1),new je(3,1,1,1),new je(1,1,1,1),new je(3,0,1,1),new je(1,0,1,1)],this._cubeDirections=[new S(1,0,0),new S(-1,0,0),new S(0,0,1),new S(0,0,-1),new S(0,1,0),new S(0,-1,0)],this._cubeUps=[new S(0,1,0),new S(0,1,0),new S(0,1,0),new S(0,1,0),new S(0,0,1),new S(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Ds.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ds),dc.copy(n.position),dc.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(dc),n.updateMatrixWorld(),i.makeTranslation(-Ds.x,-Ds.y,-Ds.z),EA.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(EA)}}class Wu extends ei{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new jp}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class Da extends Aa{constructor(e=-1,t=1,n=1,i=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let s=n-e,o=n+e,a=i+t,c=i-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,A=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,o=s+l*this.view.width,a-=A*this.view.offsetY,c=a-A*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class $p extends ml{constructor(){super(new Da(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Yu extends ei{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy($e.DEFAULT_UP),this.updateMatrix(),this.target=new $e,this.shadow=new $p}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Ju extends ei{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class Xu extends ei{constructor(e,t,n=10,i=10){super(e,t),this.isRectAreaLight=!0,this.type="RectAreaLight",this.width=n,this.height=i}get power(){return this.intensity*this.width*this.height*Math.PI}set power(e){this.intensity=e/(this.width*this.height*Math.PI)}copy(e){return super.copy(e),this.width=e.width,this.height=e.height,this}toJSON(e){const t=super.toJSON(e);return t.object.width=this.width,t.object.height=this.height,t}}class Ku{constructor(){this.isSphericalHarmonics3=!0,this.coefficients=[];for(let e=0;e<9;e++)this.coefficients.push(new S)}set(e){for(let t=0;t<9;t++)this.coefficients[t].copy(e[t]);return this}zero(){for(let e=0;e<9;e++)this.coefficients[e].set(0,0,0);return this}getAt(e,t){const n=e.x,i=e.y,s=e.z,o=this.coefficients;return t.copy(o[0]).multiplyScalar(.282095),t.addScaledVector(o[1],.488603*i),t.addScaledVector(o[2],.488603*s),t.addScaledVector(o[3],.488603*n),t.addScaledVector(o[4],1.092548*(n*i)),t.addScaledVector(o[5],1.092548*(i*s)),t.addScaledVector(o[6],.315392*(3*s*s-1)),t.addScaledVector(o[7],1.092548*(n*s)),t.addScaledVector(o[8],.546274*(n*n-i*i)),t}getIrradianceAt(e,t){const n=e.x,i=e.y,s=e.z,o=this.coefficients;return t.copy(o[0]).multiplyScalar(.886227),t.addScaledVector(o[1],2*.511664*i),t.addScaledVector(o[2],2*.511664*s),t.addScaledVector(o[3],2*.511664*n),t.addScaledVector(o[4],2*.429043*n*i),t.addScaledVector(o[5],2*.429043*i*s),t.addScaledVector(o[6],.743125*s*s-.247708),t.addScaledVector(o[7],2*.429043*n*s),t.addScaledVector(o[8],.429043*(n*n-i*i)),t}add(e){for(let t=0;t<9;t++)this.coefficients[t].add(e.coefficients[t]);return this}addScaledSH(e,t){for(let n=0;n<9;n++)this.coefficients[n].addScaledVector(e.coefficients[n],t);return this}scale(e){for(let t=0;t<9;t++)this.coefficients[t].multiplyScalar(e);return this}lerp(e,t){for(let n=0;n<9;n++)this.coefficients[n].lerp(e.coefficients[n],t);return this}equals(e){for(let t=0;t<9;t++)if(!this.coefficients[t].equals(e.coefficients[t]))return!1;return!0}copy(e){return this.set(e.coefficients)}clone(){return new this.constructor().copy(this)}fromArray(e,t=0){const n=this.coefficients;for(let i=0;i<9;i++)n[i].fromArray(e,t+i*3);return this}toArray(e=[],t=0){const n=this.coefficients;for(let i=0;i<9;i++)n[i].toArray(e,t+i*3);return e}static getBasisAt(e,t){const n=e.x,i=e.y,s=e.z;t[0]=.282095,t[1]=.488603*i,t[2]=.488603*s,t[3]=.488603*n,t[4]=1.092548*n*i,t[5]=1.092548*i*s,t[6]=.315392*(3*s*s-1),t[7]=1.092548*n*s,t[8]=.546274*(n*n-i*i)}}class qu extends ei{constructor(e=new Ku,t=1){super(void 0,t),this.isLightProbe=!0,this.sh=e}copy(e){return super.copy(e),this.sh.copy(e.sh),this}fromJSON(e){return this.intensity=e.intensity,this.sh.fromArray(e.sh),this}toJSON(e){const t=super.toJSON(e);return t.object.sh=this.sh.toArray(),t}}class Ia extends Jt{constructor(e){super(e),this.textures={}}load(e,t,n,i){const s=this,o=new Qn(s.manager);o.setPath(s.path),o.setRequestHeader(s.requestHeader),o.setWithCredentials(s.withCredentials),o.load(e,function(a){try{t(s.parse(JSON.parse(a)))}catch(c){i?i(c):console.error(c),s.manager.itemError(e)}},n,i)}parse(e){const t=this.textures;function n(s){return t[s]===void 0&&console.warn("THREE.MaterialLoader: Undefined texture",s),t[s]}const i=this.createMaterialFromType(e.type);if(e.uuid!==void 0&&(i.uuid=e.uuid),e.name!==void 0&&(i.name=e.name),e.color!==void 0&&i.color!==void 0&&i.color.setHex(e.color),e.roughness!==void 0&&(i.roughness=e.roughness),e.metalness!==void 0&&(i.metalness=e.metalness),e.sheen!==void 0&&(i.sheen=e.sheen),e.sheenColor!==void 0&&(i.sheenColor=new pe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(i.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&i.emissive!==void 0&&i.emissive.setHex(e.emissive),e.specular!==void 0&&i.specular!==void 0&&i.specular.setHex(e.specular),e.specularIntensity!==void 0&&(i.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&i.specularColor!==void 0&&i.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(i.shininess=e.shininess),e.clearcoat!==void 0&&(i.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(i.dispersion=e.dispersion),e.iridescence!==void 0&&(i.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(i.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(i.transmission=e.transmission),e.thickness!==void 0&&(i.thickness=e.thickness),e.attenuationDistance!==void 0&&(i.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&i.attenuationColor!==void 0&&i.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(i.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(i.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(i.fog=e.fog),e.flatShading!==void 0&&(i.flatShading=e.flatShading),e.blending!==void 0&&(i.blending=e.blending),e.combine!==void 0&&(i.combine=e.combine),e.side!==void 0&&(i.side=e.side),e.shadowSide!==void 0&&(i.shadowSide=e.shadowSide),e.opacity!==void 0&&(i.opacity=e.opacity),e.transparent!==void 0&&(i.transparent=e.transparent),e.alphaTest!==void 0&&(i.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(i.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(i.depthFunc=e.depthFunc),e.depthTest!==void 0&&(i.depthTest=e.depthTest),e.depthWrite!==void 0&&(i.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(i.colorWrite=e.colorWrite),e.blendSrc!==void 0&&(i.blendSrc=e.blendSrc),e.blendDst!==void 0&&(i.blendDst=e.blendDst),e.blendEquation!==void 0&&(i.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(i.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(i.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(i.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&i.blendColor!==void 0&&i.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(i.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(i.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(i.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(i.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(i.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(i.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(i.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(i.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(i.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(i.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(i.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(i.rotation=e.rotation),e.linewidth!==void 0&&(i.linewidth=e.linewidth),e.dashSize!==void 0&&(i.dashSize=e.dashSize),e.gapSize!==void 0&&(i.gapSize=e.gapSize),e.scale!==void 0&&(i.scale=e.scale),e.polygonOffset!==void 0&&(i.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(i.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(i.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(i.dithering=e.dithering),e.alphaToCoverage!==void 0&&(i.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(i.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(i.forceSinglePass=e.forceSinglePass),e.visible!==void 0&&(i.visible=e.visible),e.toneMapped!==void 0&&(i.toneMapped=e.toneMapped),e.userData!==void 0&&(i.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?i.vertexColors=e.vertexColors>0:i.vertexColors=e.vertexColors),e.uniforms!==void 0)for(const s in e.uniforms){const o=e.uniforms[s];switch(i.uniforms[s]={},o.type){case"t":i.uniforms[s].value=n(o.value);break;case"c":i.uniforms[s].value=new pe().setHex(o.value);break;case"v2":i.uniforms[s].value=new q().fromArray(o.value);break;case"v3":i.uniforms[s].value=new S().fromArray(o.value);break;case"v4":i.uniforms[s].value=new je().fromArray(o.value);break;case"m3":i.uniforms[s].value=new Qe().fromArray(o.value);break;case"m4":i.uniforms[s].value=new Fe().fromArray(o.value);break;default:i.uniforms[s].value=o.value}}if(e.defines!==void 0&&(i.defines=e.defines),e.vertexShader!==void 0&&(i.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(i.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(i.glslVersion=e.glslVersion),e.extensions!==void 0)for(const s in e.extensions)i.extensions[s]=e.extensions[s];if(e.lights!==void 0&&(i.lights=e.lights),e.clipping!==void 0&&(i.clipping=e.clipping),e.size!==void 0&&(i.size=e.size),e.sizeAttenuation!==void 0&&(i.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(i.map=n(e.map)),e.matcap!==void 0&&(i.matcap=n(e.matcap)),e.alphaMap!==void 0&&(i.alphaMap=n(e.alphaMap)),e.bumpMap!==void 0&&(i.bumpMap=n(e.bumpMap)),e.bumpScale!==void 0&&(i.bumpScale=e.bumpScale),e.normalMap!==void 0&&(i.normalMap=n(e.normalMap)),e.normalMapType!==void 0&&(i.normalMapType=e.normalMapType),e.normalScale!==void 0){let s=e.normalScale;Array.isArray(s)===!1&&(s=[s,s]),i.normalScale=new q().fromArray(s)}return e.displacementMap!==void 0&&(i.displacementMap=n(e.displacementMap)),e.displacementScale!==void 0&&(i.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(i.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(i.roughnessMap=n(e.roughnessMap)),e.metalnessMap!==void 0&&(i.metalnessMap=n(e.metalnessMap)),e.emissiveMap!==void 0&&(i.emissiveMap=n(e.emissiveMap)),e.emissiveIntensity!==void 0&&(i.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(i.specularMap=n(e.specularMap)),e.specularIntensityMap!==void 0&&(i.specularIntensityMap=n(e.specularIntensityMap)),e.specularColorMap!==void 0&&(i.specularColorMap=n(e.specularColorMap)),e.envMap!==void 0&&(i.envMap=n(e.envMap)),e.envMapRotation!==void 0&&i.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(i.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(i.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(i.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(i.lightMap=n(e.lightMap)),e.lightMapIntensity!==void 0&&(i.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(i.aoMap=n(e.aoMap)),e.aoMapIntensity!==void 0&&(i.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(i.gradientMap=n(e.gradientMap)),e.clearcoatMap!==void 0&&(i.clearcoatMap=n(e.clearcoatMap)),e.clearcoatRoughnessMap!==void 0&&(i.clearcoatRoughnessMap=n(e.clearcoatRoughnessMap)),e.clearcoatNormalMap!==void 0&&(i.clearcoatNormalMap=n(e.clearcoatNormalMap)),e.clearcoatNormalScale!==void 0&&(i.clearcoatNormalScale=new q().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(i.iridescenceMap=n(e.iridescenceMap)),e.iridescenceThicknessMap!==void 0&&(i.iridescenceThicknessMap=n(e.iridescenceThicknessMap)),e.transmissionMap!==void 0&&(i.transmissionMap=n(e.transmissionMap)),e.thicknessMap!==void 0&&(i.thicknessMap=n(e.thicknessMap)),e.anisotropyMap!==void 0&&(i.anisotropyMap=n(e.anisotropyMap)),e.sheenColorMap!==void 0&&(i.sheenColorMap=n(e.sheenColorMap)),e.sheenRoughnessMap!==void 0&&(i.sheenRoughnessMap=n(e.sheenRoughnessMap)),i}setTextures(e){return this.textures=e,this}createMaterialFromType(e){return Ia.createMaterialFromType(e)}static createMaterialFromType(e){const t={ShadowMaterial:Tu,SpriteMaterial:el,RawShaderMaterial:bu,ShaderMaterial:hn,PointsMaterial:nl,MeshPhysicalMaterial:Du,MeshStandardMaterial:Al,MeshPhongMaterial:Iu,MeshToonMaterial:Pu,MeshNormalMaterial:Ru,MeshLambertMaterial:Fu,MeshDepthMaterial:hl,MeshDistanceMaterial:ul,MeshBasicMaterial:jn,MeshMatcapMaterial:Lu,LineDashedMaterial:Uu,LineBasicMaterial:Qt,Material:It};return new t[e]}}class Rc{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,i=e.length;n<i;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}class Zu extends ke{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){const e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}}class ju extends Jt{constructor(e){super(e)}load(e,t,n,i){const s=this,o=new Qn(s.manager);o.setPath(s.path),o.setRequestHeader(s.requestHeader),o.setWithCredentials(s.withCredentials),o.load(e,function(a){try{t(s.parse(JSON.parse(a)))}catch(c){i?i(c):console.error(c),s.manager.itemError(e)}},n,i)}parse(e){const t={},n={};function i(d,p){if(t[p]!==void 0)return t[p];const g=d.interleavedBuffers[p],f=s(d,g.buffer),_=is(g.type,f),x=new da(_,g.stride);return x.uuid=g.uuid,t[p]=x,x}function s(d,p){if(n[p]!==void 0)return n[p];const g=d.arrayBuffers[p],f=new Uint32Array(g).buffer;return n[p]=f,f}const o=e.isInstancedBufferGeometry?new Zu:new ke,a=e.data.index;if(a!==void 0){const d=is(a.type,a.array);o.setIndex(new tt(d,1))}const c=e.data.attributes;for(const d in c){const p=c[d];let m;if(p.isInterleavedBufferAttribute){const g=i(e.data,p.data);m=new Ii(g,p.itemSize,p.offset,p.normalized)}else{const g=is(p.type,p.array),f=p.isInstancedBufferAttribute?hs:tt;m=new f(g,p.itemSize,p.normalized)}p.name!==void 0&&(m.name=p.name),p.usage!==void 0&&m.setUsage(p.usage),o.setAttribute(d,m)}const l=e.data.morphAttributes;if(l)for(const d in l){const p=l[d],m=[];for(let g=0,f=p.length;g<f;g++){const _=p[g];let x;if(_.isInterleavedBufferAttribute){const w=i(e.data,_.data);x=new Ii(w,_.itemSize,_.offset,_.normalized)}else{const w=is(_.type,_.array);x=new tt(w,_.itemSize,_.normalized)}_.name!==void 0&&(x.name=_.name),m.push(x)}o.morphAttributes[d]=m}e.data.morphTargetsRelative&&(o.morphTargetsRelative=!0);const h=e.data.groups||e.data.drawcalls||e.data.offsets;if(h!==void 0)for(let d=0,p=h.length;d!==p;++d){const m=h[d];o.addGroup(m.start,m.count,m.materialIndex)}const u=e.data.boundingSphere;if(u!==void 0){const d=new S;u.center!==void 0&&d.fromArray(u.center),o.boundingSphere=new Dt(d,u.radius)}return e.name&&(o.name=e.name),e.userData&&(o.userData=e.userData),o}}class eg extends Jt{constructor(e){super(e)}load(e,t,n,i){const s=this,o=this.path===""?Rc.extractUrlBase(e):this.path;this.resourcePath=this.resourcePath||o;const a=new Qn(this.manager);a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(e,function(c){let l=null;try{l=JSON.parse(c)}catch(h){i!==void 0&&i(h),console.error("THREE:ObjectLoader: Can't parse "+e+".",h.message);return}const A=l.metadata;if(A===void 0||A.type===void 0||A.type.toLowerCase()==="geometry"){i!==void 0&&i(new Error("THREE.ObjectLoader: Can't load "+e)),console.error("THREE.ObjectLoader: Can't load "+e);return}s.parse(l,t)},n,i)}async loadAsync(e,t){const n=this,i=this.path===""?Rc.extractUrlBase(e):this.path;this.resourcePath=this.resourcePath||i;const s=new Qn(this.manager);s.setPath(this.path),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials);const o=await s.loadAsync(e,t),a=JSON.parse(o),c=a.metadata;if(c===void 0||c.type===void 0||c.type.toLowerCase()==="geometry")throw new Error("THREE.ObjectLoader: Can't load "+e);return await n.parseAsync(a)}parse(e,t){const n=this.parseAnimations(e.animations),i=this.parseShapes(e.shapes),s=this.parseGeometries(e.geometries,i),o=this.parseImages(e.images,function(){t!==void 0&&t(l)}),a=this.parseTextures(e.textures,o),c=this.parseMaterials(e.materials,a),l=this.parseObject(e.object,s,c,a,n),A=this.parseSkeletons(e.skeletons,l);if(this.bindSkeletons(l,A),this.bindLightTargets(l),t!==void 0){let h=!1;for(const u in o)if(o[u].data instanceof HTMLImageElement){h=!0;break}h===!1&&t(l)}return l}async parseAsync(e){const t=this.parseAnimations(e.animations),n=this.parseShapes(e.shapes),i=this.parseGeometries(e.geometries,n),s=await this.parseImagesAsync(e.images),o=this.parseTextures(e.textures,s),a=this.parseMaterials(e.materials,o),c=this.parseObject(e.object,i,a,o,t),l=this.parseSkeletons(e.skeletons,c);return this.bindSkeletons(c,l),this.bindLightTargets(c),c}parseShapes(e){const t={};if(e!==void 0)for(let n=0,i=e.length;n<i;n++){const s=new Ci().fromJSON(e[n]);t[s.uuid]=s}return t}parseSkeletons(e,t){const n={},i={};if(t.traverse(function(s){s.isBone&&(i[s.uuid]=s)}),e!==void 0)for(let s=0,o=e.length;s<o;s++){const a=new fa().fromJSON(e[s],i);n[a.uuid]=a}return n}parseGeometries(e,t){const n={};if(e!==void 0){const i=new ju;for(let s=0,o=e.length;s<o;s++){let a;const c=e[s];switch(c.type){case"BufferGeometry":case"InstancedBufferGeometry":a=i.parse(c);break;default:c.type in wA?a=wA[c.type].fromJSON(c,t):console.warn(`THREE.ObjectLoader: Unsupported geometry type "${c.type}"`)}a.uuid=c.uuid,c.name!==void 0&&(a.name=c.name),c.userData!==void 0&&(a.userData=c.userData),n[c.uuid]=a}}return n}parseMaterials(e,t){const n={},i={};if(e!==void 0){const s=new Ia;s.setTextures(t);for(let o=0,a=e.length;o<a;o++){const c=e[o];n[c.uuid]===void 0&&(n[c.uuid]=s.parse(c)),i[c.uuid]=n[c.uuid]}}return i}parseAnimations(e){const t={};if(e!==void 0)for(let n=0;n<e.length;n++){const i=e[n],s=sr.parse(i);t[s.uuid]=s}return t}parseImages(e,t){const n=this,i={};let s;function o(c){return n.manager.itemStart(c),s.load(c,function(){n.manager.itemEnd(c)},void 0,function(){n.manager.itemError(c),n.manager.itemEnd(c)})}function a(c){if(typeof c=="string"){const l=c,A=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(l)?l:n.resourcePath+l;return o(A)}else return c.data?{data:is(c.type,c.data),width:c.width,height:c.height}:null}if(e!==void 0&&e.length>0){const c=new gl(t);s=new rr(c),s.setCrossOrigin(this.crossOrigin);for(let l=0,A=e.length;l<A;l++){const h=e[l],u=h.url;if(Array.isArray(u)){const d=[];for(let p=0,m=u.length;p<m;p++){const g=u[p],f=a(g);f!==null&&(f instanceof HTMLImageElement?d.push(f):d.push(new mn(f.data,f.width,f.height)))}i[h.uuid]=new Ei(d)}else{const d=a(h.url);i[h.uuid]=new Ei(d)}}}return i}async parseImagesAsync(e){const t=this,n={};let i;async function s(o){if(typeof o=="string"){const a=o,c=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(a)?a:t.resourcePath+a;return await i.loadAsync(c)}else return o.data?{data:is(o.type,o.data),width:o.width,height:o.height}:null}if(e!==void 0&&e.length>0){i=new rr(this.manager),i.setCrossOrigin(this.crossOrigin);for(let o=0,a=e.length;o<a;o++){const c=e[o],l=c.url;if(Array.isArray(l)){const A=[];for(let h=0,u=l.length;h<u;h++){const d=l[h],p=await s(d);p!==null&&(p instanceof HTMLImageElement?A.push(p):A.push(new mn(p.data,p.width,p.height)))}n[c.uuid]=new Ei(A)}else{const A=await s(c.url);n[c.uuid]=new Ei(A)}}}return n}parseTextures(e,t){function n(s,o){return typeof s=="number"?s:(console.warn("THREE.ObjectLoader.parseTexture: Constant should be in numeric form.",s),o[s])}const i={};if(e!==void 0)for(let s=0,o=e.length;s<o;s++){const a=e[s];a.image===void 0&&console.warn('THREE.ObjectLoader: No "image" specified for',a.uuid),t[a.image]===void 0&&console.warn("THREE.ObjectLoader: Undefined image",a.image);const c=t[a.image],l=c.data;let A;Array.isArray(l)?(A=new lr,l.length===6&&(A.needsUpdate=!0)):(l&&l.data?A=new mn:A=new ft,l&&(A.needsUpdate=!0)),A.source=c,A.uuid=a.uuid,a.name!==void 0&&(A.name=a.name),a.mapping!==void 0&&(A.mapping=n(a.mapping,tg)),a.channel!==void 0&&(A.channel=a.channel),a.offset!==void 0&&A.offset.fromArray(a.offset),a.repeat!==void 0&&A.repeat.fromArray(a.repeat),a.center!==void 0&&A.center.fromArray(a.center),a.rotation!==void 0&&(A.rotation=a.rotation),a.wrap!==void 0&&(A.wrapS=n(a.wrap[0],vA),A.wrapT=n(a.wrap[1],vA)),a.format!==void 0&&(A.format=a.format),a.internalFormat!==void 0&&(A.internalFormat=a.internalFormat),a.type!==void 0&&(A.type=a.type),a.colorSpace!==void 0&&(A.colorSpace=a.colorSpace),a.minFilter!==void 0&&(A.minFilter=n(a.minFilter,MA)),a.magFilter!==void 0&&(A.magFilter=n(a.magFilter,MA)),a.anisotropy!==void 0&&(A.anisotropy=a.anisotropy),a.flipY!==void 0&&(A.flipY=a.flipY),a.generateMipmaps!==void 0&&(A.generateMipmaps=a.generateMipmaps),a.premultiplyAlpha!==void 0&&(A.premultiplyAlpha=a.premultiplyAlpha),a.unpackAlignment!==void 0&&(A.unpackAlignment=a.unpackAlignment),a.compareFunction!==void 0&&(A.compareFunction=a.compareFunction),a.userData!==void 0&&(A.userData=a.userData),i[a.uuid]=A}return i}parseObject(e,t,n,i,s){let o;function a(u){return t[u]===void 0&&console.warn("THREE.ObjectLoader: Undefined geometry",u),t[u]}function c(u){if(u!==void 0){if(Array.isArray(u)){const d=[];for(let p=0,m=u.length;p<m;p++){const g=u[p];n[g]===void 0&&console.warn("THREE.ObjectLoader: Undefined material",g),d.push(n[g])}return d}return n[u]===void 0&&console.warn("THREE.ObjectLoader: Undefined material",u),n[u]}}function l(u){return i[u]===void 0&&console.warn("THREE.ObjectLoader: Undefined texture",u),i[u]}let A,h;switch(e.type){case"Scene":o=new cu,e.background!==void 0&&(Number.isInteger(e.background)?o.background=new pe(e.background):o.background=l(e.background)),e.environment!==void 0&&(o.environment=l(e.environment)),e.fog!==void 0&&(e.fog.type==="Fog"?o.fog=new ua(e.fog.color,e.fog.near,e.fog.far):e.fog.type==="FogExp2"&&(o.fog=new ha(e.fog.color,e.fog.density)),e.fog.name!==""&&(o.fog.name=e.fog.name)),e.backgroundBlurriness!==void 0&&(o.backgroundBlurriness=e.backgroundBlurriness),e.backgroundIntensity!==void 0&&(o.backgroundIntensity=e.backgroundIntensity),e.backgroundRotation!==void 0&&o.backgroundRotation.fromArray(e.backgroundRotation),e.environmentIntensity!==void 0&&(o.environmentIntensity=e.environmentIntensity),e.environmentRotation!==void 0&&o.environmentRotation.fromArray(e.environmentRotation);break;case"PerspectiveCamera":o=new yt(e.fov,e.aspect,e.near,e.far),e.focus!==void 0&&(o.focus=e.focus),e.zoom!==void 0&&(o.zoom=e.zoom),e.filmGauge!==void 0&&(o.filmGauge=e.filmGauge),e.filmOffset!==void 0&&(o.filmOffset=e.filmOffset),e.view!==void 0&&(o.view=Object.assign({},e.view));break;case"OrthographicCamera":o=new Da(e.left,e.right,e.top,e.bottom,e.near,e.far),e.zoom!==void 0&&(o.zoom=e.zoom),e.view!==void 0&&(o.view=Object.assign({},e.view));break;case"AmbientLight":o=new Ju(e.color,e.intensity);break;case"DirectionalLight":o=new Yu(e.color,e.intensity),o.target=e.target||"";break;case"PointLight":o=new Wu(e.color,e.intensity,e.distance,e.decay);break;case"RectAreaLight":o=new Xu(e.color,e.intensity,e.width,e.height);break;case"SpotLight":o=new Vu(e.color,e.intensity,e.distance,e.angle,e.penumbra,e.decay),o.target=e.target||"";break;case"HemisphereLight":o=new zu(e.color,e.groundColor,e.intensity);break;case"LightProbe":o=new qu().fromJSON(e);break;case"SkinnedMesh":A=a(e.geometry),h=c(e.material),o=new uu(A,h),e.bindMode!==void 0&&(o.bindMode=e.bindMode),e.bindMatrix!==void 0&&o.bindMatrix.fromArray(e.bindMatrix),e.skeleton!==void 0&&(o.skeleton=e.skeleton);break;case"Mesh":A=a(e.geometry),h=c(e.material),o=new wt(A,h);break;case"InstancedMesh":A=a(e.geometry),h=c(e.material);const u=e.count,d=e.instanceMatrix,p=e.instanceColor;o=new du(A,h,u),o.instanceMatrix=new hs(new Float32Array(d.array),16),p!==void 0&&(o.instanceColor=new hs(new Float32Array(p.array),p.itemSize));break;case"BatchedMesh":A=a(e.geometry),h=c(e.material),o=new fu(e.maxInstanceCount,e.maxVertexCount,e.maxIndexCount,h),o.geometry=A,o.perObjectFrustumCulled=e.perObjectFrustumCulled,o.sortObjects=e.sortObjects,o._drawRanges=e.drawRanges,o._reservedRanges=e.reservedRanges,o._visibility=e.visibility,o._active=e.active,o._bounds=e.bounds.map(m=>{const g=new Ot;g.min.fromArray(m.boxMin),g.max.fromArray(m.boxMax);const f=new Dt;return f.radius=m.sphereRadius,f.center.fromArray(m.sphereCenter),{boxInitialized:m.boxInitialized,box:g,sphereInitialized:m.sphereInitialized,sphere:f}}),o._maxInstanceCount=e.maxInstanceCount,o._maxVertexCount=e.maxVertexCount,o._maxIndexCount=e.maxIndexCount,o._geometryInitialized=e.geometryInitialized,o._geometryCount=e.geometryCount,o._matricesTexture=l(e.matricesTexture.uuid),e.colorsTexture!==void 0&&(o._colorsTexture=l(e.colorsTexture.uuid));break;case"LOD":o=new hu;break;case"Line":o=new qn(a(e.geometry),c(e.material));break;case"LineLoop":o=new pu(a(e.geometry),c(e.material));break;case"LineSegments":o=new vn(a(e.geometry),c(e.material));break;case"PointCloud":case"Points":o=new gu(a(e.geometry),c(e.material));break;case"Sprite":o=new Au(c(e.material));break;case"Group":o=new ss;break;case"Bone":o=new tl;break;default:o=new $e}if(o.uuid=e.uuid,e.name!==void 0&&(o.name=e.name),e.matrix!==void 0?(o.matrix.fromArray(e.matrix),e.matrixAutoUpdate!==void 0&&(o.matrixAutoUpdate=e.matrixAutoUpdate),o.matrixAutoUpdate&&o.matrix.decompose(o.position,o.quaternion,o.scale)):(e.position!==void 0&&o.position.fromArray(e.position),e.rotation!==void 0&&o.rotation.fromArray(e.rotation),e.quaternion!==void 0&&o.quaternion.fromArray(e.quaternion),e.scale!==void 0&&o.scale.fromArray(e.scale)),e.up!==void 0&&o.up.fromArray(e.up),e.castShadow!==void 0&&(o.castShadow=e.castShadow),e.receiveShadow!==void 0&&(o.receiveShadow=e.receiveShadow),e.shadow&&(e.shadow.intensity!==void 0&&(o.shadow.intensity=e.shadow.intensity),e.shadow.bias!==void 0&&(o.shadow.bias=e.shadow.bias),e.shadow.normalBias!==void 0&&(o.shadow.normalBias=e.shadow.normalBias),e.shadow.radius!==void 0&&(o.shadow.radius=e.shadow.radius),e.shadow.mapSize!==void 0&&o.shadow.mapSize.fromArray(e.shadow.mapSize),e.shadow.camera!==void 0&&(o.shadow.camera=this.parseObject(e.shadow.camera))),e.visible!==void 0&&(o.visible=e.visible),e.frustumCulled!==void 0&&(o.frustumCulled=e.frustumCulled),e.renderOrder!==void 0&&(o.renderOrder=e.renderOrder),e.userData!==void 0&&(o.userData=e.userData),e.layers!==void 0&&(o.layers.mask=e.layers),e.children!==void 0){const u=e.children;for(let d=0;d<u.length;d++)o.add(this.parseObject(u[d],t,n,i,s))}if(e.animations!==void 0){const u=e.animations;for(let d=0;d<u.length;d++){const p=u[d];o.animations.push(s[p])}}if(e.type==="LOD"){e.autoUpdate!==void 0&&(o.autoUpdate=e.autoUpdate);const u=e.levels;for(let d=0;d<u.length;d++){const p=u[d],m=o.getObjectByProperty("uuid",p.object);m!==void 0&&o.addLevel(m,p.distance,p.hysteresis)}}return o}bindSkeletons(e,t){Object.keys(t).length!==0&&e.traverse(function(n){if(n.isSkinnedMesh===!0&&n.skeleton!==void 0){const i=t[n.skeleton];i===void 0?console.warn("THREE.ObjectLoader: No skeleton found with UUID:",n.skeleton):n.bind(i,n.bindMatrix)}})}bindLightTargets(e){e.traverse(function(t){if(t.isDirectionalLight||t.isSpotLight){const n=t.target,i=e.getObjectByProperty("uuid",n);i!==void 0?t.target=i:t.target=new $e}})}}const tg={UVMapping:$o,CubeReflectionMapping:Nn,CubeRefractionMapping:Kn,EquirectangularReflectionMapping:Gs,EquirectangularRefractionMapping:zs,CubeUVReflectionMapping:us},vA={RepeatWrapping:Vs,ClampToEdgeWrapping:nn,MirroredRepeatWrapping:Ws},MA={NearestFilter:Bt,NearestMipmapNearestFilter:Qc,NearestMipmapLinearFilter:ns,LinearFilter:xt,LinearMipmapNearestFilter:Rs,LinearMipmapLinearFilter:gn};class ng extends Jt{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=this,o=Pn.get(e);if(o!==void 0){if(s.manager.itemStart(e),o.then){o.then(l=>{t&&t(l),s.manager.itemEnd(e)}).catch(l=>{i&&i(l)});return}return setTimeout(function(){t&&t(o),s.manager.itemEnd(e)},0),o}const a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader;const c=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(l){return Pn.add(e,l),t&&t(l),s.manager.itemEnd(e),l}).catch(function(l){i&&i(l),Pn.remove(e),s.manager.itemError(e),s.manager.itemEnd(e)});Pn.add(e,c),s.manager.itemStart(e)}}let $r;class wl{static getContext(){return $r===void 0&&($r=new(window.AudioContext||window.webkitAudioContext)),$r}static setContext(e){$r=e}}class ig extends Jt{constructor(e){super(e)}load(e,t,n,i){const s=this,o=new Qn(this.manager);o.setResponseType("arraybuffer"),o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(e,function(c){try{const l=c.slice(0);wl.getContext().decodeAudioData(l,function(h){t(h)}).catch(a)}catch(l){a(l)}},n,i);function a(c){i?i(c):console.error(c),s.manager.itemError(e)}}}const yA=new Fe,BA=new Fe,li=new Fe;class sg{constructor(){this.type="StereoCamera",this.aspect=1,this.eyeSep=.064,this.cameraL=new yt,this.cameraL.layers.enable(1),this.cameraL.matrixAutoUpdate=!1,this.cameraR=new yt,this.cameraR.layers.enable(2),this.cameraR.matrixAutoUpdate=!1,this._cache={focus:null,fov:null,aspect:null,near:null,far:null,zoom:null,eyeSep:null}}update(e){const t=this._cache;if(t.focus!==e.focus||t.fov!==e.fov||t.aspect!==e.aspect*this.aspect||t.near!==e.near||t.far!==e.far||t.zoom!==e.zoom||t.eyeSep!==this.eyeSep){t.focus=e.focus,t.fov=e.fov,t.aspect=e.aspect*this.aspect,t.near=e.near,t.far=e.far,t.zoom=e.zoom,t.eyeSep=this.eyeSep,li.copy(e.projectionMatrix);const i=t.eyeSep/2,s=i*t.near/t.focus,o=t.near*Math.tan(Bi*t.fov*.5)/t.zoom;let a,c;BA.elements[12]=-i,yA.elements[12]=i,a=-o*t.aspect+s,c=o*t.aspect+s,li.elements[0]=2*t.near/(c-a),li.elements[8]=(c+a)/(c-a),this.cameraL.projectionMatrix.copy(li),a=-o*t.aspect-s,c=o*t.aspect-s,li.elements[0]=2*t.near/(c-a),li.elements[8]=(c+a)/(c-a),this.cameraR.projectionMatrix.copy(li)}this.cameraL.matrixWorld.copy(e.matrixWorld).multiply(BA),this.cameraR.matrixWorld.copy(e.matrixWorld).multiply(yA)}}class $u extends yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}}class ed{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=CA(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=CA();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}function CA(){return performance.now()}const Ai=new S,SA=new Yt,rg=new S,hi=new S;class og extends $e{constructor(){super(),this.type="AudioListener",this.context=wl.getContext(),this.gain=this.context.createGain(),this.gain.connect(this.context.destination),this.filter=null,this.timeDelta=0,this._clock=new ed}getInput(){return this.gain}removeFilter(){return this.filter!==null&&(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination),this.gain.connect(this.context.destination),this.filter=null),this}getFilter(){return this.filter}setFilter(e){return this.filter!==null?(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination)):this.gain.disconnect(this.context.destination),this.filter=e,this.gain.connect(this.filter),this.filter.connect(this.context.destination),this}getMasterVolume(){return this.gain.gain.value}setMasterVolume(e){return this.gain.gain.setTargetAtTime(e,this.context.currentTime,.01),this}updateMatrixWorld(e){super.updateMatrixWorld(e);const t=this.context.listener,n=this.up;if(this.timeDelta=this._clock.getDelta(),this.matrixWorld.decompose(Ai,SA,rg),hi.set(0,0,-1).applyQuaternion(SA),t.positionX){const i=this.context.currentTime+this.timeDelta;t.positionX.linearRampToValueAtTime(Ai.x,i),t.positionY.linearRampToValueAtTime(Ai.y,i),t.positionZ.linearRampToValueAtTime(Ai.z,i),t.forwardX.linearRampToValueAtTime(hi.x,i),t.forwardY.linearRampToValueAtTime(hi.y,i),t.forwardZ.linearRampToValueAtTime(hi.z,i),t.upX.linearRampToValueAtTime(n.x,i),t.upY.linearRampToValueAtTime(n.y,i),t.upZ.linearRampToValueAtTime(n.z,i)}else t.setPosition(Ai.x,Ai.y,Ai.z),t.setOrientation(hi.x,hi.y,hi.z,n.x,n.y,n.z)}}class td extends $e{constructor(e){super(),this.type="Audio",this.listener=e,this.context=e.context,this.gain=this.context.createGain(),this.gain.connect(e.getInput()),this.autoplay=!1,this.buffer=null,this.detune=0,this.loop=!1,this.loopStart=0,this.loopEnd=0,this.offset=0,this.duration=void 0,this.playbackRate=1,this.isPlaying=!1,this.hasPlaybackControl=!0,this.source=null,this.sourceType="empty",this._startedAt=0,this._progress=0,this._connected=!1,this.filters=[]}getOutput(){return this.gain}setNodeSource(e){return this.hasPlaybackControl=!1,this.sourceType="audioNode",this.source=e,this.connect(),this}setMediaElementSource(e){return this.hasPlaybackControl=!1,this.sourceType="mediaNode",this.source=this.context.createMediaElementSource(e),this.connect(),this}setMediaStreamSource(e){return this.hasPlaybackControl=!1,this.sourceType="mediaStreamNode",this.source=this.context.createMediaStreamSource(e),this.connect(),this}setBuffer(e){return this.buffer=e,this.sourceType="buffer",this.autoplay&&this.play(),this}play(e=0){if(this.isPlaying===!0){console.warn("THREE.Audio: Audio is already playing.");return}if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}this._startedAt=this.context.currentTime+e;const t=this.context.createBufferSource();return t.buffer=this.buffer,t.loop=this.loop,t.loopStart=this.loopStart,t.loopEnd=this.loopEnd,t.onended=this.onEnded.bind(this),t.start(this._startedAt,this._progress+this.offset,this.duration),this.isPlaying=!0,this.source=t,this.setDetune(this.detune),this.setPlaybackRate(this.playbackRate),this.connect()}pause(){if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}return this.isPlaying===!0&&(this._progress+=Math.max(this.context.currentTime-this._startedAt,0)*this.playbackRate,this.loop===!0&&(this._progress=this._progress%(this.duration||this.buffer.duration)),this.source.stop(),this.source.onended=null,this.isPlaying=!1),this}stop(e=0){if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}return this._progress=0,this.source!==null&&(this.source.stop(this.context.currentTime+e),this.source.onended=null),this.isPlaying=!1,this}connect(){if(this.filters.length>0){this.source.connect(this.filters[0]);for(let e=1,t=this.filters.length;e<t;e++)this.filters[e-1].connect(this.filters[e]);this.filters[this.filters.length-1].connect(this.getOutput())}else this.source.connect(this.getOutput());return this._connected=!0,this}disconnect(){if(this._connected!==!1){if(this.filters.length>0){this.source.disconnect(this.filters[0]);for(let e=1,t=this.filters.length;e<t;e++)this.filters[e-1].disconnect(this.filters[e]);this.filters[this.filters.length-1].disconnect(this.getOutput())}else this.source.disconnect(this.getOutput());return this._connected=!1,this}}getFilters(){return this.filters}setFilters(e){return e||(e=[]),this._connected===!0?(this.disconnect(),this.filters=e.slice(),this.connect()):this.filters=e.slice(),this}setDetune(e){return this.detune=e,this.isPlaying===!0&&this.source.detune!==void 0&&this.source.detune.setTargetAtTime(this.detune,this.context.currentTime,.01),this}getDetune(){return this.detune}getFilter(){return this.getFilters()[0]}setFilter(e){return this.setFilters(e?[e]:[])}setPlaybackRate(e){if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}return this.playbackRate=e,this.isPlaying===!0&&this.source.playbackRate.setTargetAtTime(this.playbackRate,this.context.currentTime,.01),this}getPlaybackRate(){return this.playbackRate}onEnded(){this.isPlaying=!1,this._progress=0}getLoop(){return this.hasPlaybackControl===!1?(console.warn("THREE.Audio: this Audio has no playback control."),!1):this.loop}setLoop(e){if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}return this.loop=e,this.isPlaying===!0&&(this.source.loop=this.loop),this}setLoopStart(e){return this.loopStart=e,this}setLoopEnd(e){return this.loopEnd=e,this}getVolume(){return this.gain.gain.value}setVolume(e){return this.gain.gain.setTargetAtTime(e,this.context.currentTime,.01),this}copy(e,t){return super.copy(e,t),e.sourceType!=="buffer"?(console.warn("THREE.Audio: Audio source type cannot be copied."),this):(this.autoplay=e.autoplay,this.buffer=e.buffer,this.detune=e.detune,this.loop=e.loop,this.loopStart=e.loopStart,this.loopEnd=e.loopEnd,this.offset=e.offset,this.duration=e.duration,this.playbackRate=e.playbackRate,this.hasPlaybackControl=e.hasPlaybackControl,this.sourceType=e.sourceType,this.filters=e.filters.slice(),this)}clone(e){return new this.constructor(this.listener).copy(this,e)}}const ui=new S,TA=new Yt,ag=new S,di=new S;class cg extends td{constructor(e){super(e),this.panner=this.context.createPanner(),this.panner.panningModel="HRTF",this.panner.connect(this.gain)}connect(){super.connect(),this.panner.connect(this.gain)}disconnect(){super.disconnect(),this.panner.disconnect(this.gain)}getOutput(){return this.panner}getRefDistance(){return this.panner.refDistance}setRefDistance(e){return this.panner.refDistance=e,this}getRolloffFactor(){return this.panner.rolloffFactor}setRolloffFactor(e){return this.panner.rolloffFactor=e,this}getDistanceModel(){return this.panner.distanceModel}setDistanceModel(e){return this.panner.distanceModel=e,this}getMaxDistance(){return this.panner.maxDistance}setMaxDistance(e){return this.panner.maxDistance=e,this}setDirectionalCone(e,t,n){return this.panner.coneInnerAngle=e,this.panner.coneOuterAngle=t,this.panner.coneOuterGain=n,this}updateMatrixWorld(e){if(super.updateMatrixWorld(e),this.hasPlaybackControl===!0&&this.isPlaying===!1)return;this.matrixWorld.decompose(ui,TA,ag),di.set(0,0,1).applyQuaternion(TA);const t=this.panner;if(t.positionX){const n=this.context.currentTime+this.listener.timeDelta;t.positionX.linearRampToValueAtTime(ui.x,n),t.positionY.linearRampToValueAtTime(ui.y,n),t.positionZ.linearRampToValueAtTime(ui.z,n),t.orientationX.linearRampToValueAtTime(di.x,n),t.orientationY.linearRampToValueAtTime(di.y,n),t.orientationZ.linearRampToValueAtTime(di.z,n)}else t.setPosition(ui.x,ui.y,ui.z),t.setOrientation(di.x,di.y,di.z)}}class lg{constructor(e,t=2048){this.analyser=e.context.createAnalyser(),this.analyser.fftSize=t,this.data=new Uint8Array(this.analyser.frequencyBinCount),e.getOutput().connect(this.analyser)}getFrequencyData(){return this.analyser.getByteFrequencyData(this.data),this.data}getAverageFrequency(){let e=0;const t=this.getFrequencyData();for(let n=0;n<t.length;n++)e+=t[n];return e/t.length}}class nd{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,s,o;switch(t){case"quaternion":i=this._slerp,s=this._slerpAdditive,o=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,o=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,o=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=o,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){const n=this.buffer,i=this.valueSize,s=e*i+i;let o=this.cumulativeWeight;if(o===0){for(let a=0;a!==i;++a)n[s+a]=n[a];o=t}else{o+=t;const a=t/o;this._mixBufferRegion(n,s,0,a,i)}this.cumulativeWeight=o}accumulateAdditive(e){const t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){const t=this.valueSize,n=this.buffer,i=e*t+t,s=this.cumulativeWeight,o=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){const c=t*this._origIndex;this._mixBufferRegion(n,i,c,1-s,t)}o>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let c=t,l=t+t;c!==l;++c)if(n[c]!==n[c+t]){a.setValue(n,i);break}}saveOriginalState(){const e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let s=n,o=i;s!==o;++s)t[s]=t[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){const e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){const e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){const e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,s){if(i>=.5)for(let o=0;o!==s;++o)e[t+o]=e[n+o]}_slerp(e,t,n,i){Yt.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,s){const o=this._workIndex*s;Yt.multiplyQuaternionsFlat(e,o,e,t,e,n),Yt.slerpFlat(e,t,e,t,e,o,i)}_lerp(e,t,n,i,s){const o=1-i;for(let a=0;a!==s;++a){const c=t+a;e[c]=e[c]*o+e[n+a]*i}}_lerpAdditive(e,t,n,i,s){for(let o=0;o!==s;++o){const a=t+o;e[a]=e[a]+e[n+o]*i}}}const xl="\\[\\]\\.:\\/",Ag=new RegExp("["+xl+"]","g"),_l="[^"+xl+"]",hg="[^"+xl.replace("\\.","")+"]",ug=/((?:WC+[\/:])*)/.source.replace("WC",_l),dg=/(WCOD+)?/.source.replace("WCOD",hg),fg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",_l),pg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",_l),gg=new RegExp("^"+ug+dg+fg+pg+"$"),mg=["material","materials","bones","map"];class wg{constructor(e,t,n){const i=n||Ze.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class Ze{constructor(e,t,n){this.path=t,this.parsedPath=n||Ze.parseTrackName(t),this.node=Ze.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new Ze.Composite(e,t,n):new Ze(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ag,"")}static parseTrackName(e){const t=gg.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){const s=n.nodeName.substring(i+1);mg.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(s){for(let o=0;o<s.length;o++){const a=s[o];if(a.name===t||a.uuid===t)return a;const c=n(a.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,i=t.propertyName;let s=t.propertyIndex;if(e||(e=Ze.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let A=0;A<e.length;A++)if(e[A].name===l){l=A;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}const o=e[i];if(o===void 0){const l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}Ze.Composite=wg;Ze.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ze.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ze.prototype.GetterByBindingType=[Ze.prototype._getValue_direct,Ze.prototype._getValue_array,Ze.prototype._getValue_arrayElement,Ze.prototype._getValue_toArray];Ze.prototype.SetterByBindingTypeAndVersioning=[[Ze.prototype._setValue_direct,Ze.prototype._setValue_direct_setNeedsUpdate,Ze.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_array,Ze.prototype._setValue_array_setNeedsUpdate,Ze.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_arrayElement,Ze.prototype._setValue_arrayElement_setNeedsUpdate,Ze.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_fromArray,Ze.prototype._setValue_fromArray_setNeedsUpdate,Ze.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class xg{constructor(){this.isAnimationObjectGroup=!0,this.uuid=Zt(),this._objects=Array.prototype.slice.call(arguments),this.nCachedObjects_=0;const e={};this._indicesByUUID=e;for(let n=0,i=arguments.length;n!==i;++n)e[arguments[n].uuid]=n;this._paths=[],this._parsedPaths=[],this._bindings=[],this._bindingsIndicesByPath={};const t=this;this.stats={objects:{get total(){return t._objects.length},get inUse(){return this.total-t.nCachedObjects_}},get bindingsPerObject(){return t._bindings.length}}}add(){const e=this._objects,t=this._indicesByUUID,n=this._paths,i=this._parsedPaths,s=this._bindings,o=s.length;let a,c=e.length,l=this.nCachedObjects_;for(let A=0,h=arguments.length;A!==h;++A){const u=arguments[A],d=u.uuid;let p=t[d];if(p===void 0){p=c++,t[d]=p,e.push(u);for(let m=0,g=o;m!==g;++m)s[m].push(new Ze(u,n[m],i[m]))}else if(p<l){a=e[p];const m=--l,g=e[m];t[g.uuid]=p,e[p]=g,t[d]=m,e[m]=u;for(let f=0,_=o;f!==_;++f){const x=s[f],w=x[m];let D=x[p];x[p]=w,D===void 0&&(D=new Ze(u,n[f],i[f])),x[m]=D}}else e[p]!==a&&console.error("THREE.AnimationObjectGroup: Different objects with the same UUID detected. Clean the caches or recreate your infrastructure when reloading scenes.")}this.nCachedObjects_=l}remove(){const e=this._objects,t=this._indicesByUUID,n=this._bindings,i=n.length;let s=this.nCachedObjects_;for(let o=0,a=arguments.length;o!==a;++o){const c=arguments[o],l=c.uuid,A=t[l];if(A!==void 0&&A>=s){const h=s++,u=e[h];t[u.uuid]=A,e[A]=u,t[l]=h,e[h]=c;for(let d=0,p=i;d!==p;++d){const m=n[d],g=m[h],f=m[A];m[A]=g,m[h]=f}}}this.nCachedObjects_=s}uncache(){const e=this._objects,t=this._indicesByUUID,n=this._bindings,i=n.length;let s=this.nCachedObjects_,o=e.length;for(let a=0,c=arguments.length;a!==c;++a){const l=arguments[a],A=l.uuid,h=t[A];if(h!==void 0)if(delete t[A],h<s){const u=--s,d=e[u],p=--o,m=e[p];t[d.uuid]=h,e[h]=d,t[m.uuid]=u,e[u]=m,e.pop();for(let g=0,f=i;g!==f;++g){const _=n[g],x=_[u],w=_[p];_[h]=x,_[u]=w,_.pop()}}else{const u=--o,d=e[u];u>0&&(t[d.uuid]=h),e[h]=d,e.pop();for(let p=0,m=i;p!==m;++p){const g=n[p];g[h]=g[u],g.pop()}}}this.nCachedObjects_=s}subscribe_(e,t){const n=this._bindingsIndicesByPath;let i=n[e];const s=this._bindings;if(i!==void 0)return s[i];const o=this._paths,a=this._parsedPaths,c=this._objects,l=c.length,A=this.nCachedObjects_,h=new Array(l);i=s.length,n[e]=i,o.push(e),a.push(t),s.push(h);for(let u=A,d=c.length;u!==d;++u){const p=c[u];h[u]=new Ze(p,e,t)}return h}unsubscribe_(e){const t=this._bindingsIndicesByPath,n=t[e];if(n!==void 0){const i=this._paths,s=this._parsedPaths,o=this._bindings,a=o.length-1,c=o[a],l=e[a];t[l]=n,o[n]=c,o.pop(),s[n]=s[a],s.pop(),i[n]=i[a],i.pop()}}}class id{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;const s=t.tracks,o=s.length,a=new Array(o),c={endingStart:xi,endingEnd:xi};for(let l=0;l!==o;++l){const A=s[l].createInterpolant(null);a[l]=A,A.settings=c}this._interpolantSettings=c,this._interpolants=a,this._propertyBindings=new Array(o),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=Gh,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n){if(e.fadeOut(t),this.fadeIn(t),n){const i=this._clip.duration,s=e._clip.duration,o=s/i,a=i/s;e.warp(1,o,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n){return e.crossFadeFrom(this,t,n)}stopFading(){const e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){const i=this._mixer,s=i.time,o=this.timeScale;let a=this._timeScaleInterpolant;a===null&&(a=i._lendControlInterpolant(),this._timeScaleInterpolant=a);const c=a.parameterPositions,l=a.sampleValues;return c[0]=s,c[1]=s+n,l[0]=e/o,l[1]=t/o,this}stopWarping(){const e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}const s=this._startTime;if(s!==null){const c=(e-s)*n;c<0||n===0?t=0:(this._startTime=null,t=n*c)}t*=this._updateTimeScale(e);const o=this._updateTime(t),a=this._updateWeight(e);if(a>0){const c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case Kc:for(let A=0,h=c.length;A!==h;++A)c[A].evaluate(o),l[A].accumulateAdditive(a);break;case oa:default:for(let A=0,h=c.length;A!==h;++A)c[A].evaluate(o),l[A].accumulate(i,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;const n=this._weightInterpolant;if(n!==null){const i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;const n=this._timeScaleInterpolant;if(n!==null){const i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){const t=this._clip.duration,n=this.loop;let i=this.time+e,s=this._loopCount;const o=n===zh;if(e===0)return s===-1?i:o&&(s&1)===1?t-i:i;if(n===Hh){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(s===-1&&(e>=0?(s=0,this._setEndings(!0,this.repetitions===0,o)):this._setEndings(this.repetitions===0,!0,o)),i>=t||i<0){const a=Math.floor(i/t);i-=t*a,s+=Math.abs(a);const c=this.repetitions-s;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(c===1){const l=e<0;this._setEndings(l,!l,o)}else this._setEndings(!1,!1,o);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this.time=i;if(o&&(s&1)===1)return t-i}return i}_setEndings(e,t,n){const i=this._interpolantSettings;n?(i.endingStart=_i,i.endingEnd=_i):(e?i.endingStart=this.zeroSlopeAtStart?_i:xi:i.endingStart=Js,t?i.endingEnd=this.zeroSlopeAtEnd?_i:xi:i.endingEnd=Js)}_scheduleFading(e,t,n){const i=this._mixer,s=i.time;let o=this._weightInterpolant;o===null&&(o=i._lendControlInterpolant(),this._weightInterpolant=o);const a=o.parameterPositions,c=o.sampleValues;return a[0]=s,c[0]=t,a[1]=s+e,c[1]=n,this}}const _g=new Float32Array(1);class Eg extends En{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){const n=e._localRoot||this._root,i=e._clip.tracks,s=i.length,o=e._propertyBindings,a=e._interpolants,c=n.uuid,l=this._bindingsByRootAndName;let A=l[c];A===void 0&&(A={},l[c]=A);for(let h=0;h!==s;++h){const u=i[h],d=u.name;let p=A[d];if(p!==void 0)++p.referenceCount,o[h]=p;else{if(p=o[h],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,c,d));continue}const m=t&&t._propertyBindings[h].binding.parsedPath;p=new nd(Ze.create(n,d,m),u.ValueTypeName,u.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,c,d),o[h]=p}a[h].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){const n=(e._localRoot||this._root).uuid,i=e._clip.uuid,s=this._actionsByClip[i];this._bindAction(e,s&&s.knownActions[0]),this._addInactiveAction(e,i,n)}const t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){const s=t[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){const t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){const s=t[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;const e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){const t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){const i=this._actions,s=this._actionsByClip;let o=s[t];if(o===void 0)o={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,s[t]=o;else{const a=o.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=i.length,i.push(e),o.actionByRoot[n]=e}_removeInactiveAction(e){const t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;const s=e._clip.uuid,o=this._actionsByClip,a=o[s],c=a.knownActions,l=c[c.length-1],A=e._byClipCacheIndex;l._byClipCacheIndex=A,c[A]=l,c.pop(),e._byClipCacheIndex=null;const h=a.actionByRoot,u=(e._localRoot||this._root).uuid;delete h[u],c.length===0&&delete o[s],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){const t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){const s=t[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(e){const t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackAction(e){const t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_addInactiveBinding(e,t,n){const i=this._bindingsByRootAndName,s=this._bindings;let o=i[t];o===void 0&&(o={},i[t]=o),o[n]=e,e._cacheIndex=s.length,s.push(e)}_removeInactiveBinding(e){const t=this._bindings,n=e.binding,i=n.rootNode.uuid,s=n.path,o=this._bindingsByRootAndName,a=o[i],c=t[t.length-1],l=e._cacheIndex;c._cacheIndex=l,t[l]=c,t.pop(),delete a[s],Object.keys(a).length===0&&delete o[i]}_lendBinding(e){const t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackBinding(e){const t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_lendControlInterpolant(){const e=this._controlInterpolants,t=this._nActiveControlInterpolants++;let n=e[t];return n===void 0&&(n=new fl(new Float32Array(2),new Float32Array(2),1,_g),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){const t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,s=t[i];e.__cacheIndex=i,t[i]=e,s.__cacheIndex=n,t[n]=s}clipAction(e,t,n){const i=t||this._root,s=i.uuid;let o=typeof e=="string"?sr.findByName(i,e):e;const a=o!==null?o.uuid:e,c=this._actionsByClip[a];let l=null;if(n===void 0&&(o!==null?n=o.blendMode:n=oa),c!==void 0){const h=c.actionByRoot[s];if(h!==void 0&&h.blendMode===n)return h;l=c.knownActions[0],o===null&&(o=l._clip)}if(o===null)return null;const A=new id(this,o,t,n);return this._bindAction(A,l),this._addInactiveAction(A,a,s),A}existingAction(e,t){const n=t||this._root,i=n.uuid,s=typeof e=="string"?sr.findByName(n,e):e,o=s?s.uuid:e,a=this._actionsByClip[o];return a!==void 0&&a.actionByRoot[i]||null}stopAllAction(){const e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;const t=this._actions,n=this._nActiveActions,i=this.time+=e,s=Math.sign(e),o=this._accuIndex^=1;for(let l=0;l!==n;++l)t[l]._update(i,e,s,o);const a=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)a[l].apply(o);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){const t=this._actions,n=e.uuid,i=this._actionsByClip,s=i[n];if(s!==void 0){const o=s.knownActions;for(let a=0,c=o.length;a!==c;++a){const l=o[a];this._deactivateAction(l);const A=l._cacheIndex,h=t[t.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,h._cacheIndex=A,t[A]=h,t.pop(),this._removeInactiveBindingsForAction(l)}delete i[n]}}uncacheRoot(e){const t=e.uuid,n=this._actionsByClip;for(const o in n){const a=n[o].actionByRoot,c=a[t];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}const i=this._bindingsByRootAndName,s=i[t];if(s!==void 0)for(const o in s){const a=s[o];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(e,t){const n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}}class vg extends aa{constructor(e=1,t=1,n=1,i={}){super(e,t,i),this.isRenderTarget3D=!0,this.depth=n,this.texture=new ca(null,e,t,n),this.texture.isRenderTargetTexture=!0}}class Mg extends aa{constructor(e=1,t=1,n=1,i={}){super(e,t,i),this.isRenderTargetArray=!0,this.depth=n,this.texture=new cr(null,e,t,n),this.texture.isRenderTargetTexture=!0}}class El{constructor(e){this.value=e}clone(){return new El(this.value.clone===void 0?this.value:this.value.clone())}}let yg=0;class Bg extends En{constructor(){super(),this.isUniformsGroup=!0,Object.defineProperty(this,"id",{value:yg++}),this.name="",this.usage=Ks,this.uniforms=[]}add(e){return this.uniforms.push(e),this}remove(e){const t=this.uniforms.indexOf(e);return t!==-1&&this.uniforms.splice(t,1),this}setName(e){return this.name=e,this}setUsage(e){return this.usage=e,this}dispose(){return this.dispatchEvent({type:"dispose"}),this}copy(e){this.name=e.name,this.usage=e.usage;const t=e.uniforms;this.uniforms.length=0;for(let n=0,i=t.length;n<i;n++){const s=Array.isArray(t[n])?t[n]:[t[n]];for(let o=0;o<s.length;o++)this.uniforms.push(s[o].clone())}return this}clone(){return new this.constructor().copy(this)}}class Cg extends da{constructor(e,t,n=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){const t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){const t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}}class Sg{constructor(e,t,n,i,s){this.isGLBufferAttribute=!0,this.name="",this.buffer=e,this.type=t,this.itemSize=n,this.elementSize=i,this.count=s,this.version=0}set needsUpdate(e){e===!0&&this.version++}setBuffer(e){return this.buffer=e,this}setType(e,t){return this.type=e,this.elementSize=t,this}setItemSize(e){return this.itemSize=e,this}setCount(e){return this.count=e,this}}const bA=new Fe;class Tg{constructor(e,t,n=0,i=1/0){this.ray=new fs(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new la,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return bA.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(bA),this}intersectObject(e,t=!0,n=[]){return Fc(e,this,n,t),n.sort(DA),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)Fc(e[i],this,n,t);return n.sort(DA),n}}function DA(r,e){return r.distance-e.distance}function Fc(r,e,t,n){let i=!0;if(r.layers.test(e.layers)&&r.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){const s=r.children;for(let o=0,a=s.length;o<a;o++)Fc(s[o],e,t,!0)}}class bg{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Oe(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Oe(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class Dg{constructor(e=1,t=0,n=0){return this.radius=e,this.theta=t,this.y=n,this}set(e,t,n){return this.radius=e,this.theta=t,this.y=n,this}copy(e){return this.radius=e.radius,this.theta=e.theta,this.y=e.y,this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+n*n),this.theta=Math.atan2(e,n),this.y=t,this}clone(){return new this.constructor().copy(this)}}class vl{constructor(e,t,n,i){vl.prototype.isMatrix2=!0,this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){const s=this.elements;return s[0]=e,s[2]=t,s[1]=n,s[3]=i,this}}const IA=new q;class Ig{constructor(e=new q(1/0,1/0),t=new q(-1/0,-1/0)){this.isBox2=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=IA.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(e){return this.isEmpty()?e.set(0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,IA).distanceTo(e)}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const PA=new S,eo=new S;class Pg{constructor(e=new S,t=new S){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){PA.subVectors(e,this.start),eo.subVectors(this.end,this.start);const n=eo.dot(eo);let s=eo.dot(PA)/n;return t&&(s=Oe(s,0,1)),s}closestPointToPoint(e,t,n){const i=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(i).add(this.start)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}}const RA=new S;class Rg extends $e{constructor(e,t){super(),this.light=e,this.matrixAutoUpdate=!1,this.color=t,this.type="SpotLightHelper";const n=new ke,i=[0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,-1,0,1,0,0,0,0,1,1,0,0,0,0,-1,1];for(let o=0,a=1,c=32;o<c;o++,a++){const l=o/c*Math.PI*2,A=a/c*Math.PI*2;i.push(Math.cos(l),Math.sin(l),1,Math.cos(A),Math.sin(A),1)}n.setAttribute("position",new Be(i,3));const s=new Qt({fog:!1,toneMapped:!1});this.cone=new vn(n,s),this.add(this.cone),this.update()}dispose(){this.cone.geometry.dispose(),this.cone.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),this.parent?(this.parent.updateWorldMatrix(!0),this.matrix.copy(this.parent.matrixWorld).invert().multiply(this.light.matrixWorld)):this.matrix.copy(this.light.matrixWorld),this.matrixWorld.copy(this.light.matrixWorld);const e=this.light.distance?this.light.distance:1e3,t=e*Math.tan(this.light.angle);this.cone.scale.set(t,t,e),RA.setFromMatrixPosition(this.light.target.matrixWorld),this.cone.lookAt(RA),this.color!==void 0?this.cone.material.color.set(this.color):this.cone.material.color.copy(this.light.color)}}const Yn=new S,to=new Fe,fc=new Fe;class Fg extends vn{constructor(e){const t=sd(e),n=new ke,i=[],s=[],o=new pe(0,0,1),a=new pe(0,1,0);for(let l=0;l<t.length;l++){const A=t[l];A.parent&&A.parent.isBone&&(i.push(0,0,0),i.push(0,0,0),s.push(o.r,o.g,o.b),s.push(a.r,a.g,a.b))}n.setAttribute("position",new Be(i,3)),n.setAttribute("color",new Be(s,3));const c=new Qt({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(n,c),this.isSkeletonHelper=!0,this.type="SkeletonHelper",this.root=e,this.bones=t,this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1}updateMatrixWorld(e){const t=this.bones,n=this.geometry,i=n.getAttribute("position");fc.copy(this.root.matrixWorld).invert();for(let s=0,o=0;s<t.length;s++){const a=t[s];a.parent&&a.parent.isBone&&(to.multiplyMatrices(fc,a.matrixWorld),Yn.setFromMatrixPosition(to),i.setXYZ(o,Yn.x,Yn.y,Yn.z),to.multiplyMatrices(fc,a.parent.matrixWorld),Yn.setFromMatrixPosition(to),i.setXYZ(o+1,Yn.x,Yn.y,Yn.z),o+=2)}n.getAttribute("position").needsUpdate=!0,super.updateMatrixWorld(e)}dispose(){this.geometry.dispose(),this.material.dispose()}}function sd(r){const e=[];r.isBone===!0&&e.push(r);for(let t=0;t<r.children.length;t++)e.push.apply(e,sd(r.children[t]));return e}class Lg extends wt{constructor(e,t,n){const i=new dr(t,4,2),s=new jn({wireframe:!0,fog:!1,toneMapped:!1});super(i,s),this.light=e,this.color=n,this.type="PointLightHelper",this.matrix=this.light.matrixWorld,this.matrixAutoUpdate=!1,this.update()}dispose(){this.geometry.dispose(),this.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.color!==void 0?this.material.color.set(this.color):this.material.color.copy(this.light.color)}}const Ug=new S,FA=new pe,LA=new pe;class Ng extends $e{constructor(e,t,n){super(),this.light=e,this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="HemisphereLightHelper";const i=new ur(t);i.rotateY(Math.PI*.5),this.material=new jn({wireframe:!0,fog:!1,toneMapped:!1}),this.color===void 0&&(this.material.vertexColors=!0);const s=i.getAttribute("position"),o=new Float32Array(s.count*3);i.setAttribute("color",new tt(o,3)),this.add(new wt(i,this.material)),this.update()}dispose(){this.children[0].geometry.dispose(),this.children[0].material.dispose()}update(){const e=this.children[0];if(this.color!==void 0)this.material.color.set(this.color);else{const t=e.geometry.getAttribute("color");FA.copy(this.light.color),LA.copy(this.light.groundColor);for(let n=0,i=t.count;n<i;n++){const s=n<i/2?FA:LA;t.setXYZ(n,s.r,s.g,s.b)}t.needsUpdate=!0}this.light.updateWorldMatrix(!0,!1),e.lookAt(Ug.setFromMatrixPosition(this.light.matrixWorld).negate())}}class Og extends vn{constructor(e=10,t=10,n=4473924,i=8947848){n=new pe(n),i=new pe(i);const s=t/2,o=e/t,a=e/2,c=[],l=[];for(let u=0,d=0,p=-a;u<=t;u++,p+=o){c.push(-a,0,p,a,0,p),c.push(p,0,-a,p,0,a);const m=u===s?n:i;m.toArray(l,d),d+=3,m.toArray(l,d),d+=3,m.toArray(l,d),d+=3,m.toArray(l,d),d+=3}const A=new ke;A.setAttribute("position",new Be(c,3)),A.setAttribute("color",new Be(l,3));const h=new Qt({vertexColors:!0,toneMapped:!1});super(A,h),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}}class Qg extends vn{constructor(e=10,t=16,n=8,i=64,s=4473924,o=8947848){s=new pe(s),o=new pe(o);const a=[],c=[];if(t>1)for(let h=0;h<t;h++){const u=h/t*(Math.PI*2),d=Math.sin(u)*e,p=Math.cos(u)*e;a.push(0,0,0),a.push(d,0,p);const m=h&1?s:o;c.push(m.r,m.g,m.b),c.push(m.r,m.g,m.b)}for(let h=0;h<n;h++){const u=h&1?s:o,d=e-e/n*h;for(let p=0;p<i;p++){let m=p/i*(Math.PI*2),g=Math.sin(m)*d,f=Math.cos(m)*d;a.push(g,0,f),c.push(u.r,u.g,u.b),m=(p+1)/i*(Math.PI*2),g=Math.sin(m)*d,f=Math.cos(m)*d,a.push(g,0,f),c.push(u.r,u.g,u.b)}}const l=new ke;l.setAttribute("position",new Be(a,3)),l.setAttribute("color",new Be(c,3));const A=new Qt({vertexColors:!0,toneMapped:!1});super(l,A),this.type="PolarGridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}}const UA=new S,no=new S,NA=new S;class kg extends $e{constructor(e,t,n){super(),this.light=e,this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="DirectionalLightHelper",t===void 0&&(t=1);let i=new ke;i.setAttribute("position",new Be([-t,t,0,t,t,0,t,-t,0,-t,-t,0,-t,t,0],3));const s=new Qt({fog:!1,toneMapped:!1});this.lightPlane=new qn(i,s),this.add(this.lightPlane),i=new ke,i.setAttribute("position",new Be([0,0,0,0,0,1],3)),this.targetLine=new qn(i,s),this.add(this.targetLine),this.update()}dispose(){this.lightPlane.geometry.dispose(),this.lightPlane.material.dispose(),this.targetLine.geometry.dispose(),this.targetLine.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),UA.setFromMatrixPosition(this.light.matrixWorld),no.setFromMatrixPosition(this.light.target.matrixWorld),NA.subVectors(no,UA),this.lightPlane.lookAt(no),this.color!==void 0?(this.lightPlane.material.color.set(this.color),this.targetLine.material.color.set(this.color)):(this.lightPlane.material.color.copy(this.light.color),this.targetLine.material.color.copy(this.light.color)),this.targetLine.lookAt(no),this.targetLine.scale.z=NA.length()}}const io=new S,dt=new Aa;class Hg extends vn{constructor(e){const t=new ke,n=new Qt({color:16777215,vertexColors:!0,toneMapped:!1}),i=[],s=[],o={};a("n1","n2"),a("n2","n4"),a("n4","n3"),a("n3","n1"),a("f1","f2"),a("f2","f4"),a("f4","f3"),a("f3","f1"),a("n1","f1"),a("n2","f2"),a("n3","f3"),a("n4","f4"),a("p","n1"),a("p","n2"),a("p","n3"),a("p","n4"),a("u1","u2"),a("u2","u3"),a("u3","u1"),a("c","t"),a("p","c"),a("cn1","cn2"),a("cn3","cn4"),a("cf1","cf2"),a("cf3","cf4");function a(p,m){c(p),c(m)}function c(p){i.push(0,0,0),s.push(0,0,0),o[p]===void 0&&(o[p]=[]),o[p].push(i.length/3-1)}t.setAttribute("position",new Be(i,3)),t.setAttribute("color",new Be(s,3)),super(t,n),this.type="CameraHelper",this.camera=e,this.camera.updateProjectionMatrix&&this.camera.updateProjectionMatrix(),this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1,this.pointMap=o,this.update();const l=new pe(16755200),A=new pe(16711680),h=new pe(43775),u=new pe(16777215),d=new pe(3355443);this.setColors(l,A,h,u,d)}setColors(e,t,n,i,s){const a=this.geometry.getAttribute("color");a.setXYZ(0,e.r,e.g,e.b),a.setXYZ(1,e.r,e.g,e.b),a.setXYZ(2,e.r,e.g,e.b),a.setXYZ(3,e.r,e.g,e.b),a.setXYZ(4,e.r,e.g,e.b),a.setXYZ(5,e.r,e.g,e.b),a.setXYZ(6,e.r,e.g,e.b),a.setXYZ(7,e.r,e.g,e.b),a.setXYZ(8,e.r,e.g,e.b),a.setXYZ(9,e.r,e.g,e.b),a.setXYZ(10,e.r,e.g,e.b),a.setXYZ(11,e.r,e.g,e.b),a.setXYZ(12,e.r,e.g,e.b),a.setXYZ(13,e.r,e.g,e.b),a.setXYZ(14,e.r,e.g,e.b),a.setXYZ(15,e.r,e.g,e.b),a.setXYZ(16,e.r,e.g,e.b),a.setXYZ(17,e.r,e.g,e.b),a.setXYZ(18,e.r,e.g,e.b),a.setXYZ(19,e.r,e.g,e.b),a.setXYZ(20,e.r,e.g,e.b),a.setXYZ(21,e.r,e.g,e.b),a.setXYZ(22,e.r,e.g,e.b),a.setXYZ(23,e.r,e.g,e.b),a.setXYZ(24,t.r,t.g,t.b),a.setXYZ(25,t.r,t.g,t.b),a.setXYZ(26,t.r,t.g,t.b),a.setXYZ(27,t.r,t.g,t.b),a.setXYZ(28,t.r,t.g,t.b),a.setXYZ(29,t.r,t.g,t.b),a.setXYZ(30,t.r,t.g,t.b),a.setXYZ(31,t.r,t.g,t.b),a.setXYZ(32,n.r,n.g,n.b),a.setXYZ(33,n.r,n.g,n.b),a.setXYZ(34,n.r,n.g,n.b),a.setXYZ(35,n.r,n.g,n.b),a.setXYZ(36,n.r,n.g,n.b),a.setXYZ(37,n.r,n.g,n.b),a.setXYZ(38,i.r,i.g,i.b),a.setXYZ(39,i.r,i.g,i.b),a.setXYZ(40,s.r,s.g,s.b),a.setXYZ(41,s.r,s.g,s.b),a.setXYZ(42,s.r,s.g,s.b),a.setXYZ(43,s.r,s.g,s.b),a.setXYZ(44,s.r,s.g,s.b),a.setXYZ(45,s.r,s.g,s.b),a.setXYZ(46,s.r,s.g,s.b),a.setXYZ(47,s.r,s.g,s.b),a.setXYZ(48,s.r,s.g,s.b),a.setXYZ(49,s.r,s.g,s.b),a.needsUpdate=!0}update(){const e=this.geometry,t=this.pointMap,n=1,i=1;dt.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse);const s=this.camera.coordinateSystem===An?-1:0;pt("c",t,e,dt,0,0,s),pt("t",t,e,dt,0,0,1),pt("n1",t,e,dt,-n,-i,s),pt("n2",t,e,dt,n,-i,s),pt("n3",t,e,dt,-n,i,s),pt("n4",t,e,dt,n,i,s),pt("f1",t,e,dt,-n,-i,1),pt("f2",t,e,dt,n,-i,1),pt("f3",t,e,dt,-n,i,1),pt("f4",t,e,dt,n,i,1),pt("u1",t,e,dt,n*.7,i*1.1,s),pt("u2",t,e,dt,-n*.7,i*1.1,s),pt("u3",t,e,dt,0,i*2,s),pt("cf1",t,e,dt,-n,0,1),pt("cf2",t,e,dt,n,0,1),pt("cf3",t,e,dt,0,-i,1),pt("cf4",t,e,dt,0,i,1),pt("cn1",t,e,dt,-n,0,s),pt("cn2",t,e,dt,n,0,s),pt("cn3",t,e,dt,0,-i,s),pt("cn4",t,e,dt,0,i,s),e.getAttribute("position").needsUpdate=!0}dispose(){this.geometry.dispose(),this.material.dispose()}}function pt(r,e,t,n,i,s,o){io.set(i,s,o).unproject(n);const a=e[r];if(a!==void 0){const c=t.getAttribute("position");for(let l=0,A=a.length;l<A;l++)c.setXYZ(a[l],io.x,io.y,io.z)}}const so=new Ot;class Gg extends vn{constructor(e,t=16776960){const n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=new Float32Array(8*3),s=new ke;s.setIndex(new tt(n,1)),s.setAttribute("position",new tt(i,3)),super(s,new Qt({color:t,toneMapped:!1})),this.object=e,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(e){if(e!==void 0&&console.warn("THREE.BoxHelper: .update() has no longer arguments."),this.object!==void 0&&so.setFromObject(this.object),so.isEmpty())return;const t=so.min,n=so.max,i=this.geometry.attributes.position,s=i.array;s[0]=n.x,s[1]=n.y,s[2]=n.z,s[3]=t.x,s[4]=n.y,s[5]=n.z,s[6]=t.x,s[7]=t.y,s[8]=n.z,s[9]=n.x,s[10]=t.y,s[11]=n.z,s[12]=n.x,s[13]=n.y,s[14]=t.z,s[15]=t.x,s[16]=n.y,s[17]=t.z,s[18]=t.x,s[19]=t.y,s[20]=t.z,s[21]=n.x,s[22]=t.y,s[23]=t.z,i.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(e){return this.object=e,this.update(),this}copy(e,t){return super.copy(e,t),this.object=e.object,this}dispose(){this.geometry.dispose(),this.material.dispose()}}class zg extends vn{constructor(e,t=16776960){const n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],s=new ke;s.setIndex(new tt(n,1)),s.setAttribute("position",new Be(i,3)),super(s,new Qt({color:t,toneMapped:!1})),this.box=e,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(e){const t=this.box;t.isEmpty()||(t.getCenter(this.position),t.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(e))}dispose(){this.geometry.dispose(),this.material.dispose()}}class Vg extends qn{constructor(e,t=1,n=16776960){const i=n,s=[1,-1,0,-1,1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0],o=new ke;o.setAttribute("position",new Be(s,3)),o.computeBoundingSphere(),super(o,new Qt({color:i,toneMapped:!1})),this.type="PlaneHelper",this.plane=e,this.size=t;const a=[1,1,0,-1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,-1,0],c=new ke;c.setAttribute("position",new Be(a,3)),c.computeBoundingSphere(),this.add(new wt(c,new jn({color:i,opacity:.2,transparent:!0,depthWrite:!1,toneMapped:!1})))}updateMatrixWorld(e){this.position.set(0,0,0),this.scale.set(.5*this.size,.5*this.size,1),this.lookAt(this.plane.normal),this.translateZ(-this.plane.constant),super.updateMatrixWorld(e)}dispose(){this.geometry.dispose(),this.material.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}}const OA=new S;let ro,pc;class Wg extends $e{constructor(e=new S(0,0,1),t=new S(0,0,0),n=1,i=16776960,s=n*.2,o=s*.2){super(),this.type="ArrowHelper",ro===void 0&&(ro=new ke,ro.setAttribute("position",new Be([0,0,0,0,1,0],3)),pc=new ps(0,.5,1,5,1),pc.translate(0,-.5,0)),this.position.copy(t),this.line=new qn(ro,new Qt({color:i,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new wt(pc,new jn({color:i,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(e),this.setLength(n,s,o)}setDirection(e){if(e.y>.99999)this.quaternion.set(0,0,0,1);else if(e.y<-.99999)this.quaternion.set(1,0,0,0);else{OA.set(e.z,0,-e.x).normalize();const t=Math.acos(e.y);this.quaternion.setFromAxisAngle(OA,t)}}setLength(e,t=e*.2,n=t*.2){this.line.scale.set(1,Math.max(1e-4,e-t),1),this.line.updateMatrix(),this.cone.scale.set(n,t,n),this.cone.position.y=e,this.cone.updateMatrix()}setColor(e){this.line.material.color.set(e),this.cone.material.color.set(e)}copy(e){return super.copy(e,!1),this.line.copy(e.line),this.cone.copy(e.cone),this}dispose(){this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}}class Yg extends vn{constructor(e=1){const t=[0,0,0,e,0,0,0,0,0,0,e,0,0,0,0,0,0,e],n=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],i=new ke;i.setAttribute("position",new Be(t,3)),i.setAttribute("color",new Be(n,3));const s=new Qt({vertexColors:!0,toneMapped:!1});super(i,s),this.type="AxesHelper"}setColors(e,t,n){const i=new pe,s=this.geometry.attributes.color.array;return i.set(e),i.toArray(s,0),i.toArray(s,3),i.set(t),i.toArray(s,6),i.toArray(s,9),i.set(n),i.toArray(s,12),i.toArray(s,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){this.geometry.dispose(),this.material.dispose()}}class Jg{constructor(){this.type="ShapePath",this.color=new pe,this.subPaths=[],this.currentPath=null}moveTo(e,t){return this.currentPath=new js,this.subPaths.push(this.currentPath),this.currentPath.moveTo(e,t),this}lineTo(e,t){return this.currentPath.lineTo(e,t),this}quadraticCurveTo(e,t,n,i){return this.currentPath.quadraticCurveTo(e,t,n,i),this}bezierCurveTo(e,t,n,i,s,o){return this.currentPath.bezierCurveTo(e,t,n,i,s,o),this}splineThru(e){return this.currentPath.splineThru(e),this}toShapes(e){function t(f){const _=[];for(let x=0,w=f.length;x<w;x++){const D=f[x],B=new Ci;B.curves=D.curves,_.push(B)}return _}function n(f,_){const x=_.length;let w=!1;for(let D=x-1,B=0;B<x;D=B++){let b=_[D],I=_[B],M=I.x-b.x,E=I.y-b.y;if(Math.abs(E)>Number.EPSILON){if(E<0&&(b=_[B],M=-M,I=_[D],E=-E),f.y<b.y||f.y>I.y)continue;if(f.y===b.y){if(f.x===b.x)return!0}else{const P=E*(f.x-b.x)-M*(f.y-b.y);if(P===0)return!0;if(P<0)continue;w=!w}}else{if(f.y!==b.y)continue;if(I.x<=f.x&&f.x<=b.x||b.x<=f.x&&f.x<=I.x)return!0}}return w}const i=wn.isClockWise,s=this.subPaths;if(s.length===0)return[];let o,a,c;const l=[];if(s.length===1)return a=s[0],c=new Ci,c.curves=a.curves,l.push(c),l;let A=!i(s[0].getPoints());A=e?!A:A;const h=[],u=[];let d=[],p=0,m;u[p]=void 0,d[p]=[];for(let f=0,_=s.length;f<_;f++)a=s[f],m=a.getPoints(),o=i(m),o=e?!o:o,o?(!A&&u[p]&&p++,u[p]={s:new Ci,p:m},u[p].s.curves=a.curves,A&&p++,d[p]=[]):d[p].push({h:a,p:m[0]});if(!u[0])return t(s);if(u.length>1){let f=!1,_=0;for(let x=0,w=u.length;x<w;x++)h[x]=[];for(let x=0,w=u.length;x<w;x++){const D=d[x];for(let B=0;B<D.length;B++){const b=D[B];let I=!0;for(let M=0;M<u.length;M++)n(b.p,u[M].p)&&(x!==M&&_++,I?(I=!1,h[M].push(b)):f=!0);I&&h[x].push(b)}}_>0&&f===!1&&(d=h)}let g;for(let f=0,_=u.length;f<_;f++){c=u[f].s,l.push(c),g=d[f];for(let x=0,w=g.length;x<w;x++)c.holes.push(g[x].h)}return l}}class Xg extends En{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}function Kg(r,e){const t=r.image&&r.image.width?r.image.width/r.image.height:1;return t>e?(r.repeat.x=1,r.repeat.y=t/e,r.offset.x=0,r.offset.y=(1-r.repeat.y)/2):(r.repeat.x=e/t,r.repeat.y=1,r.offset.x=(1-r.repeat.x)/2,r.offset.y=0),r}function qg(r,e){const t=r.image&&r.image.width?r.image.width/r.image.height:1;return t>e?(r.repeat.x=e/t,r.repeat.y=1,r.offset.x=(1-r.repeat.x)/2,r.offset.y=0):(r.repeat.x=1,r.repeat.y=t/e,r.offset.x=0,r.offset.y=(1-r.repeat.y)/2),r}function Zg(r){return r.repeat.x=1,r.repeat.y=1,r.offset.x=0,r.offset.y=0,r}function Lc(r,e,t,n){const i=jg(n);switch(t){case zc:return r*e;case Wc:return r*e;case Yc:return r*e*2;case ia:return r*e/i.components*i.byteLength;case ar:return r*e/i.components*i.byteLength;case Jc:return r*e*2/i.components*i.byteLength;case sa:return r*e*2/i.components*i.byteLength;case Vc:return r*e*3/i.components*i.byteLength;case Ut:return r*e*4/i.components*i.byteLength;case ra:return r*e*4/i.components*i.byteLength;case Fs:case Ls:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case Us:case Ns:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Mo:case Bo:return Math.max(r,16)*Math.max(e,8)/4;case vo:case yo:return Math.max(r,8)*Math.max(e,8)/2;case Co:case So:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case To:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case bo:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Do:return Math.floor((r+4)/5)*Math.floor((e+3)/4)*16;case Io:return Math.floor((r+4)/5)*Math.floor((e+4)/5)*16;case Po:return Math.floor((r+5)/6)*Math.floor((e+4)/5)*16;case Ro:return Math.floor((r+5)/6)*Math.floor((e+5)/6)*16;case Fo:return Math.floor((r+7)/8)*Math.floor((e+4)/5)*16;case Lo:return Math.floor((r+7)/8)*Math.floor((e+5)/6)*16;case Uo:return Math.floor((r+7)/8)*Math.floor((e+7)/8)*16;case No:return Math.floor((r+9)/10)*Math.floor((e+4)/5)*16;case Oo:return Math.floor((r+9)/10)*Math.floor((e+5)/6)*16;case Qo:return Math.floor((r+9)/10)*Math.floor((e+7)/8)*16;case ko:return Math.floor((r+9)/10)*Math.floor((e+9)/10)*16;case Ho:return Math.floor((r+11)/12)*Math.floor((e+9)/10)*16;case Go:return Math.floor((r+11)/12)*Math.floor((e+11)/12)*16;case Os:case zo:case Vo:return Math.ceil(r/4)*Math.ceil(e/4)*16;case Xc:case Wo:return Math.ceil(r/4)*Math.ceil(e/4)*8;case Yo:case Jo:return Math.ceil(r/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function jg(r){switch(r){case xn:case kc:return{byteLength:1,components:1};case cs:case Hc:case ds:return{byteLength:2,components:1};case ta:case na:return{byteLength:2,components:4};case On:case ea:case Wt:return{byteLength:4,components:1};case Gc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${r}.`)}const $g={contain:Kg,cover:qg,fill:Zg,getByteLength:Lc};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:jo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=jo);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function rd(){let r=null,e=!1,t=null,n=null;function i(s,o){t(s,o),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function em(r){const e=new WeakMap;function t(a,c){const l=a.array,A=a.usage,h=l.byteLength,u=r.createBuffer();r.bindBuffer(c,u),r.bufferData(c,l,A),a.onUploadCallback();let d;if(l instanceof Float32Array)d=r.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=r.HALF_FLOAT:d=r.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=r.SHORT;else if(l instanceof Uint32Array)d=r.UNSIGNED_INT;else if(l instanceof Int32Array)d=r.INT;else if(l instanceof Int8Array)d=r.BYTE;else if(l instanceof Uint8Array)d=r.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,c,l){const A=c.array,h=c.updateRanges;if(r.bindBuffer(l,a),h.length===0)r.bufferSubData(l,0,A);else{h.sort((d,p)=>d.start-p.start);let u=0;for(let d=1;d<h.length;d++){const p=h[u],m=h[d];m.start<=p.start+p.count+1?p.count=Math.max(p.count,m.start+m.count-p.start):(++u,h[u]=m)}h.length=u+1;for(let d=0,p=h.length;d<p;d++){const m=h[d];r.bufferSubData(l,m.start*A.BYTES_PER_ELEMENT,A,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=e.get(a);c&&(r.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const A=e.get(a);(!A||A.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:i,remove:s,update:o}}var tm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,nm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,im=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,sm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,rm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,om=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,am=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,cm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,lm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Am=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,hm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,um=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,dm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,fm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,pm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,wm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,xm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,_m=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Em=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,vm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Mm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,ym=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Bm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Cm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Sm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Tm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,bm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Dm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Im="gl_FragColor = linearToOutputTexel( gl_FragColor );",Pm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Fm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Lm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Um=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Om=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Qm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,km=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Gm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Wm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ym=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Jm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Xm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Km=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,qm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Zm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,jm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,$m=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,e0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,t0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,n0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,i0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,s0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,r0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,o0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,a0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,c0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,l0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,A0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,h0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,u0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,d0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,f0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,p0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,g0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,m0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,w0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,x0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,_0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,E0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,v0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,M0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,y0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,B0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,C0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,S0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,T0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,b0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,D0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,I0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,P0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,R0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,F0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,L0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,U0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,N0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,O0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Q0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,k0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,H0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,G0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,z0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,V0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,W0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Y0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,J0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,X0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,K0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,q0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,j0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const ew=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,tw=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nw=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,iw=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sw=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rw=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ow=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,aw=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,cw=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,lw=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Aw=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,hw=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uw=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,dw=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,fw=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,pw=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gw=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mw=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ww=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,xw=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_w=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ew=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,vw=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Mw=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yw=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Bw=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cw=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sw=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tw=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,bw=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Dw=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Iw=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Pw=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Rw=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ve={alphahash_fragment:tm,alphahash_pars_fragment:nm,alphamap_fragment:im,alphamap_pars_fragment:sm,alphatest_fragment:rm,alphatest_pars_fragment:om,aomap_fragment:am,aomap_pars_fragment:cm,batching_pars_vertex:lm,batching_vertex:Am,begin_vertex:hm,beginnormal_vertex:um,bsdfs:dm,iridescence_fragment:fm,bumpmap_pars_fragment:pm,clipping_planes_fragment:gm,clipping_planes_pars_fragment:mm,clipping_planes_pars_vertex:wm,clipping_planes_vertex:xm,color_fragment:_m,color_pars_fragment:Em,color_pars_vertex:vm,color_vertex:Mm,common:ym,cube_uv_reflection_fragment:Bm,defaultnormal_vertex:Cm,displacementmap_pars_vertex:Sm,displacementmap_vertex:Tm,emissivemap_fragment:bm,emissivemap_pars_fragment:Dm,colorspace_fragment:Im,colorspace_pars_fragment:Pm,envmap_fragment:Rm,envmap_common_pars_fragment:Fm,envmap_pars_fragment:Lm,envmap_pars_vertex:Um,envmap_physical_pars_fragment:Jm,envmap_vertex:Nm,fog_vertex:Om,fog_pars_vertex:Qm,fog_fragment:km,fog_pars_fragment:Hm,gradientmap_pars_fragment:Gm,lightmap_pars_fragment:zm,lights_lambert_fragment:Vm,lights_lambert_pars_fragment:Wm,lights_pars_begin:Ym,lights_toon_fragment:Xm,lights_toon_pars_fragment:Km,lights_phong_fragment:qm,lights_phong_pars_fragment:Zm,lights_physical_fragment:jm,lights_physical_pars_fragment:$m,lights_fragment_begin:e0,lights_fragment_maps:t0,lights_fragment_end:n0,logdepthbuf_fragment:i0,logdepthbuf_pars_fragment:s0,logdepthbuf_pars_vertex:r0,logdepthbuf_vertex:o0,map_fragment:a0,map_pars_fragment:c0,map_particle_fragment:l0,map_particle_pars_fragment:A0,metalnessmap_fragment:h0,metalnessmap_pars_fragment:u0,morphinstance_vertex:d0,morphcolor_vertex:f0,morphnormal_vertex:p0,morphtarget_pars_vertex:g0,morphtarget_vertex:m0,normal_fragment_begin:w0,normal_fragment_maps:x0,normal_pars_fragment:_0,normal_pars_vertex:E0,normal_vertex:v0,normalmap_pars_fragment:M0,clearcoat_normal_fragment_begin:y0,clearcoat_normal_fragment_maps:B0,clearcoat_pars_fragment:C0,iridescence_pars_fragment:S0,opaque_fragment:T0,packing:b0,premultiplied_alpha_fragment:D0,project_vertex:I0,dithering_fragment:P0,dithering_pars_fragment:R0,roughnessmap_fragment:F0,roughnessmap_pars_fragment:L0,shadowmap_pars_fragment:U0,shadowmap_pars_vertex:N0,shadowmap_vertex:O0,shadowmask_pars_fragment:Q0,skinbase_vertex:k0,skinning_pars_vertex:H0,skinning_vertex:G0,skinnormal_vertex:z0,specularmap_fragment:V0,specularmap_pars_fragment:W0,tonemapping_fragment:Y0,tonemapping_pars_fragment:J0,transmission_fragment:X0,transmission_pars_fragment:K0,uv_pars_fragment:q0,uv_pars_vertex:Z0,uv_vertex:j0,worldpos_vertex:$0,background_vert:ew,background_frag:tw,backgroundCube_vert:nw,backgroundCube_frag:iw,cube_vert:sw,cube_frag:rw,depth_vert:ow,depth_frag:aw,distanceRGBA_vert:cw,distanceRGBA_frag:lw,equirect_vert:Aw,equirect_frag:hw,linedashed_vert:uw,linedashed_frag:dw,meshbasic_vert:fw,meshbasic_frag:pw,meshlambert_vert:gw,meshlambert_frag:mw,meshmatcap_vert:ww,meshmatcap_frag:xw,meshnormal_vert:_w,meshnormal_frag:Ew,meshphong_vert:vw,meshphong_frag:Mw,meshphysical_vert:yw,meshphysical_frag:Bw,meshtoon_vert:Cw,meshtoon_frag:Sw,points_vert:Tw,points_frag:bw,shadow_vert:Dw,shadow_frag:Iw,sprite_vert:Pw,sprite_frag:Rw},ce={common:{diffuse:{value:new pe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qe}},envmap:{envMap:{value:null},envMapRotation:{value:new Qe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qe},normalScale:{value:new q(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new pe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new pe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0},uvTransform:{value:new Qe}},sprite:{diffuse:{value:new pe(16777215)},opacity:{value:1},center:{value:new q(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}}},ln={basic:{uniforms:Ft([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.fog]),vertexShader:Ve.meshbasic_vert,fragmentShader:Ve.meshbasic_frag},lambert:{uniforms:Ft([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,ce.lights,{emissive:{value:new pe(0)}}]),vertexShader:Ve.meshlambert_vert,fragmentShader:Ve.meshlambert_frag},phong:{uniforms:Ft([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,ce.lights,{emissive:{value:new pe(0)},specular:{value:new pe(1118481)},shininess:{value:30}}]),vertexShader:Ve.meshphong_vert,fragmentShader:Ve.meshphong_frag},standard:{uniforms:Ft([ce.common,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.roughnessmap,ce.metalnessmap,ce.fog,ce.lights,{emissive:{value:new pe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ve.meshphysical_vert,fragmentShader:Ve.meshphysical_frag},toon:{uniforms:Ft([ce.common,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.gradientmap,ce.fog,ce.lights,{emissive:{value:new pe(0)}}]),vertexShader:Ve.meshtoon_vert,fragmentShader:Ve.meshtoon_frag},matcap:{uniforms:Ft([ce.common,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,{matcap:{value:null}}]),vertexShader:Ve.meshmatcap_vert,fragmentShader:Ve.meshmatcap_frag},points:{uniforms:Ft([ce.points,ce.fog]),vertexShader:Ve.points_vert,fragmentShader:Ve.points_frag},dashed:{uniforms:Ft([ce.common,ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ve.linedashed_vert,fragmentShader:Ve.linedashed_frag},depth:{uniforms:Ft([ce.common,ce.displacementmap]),vertexShader:Ve.depth_vert,fragmentShader:Ve.depth_frag},normal:{uniforms:Ft([ce.common,ce.bumpmap,ce.normalmap,ce.displacementmap,{opacity:{value:1}}]),vertexShader:Ve.meshnormal_vert,fragmentShader:Ve.meshnormal_frag},sprite:{uniforms:Ft([ce.sprite,ce.fog]),vertexShader:Ve.sprite_vert,fragmentShader:Ve.sprite_frag},background:{uniforms:{uvTransform:{value:new Qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ve.background_vert,fragmentShader:Ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qe}},vertexShader:Ve.backgroundCube_vert,fragmentShader:Ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ve.cube_vert,fragmentShader:Ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ve.equirect_vert,fragmentShader:Ve.equirect_frag},distanceRGBA:{uniforms:Ft([ce.common,ce.displacementmap,{referencePosition:{value:new S},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ve.distanceRGBA_vert,fragmentShader:Ve.distanceRGBA_frag},shadow:{uniforms:Ft([ce.lights,ce.fog,{color:{value:new pe(0)},opacity:{value:1}}]),vertexShader:Ve.shadow_vert,fragmentShader:Ve.shadow_frag}};ln.physical={uniforms:Ft([ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qe},clearcoatNormalScale:{value:new q(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qe},sheen:{value:0},sheenColor:{value:new pe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qe},transmissionSamplerSize:{value:new q},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qe},attenuationDistance:{value:0},attenuationColor:{value:new pe(0)},specularColor:{value:new pe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qe},anisotropyVector:{value:new q},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qe}}]),vertexShader:Ve.meshphysical_vert,fragmentShader:Ve.meshphysical_frag};const oo={r:0,b:0,g:0},fi=new jt,Fw=new Fe;function Lw(r,e,t,n,i,s,o){const a=new pe(0);let c=s===!0?0:1,l,A,h=null,u=0,d=null;function p(x){let w=x.isScene===!0?x.background:null;return w&&w.isTexture&&(w=(x.backgroundBlurriness>0?t:e).get(w)),w}function m(x){let w=!1;const D=p(x);D===null?f(a,c):D&&D.isColor&&(f(D,1),w=!0);const B=r.xr.getEnvironmentBlendMode();B==="additive"?n.buffers.color.setClear(0,0,0,1,o):B==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(r.autoClear||w)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function g(x,w){const D=p(w);D&&(D.isCubeTexture||D.mapping===us)?(A===void 0&&(A=new wt(new Ri(1,1,1),new hn({name:"BackgroundCubeMaterial",uniforms:As(ln.backgroundCube.uniforms),vertexShader:ln.backgroundCube.vertexShader,fragmentShader:ln.backgroundCube.fragmentShader,side:Nt,depthTest:!1,depthWrite:!1,fog:!1})),A.geometry.deleteAttribute("normal"),A.geometry.deleteAttribute("uv"),A.onBeforeRender=function(B,b,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(A.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(A)),fi.copy(w.backgroundRotation),fi.x*=-1,fi.y*=-1,fi.z*=-1,D.isCubeTexture&&D.isRenderTargetTexture===!1&&(fi.y*=-1,fi.z*=-1),A.material.uniforms.envMap.value=D,A.material.uniforms.flipEnvMap.value=D.isCubeTexture&&D.isRenderTargetTexture===!1?-1:1,A.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,A.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,A.material.uniforms.backgroundRotation.value.setFromMatrix4(Fw.makeRotationFromEuler(fi)),A.material.toneMapped=Xe.getTransfer(D.colorSpace)!==at,(h!==D||u!==D.version||d!==r.toneMapping)&&(A.material.needsUpdate=!0,h=D,u=D.version,d=r.toneMapping),A.layers.enableAll(),x.unshift(A,A.geometry,A.material,0,0,null)):D&&D.isTexture&&(l===void 0&&(l=new wt(new gs(2,2),new hn({name:"BackgroundMaterial",uniforms:As(ln.background.uniforms),vertexShader:ln.background.vertexShader,fragmentShader:ln.background.fragmentShader,side:Un,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=D,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.toneMapped=Xe.getTransfer(D.colorSpace)!==at,D.matrixAutoUpdate===!0&&D.updateMatrix(),l.material.uniforms.uvTransform.value.copy(D.matrix),(h!==D||u!==D.version||d!==r.toneMapping)&&(l.material.needsUpdate=!0,h=D,u=D.version,d=r.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function f(x,w){x.getRGB(oo,su(r)),n.buffers.color.setClear(oo.r,oo.g,oo.b,w,o)}function _(){A!==void 0&&(A.geometry.dispose(),A.material.dispose(),A=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(x,w=1){a.set(x),c=w,f(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(x){c=x,f(a,c)},render:m,addToRenderList:g,dispose:_}}function Uw(r,e){const t=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=u(null);let s=i,o=!1;function a(E,P,k,N,H){let X=!1;const G=h(N,k,P);s!==G&&(s=G,l(s.object)),X=d(E,N,k,H),X&&p(E,N,k,H),H!==null&&e.update(H,r.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,w(E,P,k,N),H!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function c(){return r.createVertexArray()}function l(E){return r.bindVertexArray(E)}function A(E){return r.deleteVertexArray(E)}function h(E,P,k){const N=k.wireframe===!0;let H=n[E.id];H===void 0&&(H={},n[E.id]=H);let X=H[P.id];X===void 0&&(X={},H[P.id]=X);let G=X[N];return G===void 0&&(G=u(c()),X[N]=G),G}function u(E){const P=[],k=[],N=[];for(let H=0;H<t;H++)P[H]=0,k[H]=0,N[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:k,attributeDivisors:N,object:E,attributes:{},index:null}}function d(E,P,k,N){const H=s.attributes,X=P.attributes;let G=0;const ie=k.getAttributes();for(const z in ie)if(ie[z].location>=0){const ge=H[z];let Me=X[z];if(Me===void 0&&(z==="instanceMatrix"&&E.instanceMatrix&&(Me=E.instanceMatrix),z==="instanceColor"&&E.instanceColor&&(Me=E.instanceColor)),ge===void 0||ge.attribute!==Me||Me&&ge.data!==Me.data)return!0;G++}return s.attributesNum!==G||s.index!==N}function p(E,P,k,N){const H={},X=P.attributes;let G=0;const ie=k.getAttributes();for(const z in ie)if(ie[z].location>=0){let ge=X[z];ge===void 0&&(z==="instanceMatrix"&&E.instanceMatrix&&(ge=E.instanceMatrix),z==="instanceColor"&&E.instanceColor&&(ge=E.instanceColor));const Me={};Me.attribute=ge,ge&&ge.data&&(Me.data=ge.data),H[z]=Me,G++}s.attributes=H,s.attributesNum=G,s.index=N}function m(){const E=s.newAttributes;for(let P=0,k=E.length;P<k;P++)E[P]=0}function g(E){f(E,0)}function f(E,P){const k=s.newAttributes,N=s.enabledAttributes,H=s.attributeDivisors;k[E]=1,N[E]===0&&(r.enableVertexAttribArray(E),N[E]=1),H[E]!==P&&(r.vertexAttribDivisor(E,P),H[E]=P)}function _(){const E=s.newAttributes,P=s.enabledAttributes;for(let k=0,N=P.length;k<N;k++)P[k]!==E[k]&&(r.disableVertexAttribArray(k),P[k]=0)}function x(E,P,k,N,H,X,G){G===!0?r.vertexAttribIPointer(E,P,k,H,X):r.vertexAttribPointer(E,P,k,N,H,X)}function w(E,P,k,N){m();const H=N.attributes,X=k.getAttributes(),G=P.defaultAttributeValues;for(const ie in X){const z=X[ie];if(z.location>=0){let ae=H[ie];if(ae===void 0&&(ie==="instanceMatrix"&&E.instanceMatrix&&(ae=E.instanceMatrix),ie==="instanceColor"&&E.instanceColor&&(ae=E.instanceColor)),ae!==void 0){const ge=ae.normalized,Me=ae.itemSize,He=e.get(ae);if(He===void 0)continue;const it=He.buffer,J=He.type,re=He.bytesPerElement,ye=J===r.INT||J===r.UNSIGNED_INT||ae.gpuType===ea;if(ae.isInterleavedBufferAttribute){const oe=ae.data,be=oe.stride,Ke=ae.offset;if(oe.isInstancedInterleavedBuffer){for(let Te=0;Te<z.locationSize;Te++)f(z.location+Te,oe.meshPerAttribute);E.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let Te=0;Te<z.locationSize;Te++)g(z.location+Te);r.bindBuffer(r.ARRAY_BUFFER,it);for(let Te=0;Te<z.locationSize;Te++)x(z.location+Te,Me/z.locationSize,J,ge,be*re,(Ke+Me/z.locationSize*Te)*re,ye)}else{if(ae.isInstancedBufferAttribute){for(let oe=0;oe<z.locationSize;oe++)f(z.location+oe,ae.meshPerAttribute);E.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let oe=0;oe<z.locationSize;oe++)g(z.location+oe);r.bindBuffer(r.ARRAY_BUFFER,it);for(let oe=0;oe<z.locationSize;oe++)x(z.location+oe,Me/z.locationSize,J,ge,Me*re,Me/z.locationSize*oe*re,ye)}}else if(G!==void 0){const ge=G[ie];if(ge!==void 0)switch(ge.length){case 2:r.vertexAttrib2fv(z.location,ge);break;case 3:r.vertexAttrib3fv(z.location,ge);break;case 4:r.vertexAttrib4fv(z.location,ge);break;default:r.vertexAttrib1fv(z.location,ge)}}}}_()}function D(){I();for(const E in n){const P=n[E];for(const k in P){const N=P[k];for(const H in N)A(N[H].object),delete N[H];delete P[k]}delete n[E]}}function B(E){if(n[E.id]===void 0)return;const P=n[E.id];for(const k in P){const N=P[k];for(const H in N)A(N[H].object),delete N[H];delete P[k]}delete n[E.id]}function b(E){for(const P in n){const k=n[P];if(k[E.id]===void 0)continue;const N=k[E.id];for(const H in N)A(N[H].object),delete N[H];delete k[E.id]}}function I(){M(),o=!0,s!==i&&(s=i,l(s.object))}function M(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:I,resetDefaultState:M,dispose:D,releaseStatesOfGeometry:B,releaseStatesOfProgram:b,initAttributes:m,enableAttribute:g,disableUnusedAttributes:_}}function Nw(r,e,t){let n;function i(l){n=l}function s(l,A){r.drawArrays(n,l,A),t.update(A,n,1)}function o(l,A,h){h!==0&&(r.drawArraysInstanced(n,l,A,h),t.update(A,n,h))}function a(l,A,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,A,0,h);let d=0;for(let p=0;p<h;p++)d+=A[p];t.update(d,n,1)}function c(l,A,h,u){if(h===0)return;const d=e.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<l.length;p++)o(l[p],A[p],u[p]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,A,0,u,0,h);let p=0;for(let m=0;m<h;m++)p+=A[m]*u[m];t.update(p,n,1)}}this.setMode=i,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Ow(r,e,t,n){let i;function s(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const b=e.get("EXT_texture_filter_anisotropic");i=r.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(b){return!(b!==Ut&&n.convert(b)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(b){const I=b===ds&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(b!==xn&&n.convert(b)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&b!==Wt&&!I)}function c(b){if(b==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const A=c(l);A!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",A,"instead."),l=A);const h=t.logarithmicDepthBuffer===!0,u=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),d=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),p=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=r.getParameter(r.MAX_TEXTURE_SIZE),g=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),f=r.getParameter(r.MAX_VERTEX_ATTRIBS),_=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),x=r.getParameter(r.MAX_VARYING_VECTORS),w=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),D=p>0,B=r.getParameter(r.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:m,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:_,maxVaryings:x,maxFragmentUniforms:w,vertexTextures:D,maxSamples:B}}function Qw(r){const e=this;let t=null,n=0,i=!1,s=!1;const o=new Jn,a=new Qe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const d=h.length!==0||u||n!==0||i;return i=u,n=h.length,d},this.beginShadows=function(){s=!0,A(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,u){t=A(h,u,0)},this.setState=function(h,u,d){const p=h.clippingPlanes,m=h.clipIntersection,g=h.clipShadows,f=r.get(h);if(!i||p===null||p.length===0||s&&!g)s?A(null):l();else{const _=s?0:n,x=_*4;let w=f.clippingState||null;c.value=w,w=A(p,u,x,d);for(let D=0;D!==x;++D)w[D]=t[D];f.clippingState=w,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function A(h,u,d,p){const m=h!==null?h.length:0;let g=null;if(m!==0){if(g=c.value,p!==!0||g===null){const f=d+m*4,_=u.matrixWorldInverse;a.getNormalMatrix(_),(g===null||g.length<f)&&(g=new Float32Array(f));for(let x=0,w=d;x!==m;++x,w+=4)o.copy(h[x]).applyMatrix4(_,a),o.normal.toArray(g,w),g[w+3]=o.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=m,e.numIntersection=0,g}}function kw(r){let e=new WeakMap;function t(o,a){return a===Gs?o.mapping=Nn:a===zs&&(o.mapping=Kn),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Gs||a===zs)if(e.has(o)){const c=e.get(o).texture;return t(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new au(c.height);return l.fromEquirectangularTexture(r,o),e.set(o,l),o.addEventListener("dispose",i),t(l.texture,o.mapping)}else return null}}return o}function i(o){const a=o.target;a.removeEventListener("dispose",i);const c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}const os=4,QA=[.125,.215,.35,.446,.526,.582],wi=20,gc=new Da,kA=new pe;let mc=null,wc=0,xc=0,_c=!1;const mi=(1+Math.sqrt(5))/2,es=1/mi,HA=[new S(-mi,es,0),new S(mi,es,0),new S(-es,0,mi),new S(es,0,mi),new S(0,mi,-es),new S(0,mi,es),new S(-1,1,-1),new S(1,1,-1),new S(-1,1,1),new S(1,1,1)];class Uc{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){mc=this._renderer.getRenderTarget(),wc=this._renderer.getActiveCubeFace(),xc=this._renderer.getActiveMipmapLevel(),_c=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,i,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=VA(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=zA(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(mc,wc,xc),this._renderer.xr.enabled=_c,e.scissorTest=!1,ao(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Nn||e.mapping===Kn?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),mc=this._renderer.getRenderTarget(),wc=this._renderer.getActiveCubeFace(),xc=this._renderer.getActiveMipmapLevel(),_c=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:xt,minFilter:xt,generateMipmaps:!1,type:ds,format:Ut,colorSpace:Di,depthBuffer:!1},i=GA(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=GA(e,t,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Hw(s)),this._blurMaterial=Gw(s,e,t)}return i}_compileMaterial(e){const t=new wt(this._lodPlanes[0],e);this._renderer.compile(t,gc)}_sceneToCubeUV(e,t,n,i){const a=new yt(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],A=this._renderer,h=A.autoClear,u=A.toneMapping;A.getClearColor(kA),A.toneMapping=Fn,A.autoClear=!1;const d=new jn({name:"PMREM.Background",side:Nt,depthWrite:!1,depthTest:!1}),p=new wt(new Ri,d);let m=!1;const g=e.background;g?g.isColor&&(d.color.copy(g),e.background=null,m=!0):(d.color.copy(kA),m=!0);for(let f=0;f<6;f++){const _=f%3;_===0?(a.up.set(0,c[f],0),a.lookAt(l[f],0,0)):_===1?(a.up.set(0,0,c[f]),a.lookAt(0,l[f],0)):(a.up.set(0,c[f],0),a.lookAt(0,0,l[f]));const x=this._cubeSize;ao(i,_*x,f>2?x:0,x,x),A.setRenderTarget(i),m&&A.render(p,a),A.render(e,a)}p.geometry.dispose(),p.material.dispose(),A.toneMapping=u,A.autoClear=h,e.background=g}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===Nn||e.mapping===Kn;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=VA()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=zA());const s=i?this._cubemapMaterial:this._equirectMaterial,o=new wt(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=e;const c=this._cubeSize;ao(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,gc)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodPlanes.length;for(let s=1;s<i;s++){const o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=HA[(i-s-1)%HA.length];this._blur(e,s-1,s,o,a)}t.autoClear=n}_blur(e,t,n,i,s){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,i,"latitudinal",s),this._halfBlur(o,e,n,n,i,"longitudinal",s)}_halfBlur(e,t,n,i,s,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const A=3,h=new wt(this._lodPlanes[i],l),u=l.uniforms,d=this._sizeLods[n]-1,p=isFinite(s)?Math.PI/(2*d):2*Math.PI/(2*wi-1),m=s/p,g=isFinite(s)?1+Math.floor(A*m):wi;g>wi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${wi}`);const f=[];let _=0;for(let b=0;b<wi;++b){const I=b/m,M=Math.exp(-I*I/2);f.push(M),b===0?_+=M:b<g&&(_+=2*M)}for(let b=0;b<f.length;b++)f[b]=f[b]/_;u.envMap.value=e.texture,u.samples.value=g,u.weights.value=f,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:x}=this;u.dTheta.value=p,u.mipInt.value=x-n;const w=this._sizeLods[i],D=3*w*(i>x-os?i-x+os:0),B=4*(this._cubeSize-w);ao(t,D,B,3*w,2*w),c.setRenderTarget(t),c.render(h,gc)}}function Hw(r){const e=[],t=[],n=[];let i=r;const s=r-os+1+QA.length;for(let o=0;o<s;o++){const a=Math.pow(2,i);t.push(a);let c=1/a;o>r-os?c=QA[o-r+os-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),A=-l,h=1+l,u=[A,A,h,A,h,h,A,A,h,h,A,h],d=6,p=6,m=3,g=2,f=1,_=new Float32Array(m*p*d),x=new Float32Array(g*p*d),w=new Float32Array(f*p*d);for(let B=0;B<d;B++){const b=B%3*2/3-1,I=B>2?0:-1,M=[b,I,0,b+2/3,I,0,b+2/3,I+1,0,b,I,0,b+2/3,I+1,0,b,I+1,0];_.set(M,m*p*B),x.set(u,g*p*B);const E=[B,B,B,B,B,B];w.set(E,f*p*B)}const D=new ke;D.setAttribute("position",new tt(_,m)),D.setAttribute("uv",new tt(x,g)),D.setAttribute("faceIndex",new tt(w,f)),e.push(D),i>os&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function GA(r,e,t){const n=new _n(r,e,t);return n.texture.mapping=us,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ao(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function Gw(r,e,t){const n=new Float32Array(wi),i=new S(0,1,0);return new hn({name:"SphericalGaussianBlur",defines:{n:wi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Ml(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Rn,depthTest:!1,depthWrite:!1})}function zA(){return new hn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ml(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Rn,depthTest:!1,depthWrite:!1})}function VA(){return new hn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ml(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Rn,depthTest:!1,depthWrite:!1})}function Ml(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function zw(r){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Gs||c===zs,A=c===Nn||c===Kn;if(l||A){let h=e.get(a);const u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return t===null&&(t=new Uc(r)),h=l?t.fromEquirectangular(a,h):t.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),h.texture;if(h!==void 0)return h.texture;{const d=a.image;return l&&d&&d.height>0||A&&d&&i(d)?(t===null&&(t=new Uc(r)),h=l?t.fromEquirectangular(a):t.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),a.addEventListener("dispose",s),h.texture):null}}}return a}function i(a){let c=0;const l=6;for(let A=0;A<l;A++)a[A]!==void 0&&c++;return c===l}function s(a){const c=a.target;c.removeEventListener("dispose",s);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function Vw(r){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&ts("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Ww(r,e,t,n){const i={},s=new WeakMap;function o(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const p in u.attributes)e.remove(u.attributes[p]);u.removeEventListener("dispose",o),delete i[u.id];const d=s.get(u);d&&(e.remove(d),s.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function a(h,u){return i[u.id]===!0||(u.addEventListener("dispose",o),i[u.id]=!0,t.memory.geometries++),u}function c(h){const u=h.attributes;for(const d in u)e.update(u[d],r.ARRAY_BUFFER)}function l(h){const u=[],d=h.index,p=h.attributes.position;let m=0;if(d!==null){const _=d.array;m=d.version;for(let x=0,w=_.length;x<w;x+=3){const D=_[x+0],B=_[x+1],b=_[x+2];u.push(D,B,B,b,b,D)}}else if(p!==void 0){const _=p.array;m=p.version;for(let x=0,w=_.length/3-1;x<w;x+=3){const D=x+0,B=x+1,b=x+2;u.push(D,B,B,b,b,D)}}else return;const g=new(eu(u)?$c:jc)(u,1);g.version=m;const f=s.get(h);f&&e.remove(f),s.set(h,g)}function A(h){const u=s.get(h);if(u){const d=h.index;d!==null&&u.version<d.version&&l(h)}else l(h);return s.get(h)}return{get:a,update:c,getWireframeAttribute:A}}function Yw(r,e,t){let n;function i(u){n=u}let s,o;function a(u){s=u.type,o=u.bytesPerElement}function c(u,d){r.drawElements(n,d,s,u*o),t.update(d,n,1)}function l(u,d,p){p!==0&&(r.drawElementsInstanced(n,d,s,u*o,p),t.update(d,n,p))}function A(u,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,s,u,0,p);let g=0;for(let f=0;f<p;f++)g+=d[f];t.update(g,n,1)}function h(u,d,p,m){if(p===0)return;const g=e.get("WEBGL_multi_draw");if(g===null)for(let f=0;f<u.length;f++)l(u[f]/o,d[f],m[f]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,s,u,0,m,0,p);let f=0;for(let _=0;_<p;_++)f+=d[_]*m[_];t.update(f,n,1)}}this.setMode=i,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=A,this.renderMultiDrawInstances=h}function Jw(r){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(t.calls++,o){case r.TRIANGLES:t.triangles+=a*(s/3);break;case r.LINES:t.lines+=a*(s/2);break;case r.LINE_STRIP:t.lines+=a*(s-1);break;case r.LINE_LOOP:t.lines+=a*s;break;case r.POINTS:t.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Xw(r,e,t){const n=new WeakMap,i=new je;function s(o,a,c){const l=o.morphTargetInfluences,A=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=A!==void 0?A.length:0;let u=n.get(a);if(u===void 0||u.count!==h){let M=function(){b.dispose(),n.delete(a),a.removeEventListener("dispose",M)};u!==void 0&&u.texture.dispose();const d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],_=a.morphAttributes.color||[];let x=0;d===!0&&(x=1),p===!0&&(x=2),m===!0&&(x=3);let w=a.attributes.position.count*x,D=1;w>e.maxTextureSize&&(D=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);const B=new Float32Array(w*D*4*h),b=new cr(B,w,D,h);b.type=Wt,b.needsUpdate=!0;const I=x*4;for(let E=0;E<h;E++){const P=g[E],k=f[E],N=_[E],H=w*D*4*E;for(let X=0;X<P.count;X++){const G=X*I;d===!0&&(i.fromBufferAttribute(P,X),B[H+G+0]=i.x,B[H+G+1]=i.y,B[H+G+2]=i.z,B[H+G+3]=0),p===!0&&(i.fromBufferAttribute(k,X),B[H+G+4]=i.x,B[H+G+5]=i.y,B[H+G+6]=i.z,B[H+G+7]=0),m===!0&&(i.fromBufferAttribute(N,X),B[H+G+8]=i.x,B[H+G+9]=i.y,B[H+G+10]=i.z,B[H+G+11]=N.itemSize===4?i.w:1)}}u={count:h,texture:b,size:new q(w,D)},n.set(a,u),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(r,"morphTexture",o.morphTexture,t);else{let d=0;for(let m=0;m<l.length;m++)d+=l[m];const p=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(r,"morphTargetBaseInfluence",p),c.getUniforms().setValue(r,"morphTargetInfluences",l)}c.getUniforms().setValue(r,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(r,"morphTargetsTextureSize",u.size)}return{update:s}}function Kw(r,e,t,n){let i=new WeakMap;function s(c){const l=n.render.frame,A=c.geometry,h=e.get(c,A);if(i.get(h)!==l&&(e.update(h),i.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),i.get(c)!==l&&(t.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,r.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;i.get(u)!==l&&(u.update(),i.set(u,l))}return h}function o(){i=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:o}}const od=new ft,WA=new il(1,1),ad=new cr,cd=new ca,ld=new lr,YA=[],JA=[],XA=new Float32Array(16),KA=new Float32Array(9),qA=new Float32Array(4);function ms(r,e,t){const n=r[0];if(n<=0||n>0)return r;const i=e*t;let s=YA[i];if(s===void 0&&(s=new Float32Array(i),YA[i]=s),e!==0){n.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,r[o].toArray(s,a)}return s}function _t(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function Et(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function Pa(r,e){let t=JA[e];t===void 0&&(t=new Int32Array(e),JA[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function qw(r,e){const t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Zw(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;r.uniform2fv(this.addr,e),Et(t,e)}}function jw(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(_t(t,e))return;r.uniform3fv(this.addr,e),Et(t,e)}}function $w(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;r.uniform4fv(this.addr,e),Et(t,e)}}function ex(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(_t(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(_t(t,n))return;qA.set(n),r.uniformMatrix2fv(this.addr,!1,qA),Et(t,n)}}function tx(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(_t(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(_t(t,n))return;KA.set(n),r.uniformMatrix3fv(this.addr,!1,KA),Et(t,n)}}function nx(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(_t(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(_t(t,n))return;XA.set(n),r.uniformMatrix4fv(this.addr,!1,XA),Et(t,n)}}function ix(r,e){const t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function sx(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;r.uniform2iv(this.addr,e),Et(t,e)}}function rx(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(_t(t,e))return;r.uniform3iv(this.addr,e),Et(t,e)}}function ox(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;r.uniform4iv(this.addr,e),Et(t,e)}}function ax(r,e){const t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function cx(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;r.uniform2uiv(this.addr,e),Et(t,e)}}function lx(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(_t(t,e))return;r.uniform3uiv(this.addr,e),Et(t,e)}}function Ax(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;r.uniform4uiv(this.addr,e),Et(t,e)}}function hx(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_2D_SHADOW?(WA.compareFunction=qc,s=WA):s=od,t.setTexture2D(e||s,i)}function ux(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||cd,i)}function dx(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||ld,i)}function fx(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||ad,i)}function px(r){switch(r){case 5126:return qw;case 35664:return Zw;case 35665:return jw;case 35666:return $w;case 35674:return ex;case 35675:return tx;case 35676:return nx;case 5124:case 35670:return ix;case 35667:case 35671:return sx;case 35668:case 35672:return rx;case 35669:case 35673:return ox;case 5125:return ax;case 36294:return cx;case 36295:return lx;case 36296:return Ax;case 35678:case 36198:case 36298:case 36306:case 35682:return hx;case 35679:case 36299:case 36307:return ux;case 35680:case 36300:case 36308:case 36293:return dx;case 36289:case 36303:case 36311:case 36292:return fx}}function gx(r,e){r.uniform1fv(this.addr,e)}function mx(r,e){const t=ms(e,this.size,2);r.uniform2fv(this.addr,t)}function wx(r,e){const t=ms(e,this.size,3);r.uniform3fv(this.addr,t)}function xx(r,e){const t=ms(e,this.size,4);r.uniform4fv(this.addr,t)}function _x(r,e){const t=ms(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function Ex(r,e){const t=ms(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function vx(r,e){const t=ms(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function Mx(r,e){r.uniform1iv(this.addr,e)}function yx(r,e){r.uniform2iv(this.addr,e)}function Bx(r,e){r.uniform3iv(this.addr,e)}function Cx(r,e){r.uniform4iv(this.addr,e)}function Sx(r,e){r.uniform1uiv(this.addr,e)}function Tx(r,e){r.uniform2uiv(this.addr,e)}function bx(r,e){r.uniform3uiv(this.addr,e)}function Dx(r,e){r.uniform4uiv(this.addr,e)}function Ix(r,e,t){const n=this.cache,i=e.length,s=Pa(t,i);_t(n,s)||(r.uniform1iv(this.addr,s),Et(n,s));for(let o=0;o!==i;++o)t.setTexture2D(e[o]||od,s[o])}function Px(r,e,t){const n=this.cache,i=e.length,s=Pa(t,i);_t(n,s)||(r.uniform1iv(this.addr,s),Et(n,s));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||cd,s[o])}function Rx(r,e,t){const n=this.cache,i=e.length,s=Pa(t,i);_t(n,s)||(r.uniform1iv(this.addr,s),Et(n,s));for(let o=0;o!==i;++o)t.setTextureCube(e[o]||ld,s[o])}function Fx(r,e,t){const n=this.cache,i=e.length,s=Pa(t,i);_t(n,s)||(r.uniform1iv(this.addr,s),Et(n,s));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||ad,s[o])}function Lx(r){switch(r){case 5126:return gx;case 35664:return mx;case 35665:return wx;case 35666:return xx;case 35674:return _x;case 35675:return Ex;case 35676:return vx;case 5124:case 35670:return Mx;case 35667:case 35671:return yx;case 35668:case 35672:return Bx;case 35669:case 35673:return Cx;case 5125:return Sx;case 36294:return Tx;case 36295:return bx;case 36296:return Dx;case 35678:case 36198:case 36298:case 36306:case 35682:return Ix;case 35679:case 36299:case 36307:return Px;case 35680:case 36300:case 36308:case 36293:return Rx;case 36289:case 36303:case 36311:case 36292:return Fx}}class Ux{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=px(t.type)}}class Nx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Lx(t.type)}}class Ox{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let s=0,o=i.length;s!==o;++s){const a=i[s];a.setValue(e,t[a.id],n)}}}const Ec=/(\w+)(\])?(\[|\.)?/g;function ZA(r,e){r.seq.push(e),r.map[e.id]=e}function Qx(r,e,t){const n=r.name,i=n.length;for(Ec.lastIndex=0;;){const s=Ec.exec(n),o=Ec.lastIndex;let a=s[1];const c=s[2]==="]",l=s[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===i){ZA(t,l===void 0?new Ux(a,r,e):new Nx(a,r,e));break}else{let h=t.map[a];h===void 0&&(h=new Ox(a),ZA(t,h)),t=h}}}class ho{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const s=e.getActiveUniform(t,i),o=e.getUniformLocation(t,s.name);Qx(s,o,this)}}setValue(e,t,n,i){const s=this.map[t];s!==void 0&&s.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,o=t.length;s!==o;++s){const a=t[s],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,s=e.length;i!==s;++i){const o=e[i];o.id in t&&n.push(o)}return n}}function jA(r,e,t){const n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}const kx=37297;let Hx=0;function Gx(r,e){const t=r.split(`
`),n=[],i=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=i;o<s;o++){const a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}const $A=new Qe;function zx(r){Xe._getMatrix($A,Xe.workingColorSpace,r);const e=`mat3( ${$A.elements.map(t=>t.toFixed(4))} )`;switch(Xe.getTransfer(r)){case Xs:return[e,"LinearTransferOETF"];case at:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",r),[e,"LinearTransferOETF"]}}function eh(r,e,t){const n=r.getShaderParameter(e,r.COMPILE_STATUS),i=r.getShaderInfoLog(e).trim();if(n&&i==="")return"";const s=/ERROR: 0:(\d+)/.exec(i);if(s){const o=parseInt(s[1]);return t.toUpperCase()+`

`+i+`

`+Gx(r.getShaderSource(e),o)}else return i}function Vx(r,e){const t=zx(e);return[`vec4 ${r}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Wx(r,e){let t;switch(e){case Rh:t="Linear";break;case Fh:t="Reinhard";break;case Lh:t="Cineon";break;case Uh:t="ACESFilmic";break;case Oh:t="AgX";break;case Qh:t="Neutral";break;case Nh:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const co=new S;function Yx(){Xe.getLuminanceCoefficients(co);const r=co.x.toFixed(4),e=co.y.toFixed(4),t=co.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Jx(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ps).join(`
`)}function Xx(r){const e=[];for(const t in r){const n=r[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Kx(r,e){const t={},n=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const s=r.getActiveAttrib(e,i),o=s.name;let a=1;s.type===r.FLOAT_MAT2&&(a=2),s.type===r.FLOAT_MAT3&&(a=3),s.type===r.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:r.getAttribLocation(e,o),locationSize:a}}return t}function Ps(r){return r!==""}function th(r,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function nh(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const qx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nc(r){return r.replace(qx,jx)}const Zx=new Map;function jx(r,e){let t=Ve[e];if(t===void 0){const n=Zx.get(e);if(n!==void 0)t=Ve[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Nc(t)}const $x=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ih(r){return r.replace($x,e_)}function e_(r,e,t,n){let i="";for(let s=parseInt(e);s<parseInt(t);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function sh(r){let e=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function t_(r){let e="SHADOWMAP_TYPE_BASIC";return r.shadowMapType===Oc?e="SHADOWMAP_TYPE_PCF":r.shadowMapType===uh?e="SHADOWMAP_TYPE_PCF_SOFT":r.shadowMapType===fn&&(e="SHADOWMAP_TYPE_VSM"),e}function n_(r){let e="ENVMAP_TYPE_CUBE";if(r.envMap)switch(r.envMapMode){case Nn:case Kn:e="ENVMAP_TYPE_CUBE";break;case us:e="ENVMAP_TYPE_CUBE_UV";break}return e}function i_(r){let e="ENVMAP_MODE_REFLECTION";if(r.envMap)switch(r.envMapMode){case Kn:e="ENVMAP_MODE_REFRACTION";break}return e}function s_(r){let e="ENVMAP_BLENDING_NONE";if(r.envMap)switch(r.combine){case or:e="ENVMAP_BLENDING_MULTIPLY";break;case Ih:e="ENVMAP_BLENDING_MIX";break;case Ph:e="ENVMAP_BLENDING_ADD";break}return e}function r_(r){const e=r.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function o_(r,e,t,n){const i=r.getContext(),s=t.defines;let o=t.vertexShader,a=t.fragmentShader;const c=t_(t),l=n_(t),A=i_(t),h=s_(t),u=r_(t),d=Jx(t),p=Xx(s),m=i.createProgram();let g,f,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(Ps).join(`
`),g.length>0&&(g+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(Ps).join(`
`),f.length>0&&(f+=`
`)):(g=[sh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+A:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ps).join(`
`),f=[sh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+A:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Fn?"#define TONE_MAPPING":"",t.toneMapping!==Fn?Ve.tonemapping_pars_fragment:"",t.toneMapping!==Fn?Wx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ve.colorspace_pars_fragment,Vx("linearToOutputTexel",t.outputColorSpace),Yx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ps).join(`
`)),o=Nc(o),o=th(o,t),o=nh(o,t),a=Nc(a),a=th(a,t),a=nh(a,t),o=ih(o),a=ih(a),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,f=["#define varying in",t.glslVersion===Tc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Tc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const x=_+g+o,w=_+f+a,D=jA(i,i.VERTEX_SHADER,x),B=jA(i,i.FRAGMENT_SHADER,w);i.attachShader(m,D),i.attachShader(m,B),t.index0AttributeName!==void 0?i.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function b(P){if(r.debug.checkShaderErrors){const k=i.getProgramInfoLog(m).trim(),N=i.getShaderInfoLog(D).trim(),H=i.getShaderInfoLog(B).trim();let X=!0,G=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(X=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,m,D,B);else{const ie=eh(i,D,"vertex"),z=eh(i,B,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+k+`
`+ie+`
`+z)}else k!==""?console.warn("THREE.WebGLProgram: Program Info Log:",k):(N===""||H==="")&&(G=!1);G&&(P.diagnostics={runnable:X,programLog:k,vertexShader:{log:N,prefix:g},fragmentShader:{log:H,prefix:f}})}i.deleteShader(D),i.deleteShader(B),I=new ho(i,m),M=Kx(i,m)}let I;this.getUniforms=function(){return I===void 0&&b(this),I};let M;this.getAttributes=function(){return M===void 0&&b(this),M};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(m,kx)),E},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Hx++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=D,this.fragmentShader=B,this}let a_=0;class c_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),s=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new l_(e),t.set(e,n)),n}}class l_{constructor(e){this.id=a_++,this.code=e,this.usedTimes=0}}function A_(r,e,t,n,i,s,o){const a=new la,c=new c_,l=new Set,A=[],h=i.logarithmicDepthBuffer,u=i.vertexTextures;let d=i.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(M){return l.add(M),M===0?"uv":`uv${M}`}function g(M,E,P,k,N){const H=k.fog,X=N.geometry,G=M.isMeshStandardMaterial?k.environment:null,ie=(M.isMeshStandardMaterial?t:e).get(M.envMap||G),z=ie&&ie.mapping===us?ie.image.height:null,ae=p[M.type];M.precision!==null&&(d=i.getMaxPrecision(M.precision),d!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",d,"instead."));const ge=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Me=ge!==void 0?ge.length:0;let He=0;X.morphAttributes.position!==void 0&&(He=1),X.morphAttributes.normal!==void 0&&(He=2),X.morphAttributes.color!==void 0&&(He=3);let it,J,re,ye;if(ae){const ot=ln[ae];it=ot.vertexShader,J=ot.fragmentShader}else it=M.vertexShader,J=M.fragmentShader,c.update(M),re=c.getVertexShaderID(M),ye=c.getFragmentShaderID(M);const oe=r.getRenderTarget(),be=r.state.buffers.depth.getReversed(),Ke=N.isInstancedMesh===!0,Te=N.isBatchedMesh===!0,nt=!!M.map,$=!!M.matcap,j=!!ie,T=!!M.aoMap,Se=!!M.lightMap,ee=!!M.bumpMap,we=!!M.normalMap,se=!!M.displacementMap,Re=!!M.emissiveMap,ue=!!M.metalnessMap,C=!!M.roughnessMap,v=M.anisotropy>0,U=M.clearcoat>0,W=M.dispersion>0,Z=M.iridescence>0,Y=M.sheen>0,Ce=M.transmission>0,le=v&&!!M.anisotropyMap,me=U&&!!M.clearcoatMap,Ye=U&&!!M.clearcoatNormalMap,ne=U&&!!M.clearcoatRoughnessMap,_e=Z&&!!M.iridescenceMap,Pe=Z&&!!M.iridescenceThicknessMap,Le=Y&&!!M.sheenColorMap,Ee=Y&&!!M.sheenRoughnessMap,Je=!!M.specularMap,We=!!M.specularColorMap,ct=!!M.specularIntensityMap,R=Ce&&!!M.transmissionMap,Ae=Ce&&!!M.thicknessMap,V=!!M.gradientMap,K=!!M.alphaMap,fe=M.alphaTest>0,de=!!M.alphaHash,ze=!!M.extensions;let ht=Fn;M.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(ht=r.toneMapping);const Ct={shaderID:ae,shaderType:M.type,shaderName:M.name,vertexShader:it,fragmentShader:J,defines:M.defines,customVertexShaderID:re,customFragmentShaderID:ye,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:d,batching:Te,batchingColor:Te&&N._colorsTexture!==null,instancing:Ke,instancingColor:Ke&&N.instanceColor!==null,instancingMorph:Ke&&N.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:oe===null?r.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:Di,alphaToCoverage:!!M.alphaToCoverage,map:nt,matcap:$,envMap:j,envMapMode:j&&ie.mapping,envMapCubeUVHeight:z,aoMap:T,lightMap:Se,bumpMap:ee,normalMap:we,displacementMap:u&&se,emissiveMap:Re,normalMapObjectSpace:we&&M.normalMapType===Yh,normalMapTangentSpace:we&&M.normalMapType===Zn,metalnessMap:ue,roughnessMap:C,anisotropy:v,anisotropyMap:le,clearcoat:U,clearcoatMap:me,clearcoatNormalMap:Ye,clearcoatRoughnessMap:ne,dispersion:W,iridescence:Z,iridescenceMap:_e,iridescenceThicknessMap:Pe,sheen:Y,sheenColorMap:Le,sheenRoughnessMap:Ee,specularMap:Je,specularColorMap:We,specularIntensityMap:ct,transmission:Ce,transmissionMap:R,thicknessMap:Ae,gradientMap:V,opaque:M.transparent===!1&&M.blending===Mi&&M.alphaToCoverage===!1,alphaMap:K,alphaTest:fe,alphaHash:de,combine:M.combine,mapUv:nt&&m(M.map.channel),aoMapUv:T&&m(M.aoMap.channel),lightMapUv:Se&&m(M.lightMap.channel),bumpMapUv:ee&&m(M.bumpMap.channel),normalMapUv:we&&m(M.normalMap.channel),displacementMapUv:se&&m(M.displacementMap.channel),emissiveMapUv:Re&&m(M.emissiveMap.channel),metalnessMapUv:ue&&m(M.metalnessMap.channel),roughnessMapUv:C&&m(M.roughnessMap.channel),anisotropyMapUv:le&&m(M.anisotropyMap.channel),clearcoatMapUv:me&&m(M.clearcoatMap.channel),clearcoatNormalMapUv:Ye&&m(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ne&&m(M.clearcoatRoughnessMap.channel),iridescenceMapUv:_e&&m(M.iridescenceMap.channel),iridescenceThicknessMapUv:Pe&&m(M.iridescenceThicknessMap.channel),sheenColorMapUv:Le&&m(M.sheenColorMap.channel),sheenRoughnessMapUv:Ee&&m(M.sheenRoughnessMap.channel),specularMapUv:Je&&m(M.specularMap.channel),specularColorMapUv:We&&m(M.specularColorMap.channel),specularIntensityMapUv:ct&&m(M.specularIntensityMap.channel),transmissionMapUv:R&&m(M.transmissionMap.channel),thicknessMapUv:Ae&&m(M.thicknessMap.channel),alphaMapUv:K&&m(M.alphaMap.channel),vertexTangents:!!X.attributes.tangent&&(we||v),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!X.attributes.uv&&(nt||K),fog:!!H,useFog:M.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:be,skinning:N.isSkinnedMesh===!0,morphTargets:X.morphAttributes.position!==void 0,morphNormals:X.morphAttributes.normal!==void 0,morphColors:X.morphAttributes.color!==void 0,morphTargetsCount:Me,morphTextureStride:He,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:r.shadowMap.enabled&&P.length>0,shadowMapType:r.shadowMap.type,toneMapping:ht,decodeVideoTexture:nt&&M.map.isVideoTexture===!0&&Xe.getTransfer(M.map.colorSpace)===at,decodeVideoTextureEmissive:Re&&M.emissiveMap.isVideoTexture===!0&&Xe.getTransfer(M.emissiveMap.colorSpace)===at,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===pn,flipSided:M.side===Nt,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:ze&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ze&&M.extensions.multiDraw===!0||Te)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Ct.vertexUv1s=l.has(1),Ct.vertexUv2s=l.has(2),Ct.vertexUv3s=l.has(3),l.clear(),Ct}function f(M){const E=[];if(M.shaderID?E.push(M.shaderID):(E.push(M.customVertexShaderID),E.push(M.customFragmentShaderID)),M.defines!==void 0)for(const P in M.defines)E.push(P),E.push(M.defines[P]);return M.isRawShaderMaterial===!1&&(_(E,M),x(E,M),E.push(r.outputColorSpace)),E.push(M.customProgramCacheKey),E.join()}function _(M,E){M.push(E.precision),M.push(E.outputColorSpace),M.push(E.envMapMode),M.push(E.envMapCubeUVHeight),M.push(E.mapUv),M.push(E.alphaMapUv),M.push(E.lightMapUv),M.push(E.aoMapUv),M.push(E.bumpMapUv),M.push(E.normalMapUv),M.push(E.displacementMapUv),M.push(E.emissiveMapUv),M.push(E.metalnessMapUv),M.push(E.roughnessMapUv),M.push(E.anisotropyMapUv),M.push(E.clearcoatMapUv),M.push(E.clearcoatNormalMapUv),M.push(E.clearcoatRoughnessMapUv),M.push(E.iridescenceMapUv),M.push(E.iridescenceThicknessMapUv),M.push(E.sheenColorMapUv),M.push(E.sheenRoughnessMapUv),M.push(E.specularMapUv),M.push(E.specularColorMapUv),M.push(E.specularIntensityMapUv),M.push(E.transmissionMapUv),M.push(E.thicknessMapUv),M.push(E.combine),M.push(E.fogExp2),M.push(E.sizeAttenuation),M.push(E.morphTargetsCount),M.push(E.morphAttributeCount),M.push(E.numDirLights),M.push(E.numPointLights),M.push(E.numSpotLights),M.push(E.numSpotLightMaps),M.push(E.numHemiLights),M.push(E.numRectAreaLights),M.push(E.numDirLightShadows),M.push(E.numPointLightShadows),M.push(E.numSpotLightShadows),M.push(E.numSpotLightShadowsWithMaps),M.push(E.numLightProbes),M.push(E.shadowMapType),M.push(E.toneMapping),M.push(E.numClippingPlanes),M.push(E.numClipIntersection),M.push(E.depthPacking)}function x(M,E){a.disableAll(),E.supportsVertexTextures&&a.enable(0),E.instancing&&a.enable(1),E.instancingColor&&a.enable(2),E.instancingMorph&&a.enable(3),E.matcap&&a.enable(4),E.envMap&&a.enable(5),E.normalMapObjectSpace&&a.enable(6),E.normalMapTangentSpace&&a.enable(7),E.clearcoat&&a.enable(8),E.iridescence&&a.enable(9),E.alphaTest&&a.enable(10),E.vertexColors&&a.enable(11),E.vertexAlphas&&a.enable(12),E.vertexUv1s&&a.enable(13),E.vertexUv2s&&a.enable(14),E.vertexUv3s&&a.enable(15),E.vertexTangents&&a.enable(16),E.anisotropy&&a.enable(17),E.alphaHash&&a.enable(18),E.batching&&a.enable(19),E.dispersion&&a.enable(20),E.batchingColor&&a.enable(21),M.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reverseDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),M.push(a.mask)}function w(M){const E=p[M.type];let P;if(E){const k=ln[E];P=ru.clone(k.uniforms)}else P=M.uniforms;return P}function D(M,E){let P;for(let k=0,N=A.length;k<N;k++){const H=A[k];if(H.cacheKey===E){P=H,++P.usedTimes;break}}return P===void 0&&(P=new o_(r,E,M,s),A.push(P)),P}function B(M){if(--M.usedTimes===0){const E=A.indexOf(M);A[E]=A[A.length-1],A.pop(),M.destroy()}}function b(M){c.remove(M)}function I(){c.dispose()}return{getParameters:g,getProgramCacheKey:f,getUniforms:w,acquireProgram:D,releaseProgram:B,releaseShaderCache:b,programs:A,dispose:I}}function h_(){let r=new WeakMap;function e(o){return r.has(o)}function t(o){let a=r.get(o);return a===void 0&&(a={},r.set(o,a)),a}function n(o){r.delete(o)}function i(o,a,c){r.get(o)[a]=c}function s(){r=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:s}}function u_(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function rh(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function oh(){const r=[];let e=0;const t=[],n=[],i=[];function s(){e=0,t.length=0,n.length=0,i.length=0}function o(h,u,d,p,m,g){let f=r[e];return f===void 0?(f={id:h.id,object:h,geometry:u,material:d,groupOrder:p,renderOrder:h.renderOrder,z:m,group:g},r[e]=f):(f.id=h.id,f.object=h,f.geometry=u,f.material=d,f.groupOrder=p,f.renderOrder=h.renderOrder,f.z=m,f.group=g),e++,f}function a(h,u,d,p,m,g){const f=o(h,u,d,p,m,g);d.transmission>0?n.push(f):d.transparent===!0?i.push(f):t.push(f)}function c(h,u,d,p,m,g){const f=o(h,u,d,p,m,g);d.transmission>0?n.unshift(f):d.transparent===!0?i.unshift(f):t.unshift(f)}function l(h,u){t.length>1&&t.sort(h||u_),n.length>1&&n.sort(u||rh),i.length>1&&i.sort(u||rh)}function A(){for(let h=e,u=r.length;h<u;h++){const d=r[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:n,transparent:i,init:s,push:a,unshift:c,finish:A,sort:l}}function d_(){let r=new WeakMap;function e(n,i){const s=r.get(n);let o;return s===void 0?(o=new oh,r.set(n,[o])):i>=s.length?(o=new oh,s.push(o)):o=s[i],o}function t(){r=new WeakMap}return{get:e,dispose:t}}function f_(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new S,color:new pe};break;case"SpotLight":t={position:new S,direction:new S,color:new pe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new S,color:new pe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new S,skyColor:new pe,groundColor:new pe};break;case"RectAreaLight":t={color:new pe,position:new S,halfWidth:new S,halfHeight:new S};break}return r[e.id]=t,t}}}function p_(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=t,t}}}let g_=0;function m_(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function w_(r){const e=new f_,t=p_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new S);const i=new S,s=new Fe,o=new Fe;function a(l){let A=0,h=0,u=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let d=0,p=0,m=0,g=0,f=0,_=0,x=0,w=0,D=0,B=0,b=0;l.sort(m_);for(let M=0,E=l.length;M<E;M++){const P=l[M],k=P.color,N=P.intensity,H=P.distance,X=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)A+=k.r*N,h+=k.g*N,u+=k.b*N;else if(P.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(P.sh.coefficients[G],N);b++}else if(P.isDirectionalLight){const G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const ie=P.shadow,z=t.get(P);z.shadowIntensity=ie.intensity,z.shadowBias=ie.bias,z.shadowNormalBias=ie.normalBias,z.shadowRadius=ie.radius,z.shadowMapSize=ie.mapSize,n.directionalShadow[d]=z,n.directionalShadowMap[d]=X,n.directionalShadowMatrix[d]=P.shadow.matrix,_++}n.directional[d]=G,d++}else if(P.isSpotLight){const G=e.get(P);G.position.setFromMatrixPosition(P.matrixWorld),G.color.copy(k).multiplyScalar(N),G.distance=H,G.coneCos=Math.cos(P.angle),G.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),G.decay=P.decay,n.spot[m]=G;const ie=P.shadow;if(P.map&&(n.spotLightMap[D]=P.map,D++,ie.updateMatrices(P),P.castShadow&&B++),n.spotLightMatrix[m]=ie.matrix,P.castShadow){const z=t.get(P);z.shadowIntensity=ie.intensity,z.shadowBias=ie.bias,z.shadowNormalBias=ie.normalBias,z.shadowRadius=ie.radius,z.shadowMapSize=ie.mapSize,n.spotShadow[m]=z,n.spotShadowMap[m]=X,w++}m++}else if(P.isRectAreaLight){const G=e.get(P);G.color.copy(k).multiplyScalar(N),G.halfWidth.set(P.width*.5,0,0),G.halfHeight.set(0,P.height*.5,0),n.rectArea[g]=G,g++}else if(P.isPointLight){const G=e.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),G.distance=P.distance,G.decay=P.decay,P.castShadow){const ie=P.shadow,z=t.get(P);z.shadowIntensity=ie.intensity,z.shadowBias=ie.bias,z.shadowNormalBias=ie.normalBias,z.shadowRadius=ie.radius,z.shadowMapSize=ie.mapSize,z.shadowCameraNear=ie.camera.near,z.shadowCameraFar=ie.camera.far,n.pointShadow[p]=z,n.pointShadowMap[p]=X,n.pointShadowMatrix[p]=P.shadow.matrix,x++}n.point[p]=G,p++}else if(P.isHemisphereLight){const G=e.get(P);G.skyColor.copy(P.color).multiplyScalar(N),G.groundColor.copy(P.groundColor).multiplyScalar(N),n.hemi[f]=G,f++}}g>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ce.LTC_FLOAT_1,n.rectAreaLTC2=ce.LTC_FLOAT_2):(n.rectAreaLTC1=ce.LTC_HALF_1,n.rectAreaLTC2=ce.LTC_HALF_2)),n.ambient[0]=A,n.ambient[1]=h,n.ambient[2]=u;const I=n.hash;(I.directionalLength!==d||I.pointLength!==p||I.spotLength!==m||I.rectAreaLength!==g||I.hemiLength!==f||I.numDirectionalShadows!==_||I.numPointShadows!==x||I.numSpotShadows!==w||I.numSpotMaps!==D||I.numLightProbes!==b)&&(n.directional.length=d,n.spot.length=m,n.rectArea.length=g,n.point.length=p,n.hemi.length=f,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=w,n.spotShadowMap.length=w,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=w+D-B,n.spotLightMap.length=D,n.numSpotLightShadowsWithMaps=B,n.numLightProbes=b,I.directionalLength=d,I.pointLength=p,I.spotLength=m,I.rectAreaLength=g,I.hemiLength=f,I.numDirectionalShadows=_,I.numPointShadows=x,I.numSpotShadows=w,I.numSpotMaps=D,I.numLightProbes=b,n.version=g_++)}function c(l,A){let h=0,u=0,d=0,p=0,m=0;const g=A.matrixWorldInverse;for(let f=0,_=l.length;f<_;f++){const x=l[f];if(x.isDirectionalLight){const w=n.directional[h];w.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(g),h++}else if(x.isSpotLight){const w=n.spot[d];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(g),d++}else if(x.isRectAreaLight){const w=n.rectArea[p];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(g),o.identity(),s.copy(x.matrixWorld),s.premultiply(g),o.extractRotation(s),w.halfWidth.set(x.width*.5,0,0),w.halfHeight.set(0,x.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),p++}else if(x.isPointLight){const w=n.point[u];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(g),u++}else if(x.isHemisphereLight){const w=n.hemi[m];w.direction.setFromMatrixPosition(x.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:n}}function ah(r){const e=new w_(r),t=[],n=[];function i(A){l.camera=A,t.length=0,n.length=0}function s(A){t.push(A)}function o(A){n.push(A)}function a(){e.setup(t)}function c(A){e.setupView(t,A)}const l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:a,setupLightsView:c,pushLight:s,pushShadow:o}}function x_(r){let e=new WeakMap;function t(i,s=0){const o=e.get(i);let a;return o===void 0?(a=new ah(r),e.set(i,[a])):s>=o.length?(a=new ah(r),o.push(a)):a=o[s],a}function n(){e=new WeakMap}return{get:t,dispose:n}}const __=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,E_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function v_(r,e,t){let n=new Ar;const i=new q,s=new q,o=new je,a=new hl({depthPacking:Wh}),c=new ul,l={},A=t.maxTextureSize,h={[Un]:Nt,[Nt]:Un,[pn]:pn},u=new hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new q},radius:{value:4}},vertexShader:__,fragmentShader:E_}),d=u.clone();d.defines.HORIZONTAL_PASS=1;const p=new ke;p.setAttribute("position",new tt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const m=new wt(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Oc;let f=this.type;this.render=function(B,b,I){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||B.length===0)return;const M=r.getRenderTarget(),E=r.getActiveCubeFace(),P=r.getActiveMipmapLevel(),k=r.state;k.setBlending(Rn),k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);const N=f!==fn&&this.type===fn,H=f===fn&&this.type!==fn;for(let X=0,G=B.length;X<G;X++){const ie=B[X],z=ie.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",ie,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;i.copy(z.mapSize);const ae=z.getFrameExtents();if(i.multiply(ae),s.copy(z.mapSize),(i.x>A||i.y>A)&&(i.x>A&&(s.x=Math.floor(A/ae.x),i.x=s.x*ae.x,z.mapSize.x=s.x),i.y>A&&(s.y=Math.floor(A/ae.y),i.y=s.y*ae.y,z.mapSize.y=s.y)),z.map===null||N===!0||H===!0){const Me=this.type!==fn?{minFilter:Bt,magFilter:Bt}:{};z.map!==null&&z.map.dispose(),z.map=new _n(i.x,i.y,Me),z.map.texture.name=ie.name+".shadowMap",z.camera.updateProjectionMatrix()}r.setRenderTarget(z.map),r.clear();const ge=z.getViewportCount();for(let Me=0;Me<ge;Me++){const He=z.getViewport(Me);o.set(s.x*He.x,s.y*He.y,s.x*He.z,s.y*He.w),k.viewport(o),z.updateMatrices(ie,Me),n=z.getFrustum(),w(b,I,z.camera,ie,this.type)}z.isPointLightShadow!==!0&&this.type===fn&&_(z,I),z.needsUpdate=!1}f=this.type,g.needsUpdate=!1,r.setRenderTarget(M,E,P)};function _(B,b){const I=e.update(m);u.defines.VSM_SAMPLES!==B.blurSamples&&(u.defines.VSM_SAMPLES=B.blurSamples,d.defines.VSM_SAMPLES=B.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),B.mapPass===null&&(B.mapPass=new _n(i.x,i.y)),u.uniforms.shadow_pass.value=B.map.texture,u.uniforms.resolution.value=B.mapSize,u.uniforms.radius.value=B.radius,r.setRenderTarget(B.mapPass),r.clear(),r.renderBufferDirect(b,null,I,u,m,null),d.uniforms.shadow_pass.value=B.mapPass.texture,d.uniforms.resolution.value=B.mapSize,d.uniforms.radius.value=B.radius,r.setRenderTarget(B.map),r.clear(),r.renderBufferDirect(b,null,I,d,m,null)}function x(B,b,I,M){let E=null;const P=I.isPointLight===!0?B.customDistanceMaterial:B.customDepthMaterial;if(P!==void 0)E=P;else if(E=I.isPointLight===!0?c:a,r.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0){const k=E.uuid,N=b.uuid;let H=l[k];H===void 0&&(H={},l[k]=H);let X=H[N];X===void 0&&(X=E.clone(),H[N]=X,b.addEventListener("dispose",D)),E=X}if(E.visible=b.visible,E.wireframe=b.wireframe,M===fn?E.side=b.shadowSide!==null?b.shadowSide:b.side:E.side=b.shadowSide!==null?b.shadowSide:h[b.side],E.alphaMap=b.alphaMap,E.alphaTest=b.alphaTest,E.map=b.map,E.clipShadows=b.clipShadows,E.clippingPlanes=b.clippingPlanes,E.clipIntersection=b.clipIntersection,E.displacementMap=b.displacementMap,E.displacementScale=b.displacementScale,E.displacementBias=b.displacementBias,E.wireframeLinewidth=b.wireframeLinewidth,E.linewidth=b.linewidth,I.isPointLight===!0&&E.isMeshDistanceMaterial===!0){const k=r.properties.get(E);k.light=I}return E}function w(B,b,I,M,E){if(B.visible===!1)return;if(B.layers.test(b.layers)&&(B.isMesh||B.isLine||B.isPoints)&&(B.castShadow||B.receiveShadow&&E===fn)&&(!B.frustumCulled||n.intersectsObject(B))){B.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,B.matrixWorld);const N=e.update(B),H=B.material;if(Array.isArray(H)){const X=N.groups;for(let G=0,ie=X.length;G<ie;G++){const z=X[G],ae=H[z.materialIndex];if(ae&&ae.visible){const ge=x(B,ae,M,E);B.onBeforeShadow(r,B,b,I,N,ge,z),r.renderBufferDirect(I,null,N,ge,B,z),B.onAfterShadow(r,B,b,I,N,ge,z)}}}else if(H.visible){const X=x(B,H,M,E);B.onBeforeShadow(r,B,b,I,N,X,null),r.renderBufferDirect(I,null,N,X,B,null),B.onAfterShadow(r,B,b,I,N,X,null)}}const k=B.children;for(let N=0,H=k.length;N<H;N++)w(k[N],b,I,M,E)}function D(B){B.target.removeEventListener("dispose",D);for(const I in l){const M=l[I],E=B.target.uuid;E in M&&(M[E].dispose(),delete M[E])}}}const M_={[po]:go,[mo]:_o,[wo]:Eo,[Si]:xo,[go]:po,[_o]:mo,[Eo]:wo,[xo]:Si};function y_(r,e){function t(){let R=!1;const Ae=new je;let V=null;const K=new je(0,0,0,0);return{setMask:function(fe){V!==fe&&!R&&(r.colorMask(fe,fe,fe,fe),V=fe)},setLocked:function(fe){R=fe},setClear:function(fe,de,ze,ht,Ct){Ct===!0&&(fe*=ht,de*=ht,ze*=ht),Ae.set(fe,de,ze,ht),K.equals(Ae)===!1&&(r.clearColor(fe,de,ze,ht),K.copy(Ae))},reset:function(){R=!1,V=null,K.set(-1,0,0,0)}}}function n(){let R=!1,Ae=!1,V=null,K=null,fe=null;return{setReversed:function(de){if(Ae!==de){const ze=e.get("EXT_clip_control");Ae?ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.ZERO_TO_ONE_EXT):ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.NEGATIVE_ONE_TO_ONE_EXT);const ht=fe;fe=null,this.setClear(ht)}Ae=de},getReversed:function(){return Ae},setTest:function(de){de?oe(r.DEPTH_TEST):be(r.DEPTH_TEST)},setMask:function(de){V!==de&&!R&&(r.depthMask(de),V=de)},setFunc:function(de){if(Ae&&(de=M_[de]),K!==de){switch(de){case po:r.depthFunc(r.NEVER);break;case go:r.depthFunc(r.ALWAYS);break;case mo:r.depthFunc(r.LESS);break;case Si:r.depthFunc(r.LEQUAL);break;case wo:r.depthFunc(r.EQUAL);break;case xo:r.depthFunc(r.GEQUAL);break;case _o:r.depthFunc(r.GREATER);break;case Eo:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}K=de}},setLocked:function(de){R=de},setClear:function(de){fe!==de&&(Ae&&(de=1-de),r.clearDepth(de),fe=de)},reset:function(){R=!1,V=null,K=null,fe=null,Ae=!1}}}function i(){let R=!1,Ae=null,V=null,K=null,fe=null,de=null,ze=null,ht=null,Ct=null;return{setTest:function(ot){R||(ot?oe(r.STENCIL_TEST):be(r.STENCIL_TEST))},setMask:function(ot){Ae!==ot&&!R&&(r.stencilMask(ot),Ae=ot)},setFunc:function(ot,sn,Mn){(V!==ot||K!==sn||fe!==Mn)&&(r.stencilFunc(ot,sn,Mn),V=ot,K=sn,fe=Mn)},setOp:function(ot,sn,Mn){(de!==ot||ze!==sn||ht!==Mn)&&(r.stencilOp(ot,sn,Mn),de=ot,ze=sn,ht=Mn)},setLocked:function(ot){R=ot},setClear:function(ot){Ct!==ot&&(r.clearStencil(ot),Ct=ot)},reset:function(){R=!1,Ae=null,V=null,K=null,fe=null,de=null,ze=null,ht=null,Ct=null}}}const s=new t,o=new n,a=new i,c=new WeakMap,l=new WeakMap;let A={},h={},u=new WeakMap,d=[],p=null,m=!1,g=null,f=null,_=null,x=null,w=null,D=null,B=null,b=new pe(0,0,0),I=0,M=!1,E=null,P=null,k=null,N=null,H=null;const X=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,ie=0;const z=r.getParameter(r.VERSION);z.indexOf("WebGL")!==-1?(ie=parseFloat(/^WebGL (\d)/.exec(z)[1]),G=ie>=1):z.indexOf("OpenGL ES")!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),G=ie>=2);let ae=null,ge={};const Me=r.getParameter(r.SCISSOR_BOX),He=r.getParameter(r.VIEWPORT),it=new je().fromArray(Me),J=new je().fromArray(He);function re(R,Ae,V,K){const fe=new Uint8Array(4),de=r.createTexture();r.bindTexture(R,de),r.texParameteri(R,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(R,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let ze=0;ze<V;ze++)R===r.TEXTURE_3D||R===r.TEXTURE_2D_ARRAY?r.texImage3D(Ae,0,r.RGBA,1,1,K,0,r.RGBA,r.UNSIGNED_BYTE,fe):r.texImage2D(Ae+ze,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,fe);return de}const ye={};ye[r.TEXTURE_2D]=re(r.TEXTURE_2D,r.TEXTURE_2D,1),ye[r.TEXTURE_CUBE_MAP]=re(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),ye[r.TEXTURE_2D_ARRAY]=re(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),ye[r.TEXTURE_3D]=re(r.TEXTURE_3D,r.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),oe(r.DEPTH_TEST),o.setFunc(Si),ee(!1),we(vc),oe(r.CULL_FACE),T(Rn);function oe(R){A[R]!==!0&&(r.enable(R),A[R]=!0)}function be(R){A[R]!==!1&&(r.disable(R),A[R]=!1)}function Ke(R,Ae){return h[R]!==Ae?(r.bindFramebuffer(R,Ae),h[R]=Ae,R===r.DRAW_FRAMEBUFFER&&(h[r.FRAMEBUFFER]=Ae),R===r.FRAMEBUFFER&&(h[r.DRAW_FRAMEBUFFER]=Ae),!0):!1}function Te(R,Ae){let V=d,K=!1;if(R){V=u.get(Ae),V===void 0&&(V=[],u.set(Ae,V));const fe=R.textures;if(V.length!==fe.length||V[0]!==r.COLOR_ATTACHMENT0){for(let de=0,ze=fe.length;de<ze;de++)V[de]=r.COLOR_ATTACHMENT0+de;V.length=fe.length,K=!0}}else V[0]!==r.BACK&&(V[0]=r.BACK,K=!0);K&&r.drawBuffers(V)}function nt(R){return p!==R?(r.useProgram(R),p=R,!0):!1}const $={[Xn]:r.FUNC_ADD,[fh]:r.FUNC_SUBTRACT,[ph]:r.FUNC_REVERSE_SUBTRACT};$[gh]=r.MIN,$[mh]=r.MAX;const j={[wh]:r.ZERO,[xh]:r.ONE,[_h]:r.SRC_COLOR,[uo]:r.SRC_ALPHA,[Ch]:r.SRC_ALPHA_SATURATE,[yh]:r.DST_COLOR,[vh]:r.DST_ALPHA,[Eh]:r.ONE_MINUS_SRC_COLOR,[fo]:r.ONE_MINUS_SRC_ALPHA,[Bh]:r.ONE_MINUS_DST_COLOR,[Mh]:r.ONE_MINUS_DST_ALPHA,[Sh]:r.CONSTANT_COLOR,[Th]:r.ONE_MINUS_CONSTANT_COLOR,[bh]:r.CONSTANT_ALPHA,[Dh]:r.ONE_MINUS_CONSTANT_ALPHA};function T(R,Ae,V,K,fe,de,ze,ht,Ct,ot){if(R===Rn){m===!0&&(be(r.BLEND),m=!1);return}if(m===!1&&(oe(r.BLEND),m=!0),R!==dh){if(R!==g||ot!==M){if((f!==Xn||w!==Xn)&&(r.blendEquation(r.FUNC_ADD),f=Xn,w=Xn),ot)switch(R){case Mi:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Mc:r.blendFunc(r.ONE,r.ONE);break;case yc:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Bc:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}else switch(R){case Mi:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Mc:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case yc:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Bc:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}_=null,x=null,D=null,B=null,b.set(0,0,0),I=0,g=R,M=ot}return}fe=fe||Ae,de=de||V,ze=ze||K,(Ae!==f||fe!==w)&&(r.blendEquationSeparate($[Ae],$[fe]),f=Ae,w=fe),(V!==_||K!==x||de!==D||ze!==B)&&(r.blendFuncSeparate(j[V],j[K],j[de],j[ze]),_=V,x=K,D=de,B=ze),(ht.equals(b)===!1||Ct!==I)&&(r.blendColor(ht.r,ht.g,ht.b,Ct),b.copy(ht),I=Ct),g=R,M=!1}function Se(R,Ae){R.side===pn?be(r.CULL_FACE):oe(r.CULL_FACE);let V=R.side===Nt;Ae&&(V=!V),ee(V),R.blending===Mi&&R.transparent===!1?T(Rn):T(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),o.setFunc(R.depthFunc),o.setTest(R.depthTest),o.setMask(R.depthWrite),s.setMask(R.colorWrite);const K=R.stencilWrite;a.setTest(K),K&&(a.setMask(R.stencilWriteMask),a.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),a.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),Re(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?oe(r.SAMPLE_ALPHA_TO_COVERAGE):be(r.SAMPLE_ALPHA_TO_COVERAGE)}function ee(R){E!==R&&(R?r.frontFace(r.CW):r.frontFace(r.CCW),E=R)}function we(R){R!==Ah?(oe(r.CULL_FACE),R!==P&&(R===vc?r.cullFace(r.BACK):R===hh?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):be(r.CULL_FACE),P=R}function se(R){R!==k&&(G&&r.lineWidth(R),k=R)}function Re(R,Ae,V){R?(oe(r.POLYGON_OFFSET_FILL),(N!==Ae||H!==V)&&(r.polygonOffset(Ae,V),N=Ae,H=V)):be(r.POLYGON_OFFSET_FILL)}function ue(R){R?oe(r.SCISSOR_TEST):be(r.SCISSOR_TEST)}function C(R){R===void 0&&(R=r.TEXTURE0+X-1),ae!==R&&(r.activeTexture(R),ae=R)}function v(R,Ae,V){V===void 0&&(ae===null?V=r.TEXTURE0+X-1:V=ae);let K=ge[V];K===void 0&&(K={type:void 0,texture:void 0},ge[V]=K),(K.type!==R||K.texture!==Ae)&&(ae!==V&&(r.activeTexture(V),ae=V),r.bindTexture(R,Ae||ye[R]),K.type=R,K.texture=Ae)}function U(){const R=ge[ae];R!==void 0&&R.type!==void 0&&(r.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function W(){try{r.compressedTexImage2D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Z(){try{r.compressedTexImage3D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Y(){try{r.texSubImage2D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Ce(){try{r.texSubImage3D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function le(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function me(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Ye(){try{r.texStorage2D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function ne(){try{r.texStorage3D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function _e(){try{r.texImage2D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Pe(){try{r.texImage3D.apply(r,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Le(R){it.equals(R)===!1&&(r.scissor(R.x,R.y,R.z,R.w),it.copy(R))}function Ee(R){J.equals(R)===!1&&(r.viewport(R.x,R.y,R.z,R.w),J.copy(R))}function Je(R,Ae){let V=l.get(Ae);V===void 0&&(V=new WeakMap,l.set(Ae,V));let K=V.get(R);K===void 0&&(K=r.getUniformBlockIndex(Ae,R.name),V.set(R,K))}function We(R,Ae){const K=l.get(Ae).get(R);c.get(Ae)!==K&&(r.uniformBlockBinding(Ae,K,R.__bindingPointIndex),c.set(Ae,K))}function ct(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),o.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),A={},ae=null,ge={},h={},u=new WeakMap,d=[],p=null,m=!1,g=null,f=null,_=null,x=null,w=null,D=null,B=null,b=new pe(0,0,0),I=0,M=!1,E=null,P=null,k=null,N=null,H=null,it.set(0,0,r.canvas.width,r.canvas.height),J.set(0,0,r.canvas.width,r.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:oe,disable:be,bindFramebuffer:Ke,drawBuffers:Te,useProgram:nt,setBlending:T,setMaterial:Se,setFlipSided:ee,setCullFace:we,setLineWidth:se,setPolygonOffset:Re,setScissorTest:ue,activeTexture:C,bindTexture:v,unbindTexture:U,compressedTexImage2D:W,compressedTexImage3D:Z,texImage2D:_e,texImage3D:Pe,updateUBOMapping:Je,uniformBlockBinding:We,texStorage2D:Ye,texStorage3D:ne,texSubImage2D:Y,texSubImage3D:Ce,compressedTexSubImage2D:le,compressedTexSubImage3D:me,scissor:Le,viewport:Ee,reset:ct}}function B_(r,e,t,n,i,s,o){const a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new q,A=new WeakMap;let h;const u=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(C,v){return d?new OffscreenCanvas(C,v):Zs("canvas")}function m(C,v,U){let W=1;const Z=ue(C);if((Z.width>U||Z.height>U)&&(W=U/Math.max(Z.width,Z.height)),W<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const Y=Math.floor(W*Z.width),Ce=Math.floor(W*Z.height);h===void 0&&(h=p(Y,Ce));const le=v?p(Y,Ce):h;return le.width=Y,le.height=Ce,le.getContext("2d").drawImage(C,0,0,Y,Ce),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+Y+"x"+Ce+")."),le}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),C;return C}function g(C){return C.generateMipmaps}function f(C){r.generateMipmap(C)}function _(C){return C.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?r.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function x(C,v,U,W,Z=!1){if(C!==null){if(r[C]!==void 0)return r[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let Y=v;if(v===r.RED&&(U===r.FLOAT&&(Y=r.R32F),U===r.HALF_FLOAT&&(Y=r.R16F),U===r.UNSIGNED_BYTE&&(Y=r.R8)),v===r.RED_INTEGER&&(U===r.UNSIGNED_BYTE&&(Y=r.R8UI),U===r.UNSIGNED_SHORT&&(Y=r.R16UI),U===r.UNSIGNED_INT&&(Y=r.R32UI),U===r.BYTE&&(Y=r.R8I),U===r.SHORT&&(Y=r.R16I),U===r.INT&&(Y=r.R32I)),v===r.RG&&(U===r.FLOAT&&(Y=r.RG32F),U===r.HALF_FLOAT&&(Y=r.RG16F),U===r.UNSIGNED_BYTE&&(Y=r.RG8)),v===r.RG_INTEGER&&(U===r.UNSIGNED_BYTE&&(Y=r.RG8UI),U===r.UNSIGNED_SHORT&&(Y=r.RG16UI),U===r.UNSIGNED_INT&&(Y=r.RG32UI),U===r.BYTE&&(Y=r.RG8I),U===r.SHORT&&(Y=r.RG16I),U===r.INT&&(Y=r.RG32I)),v===r.RGB_INTEGER&&(U===r.UNSIGNED_BYTE&&(Y=r.RGB8UI),U===r.UNSIGNED_SHORT&&(Y=r.RGB16UI),U===r.UNSIGNED_INT&&(Y=r.RGB32UI),U===r.BYTE&&(Y=r.RGB8I),U===r.SHORT&&(Y=r.RGB16I),U===r.INT&&(Y=r.RGB32I)),v===r.RGBA_INTEGER&&(U===r.UNSIGNED_BYTE&&(Y=r.RGBA8UI),U===r.UNSIGNED_SHORT&&(Y=r.RGBA16UI),U===r.UNSIGNED_INT&&(Y=r.RGBA32UI),U===r.BYTE&&(Y=r.RGBA8I),U===r.SHORT&&(Y=r.RGBA16I),U===r.INT&&(Y=r.RGBA32I)),v===r.RGB&&U===r.UNSIGNED_INT_5_9_9_9_REV&&(Y=r.RGB9_E5),v===r.RGBA){const Ce=Z?Xs:Xe.getTransfer(W);U===r.FLOAT&&(Y=r.RGBA32F),U===r.HALF_FLOAT&&(Y=r.RGBA16F),U===r.UNSIGNED_BYTE&&(Y=Ce===at?r.SRGB8_ALPHA8:r.RGBA8),U===r.UNSIGNED_SHORT_4_4_4_4&&(Y=r.RGBA4),U===r.UNSIGNED_SHORT_5_5_5_1&&(Y=r.RGB5_A1)}return(Y===r.R16F||Y===r.R32F||Y===r.RG16F||Y===r.RG32F||Y===r.RGBA16F||Y===r.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function w(C,v){let U;return C?v===null||v===On||v===Ti?U=r.DEPTH24_STENCIL8:v===Wt?U=r.DEPTH32F_STENCIL8:v===cs&&(U=r.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===On||v===Ti?U=r.DEPTH_COMPONENT24:v===Wt?U=r.DEPTH_COMPONENT32F:v===cs&&(U=r.DEPTH_COMPONENT16),U}function D(C,v){return g(C)===!0||C.isFramebufferTexture&&C.minFilter!==Bt&&C.minFilter!==xt?Math.log2(Math.max(v.width,v.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?v.mipmaps.length:1}function B(C){const v=C.target;v.removeEventListener("dispose",B),I(v),v.isVideoTexture&&A.delete(v)}function b(C){const v=C.target;v.removeEventListener("dispose",b),E(v)}function I(C){const v=n.get(C);if(v.__webglInit===void 0)return;const U=C.source,W=u.get(U);if(W){const Z=W[v.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&M(C),Object.keys(W).length===0&&u.delete(U)}n.remove(C)}function M(C){const v=n.get(C);r.deleteTexture(v.__webglTexture);const U=C.source,W=u.get(U);delete W[v.__cacheKey],o.memory.textures--}function E(C){const v=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let W=0;W<6;W++){if(Array.isArray(v.__webglFramebuffer[W]))for(let Z=0;Z<v.__webglFramebuffer[W].length;Z++)r.deleteFramebuffer(v.__webglFramebuffer[W][Z]);else r.deleteFramebuffer(v.__webglFramebuffer[W]);v.__webglDepthbuffer&&r.deleteRenderbuffer(v.__webglDepthbuffer[W])}else{if(Array.isArray(v.__webglFramebuffer))for(let W=0;W<v.__webglFramebuffer.length;W++)r.deleteFramebuffer(v.__webglFramebuffer[W]);else r.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&r.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&r.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let W=0;W<v.__webglColorRenderbuffer.length;W++)v.__webglColorRenderbuffer[W]&&r.deleteRenderbuffer(v.__webglColorRenderbuffer[W]);v.__webglDepthRenderbuffer&&r.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const U=C.textures;for(let W=0,Z=U.length;W<Z;W++){const Y=n.get(U[W]);Y.__webglTexture&&(r.deleteTexture(Y.__webglTexture),o.memory.textures--),n.remove(U[W])}n.remove(C)}let P=0;function k(){P=0}function N(){const C=P;return C>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+i.maxTextures),P+=1,C}function H(C){const v=[];return v.push(C.wrapS),v.push(C.wrapT),v.push(C.wrapR||0),v.push(C.magFilter),v.push(C.minFilter),v.push(C.anisotropy),v.push(C.internalFormat),v.push(C.format),v.push(C.type),v.push(C.generateMipmaps),v.push(C.premultiplyAlpha),v.push(C.flipY),v.push(C.unpackAlignment),v.push(C.colorSpace),v.join()}function X(C,v){const U=n.get(C);if(C.isVideoTexture&&se(C),C.isRenderTargetTexture===!1&&C.version>0&&U.__version!==C.version){const W=C.image;if(W===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(W.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{J(U,C,v);return}}t.bindTexture(r.TEXTURE_2D,U.__webglTexture,r.TEXTURE0+v)}function G(C,v){const U=n.get(C);if(C.version>0&&U.__version!==C.version){J(U,C,v);return}t.bindTexture(r.TEXTURE_2D_ARRAY,U.__webglTexture,r.TEXTURE0+v)}function ie(C,v){const U=n.get(C);if(C.version>0&&U.__version!==C.version){J(U,C,v);return}t.bindTexture(r.TEXTURE_3D,U.__webglTexture,r.TEXTURE0+v)}function z(C,v){const U=n.get(C);if(C.version>0&&U.__version!==C.version){re(U,C,v);return}t.bindTexture(r.TEXTURE_CUBE_MAP,U.__webglTexture,r.TEXTURE0+v)}const ae={[Vs]:r.REPEAT,[nn]:r.CLAMP_TO_EDGE,[Ws]:r.MIRRORED_REPEAT},ge={[Bt]:r.NEAREST,[Qc]:r.NEAREST_MIPMAP_NEAREST,[ns]:r.NEAREST_MIPMAP_LINEAR,[xt]:r.LINEAR,[Rs]:r.LINEAR_MIPMAP_NEAREST,[gn]:r.LINEAR_MIPMAP_LINEAR},Me={[Jh]:r.NEVER,[$h]:r.ALWAYS,[Xh]:r.LESS,[qc]:r.LEQUAL,[Kh]:r.EQUAL,[jh]:r.GEQUAL,[qh]:r.GREATER,[Zh]:r.NOTEQUAL};function He(C,v){if(v.type===Wt&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===xt||v.magFilter===Rs||v.magFilter===ns||v.magFilter===gn||v.minFilter===xt||v.minFilter===Rs||v.minFilter===ns||v.minFilter===gn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(C,r.TEXTURE_WRAP_S,ae[v.wrapS]),r.texParameteri(C,r.TEXTURE_WRAP_T,ae[v.wrapT]),(C===r.TEXTURE_3D||C===r.TEXTURE_2D_ARRAY)&&r.texParameteri(C,r.TEXTURE_WRAP_R,ae[v.wrapR]),r.texParameteri(C,r.TEXTURE_MAG_FILTER,ge[v.magFilter]),r.texParameteri(C,r.TEXTURE_MIN_FILTER,ge[v.minFilter]),v.compareFunction&&(r.texParameteri(C,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(C,r.TEXTURE_COMPARE_FUNC,Me[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Bt||v.minFilter!==ns&&v.minFilter!==gn||v.type===Wt&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const U=e.get("EXT_texture_filter_anisotropic");r.texParameterf(C,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,i.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function it(C,v){let U=!1;C.__webglInit===void 0&&(C.__webglInit=!0,v.addEventListener("dispose",B));const W=v.source;let Z=u.get(W);Z===void 0&&(Z={},u.set(W,Z));const Y=H(v);if(Y!==C.__cacheKey){Z[Y]===void 0&&(Z[Y]={texture:r.createTexture(),usedTimes:0},o.memory.textures++,U=!0),Z[Y].usedTimes++;const Ce=Z[C.__cacheKey];Ce!==void 0&&(Z[C.__cacheKey].usedTimes--,Ce.usedTimes===0&&M(v)),C.__cacheKey=Y,C.__webglTexture=Z[Y].texture}return U}function J(C,v,U){let W=r.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(W=r.TEXTURE_2D_ARRAY),v.isData3DTexture&&(W=r.TEXTURE_3D);const Z=it(C,v),Y=v.source;t.bindTexture(W,C.__webglTexture,r.TEXTURE0+U);const Ce=n.get(Y);if(Y.version!==Ce.__version||Z===!0){t.activeTexture(r.TEXTURE0+U);const le=Xe.getPrimaries(Xe.workingColorSpace),me=v.colorSpace===Dn?null:Xe.getPrimaries(v.colorSpace),Ye=v.colorSpace===Dn||le===me?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,v.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,v.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ye);let ne=m(v.image,!1,i.maxTextureSize);ne=Re(v,ne);const _e=s.convert(v.format,v.colorSpace),Pe=s.convert(v.type);let Le=x(v.internalFormat,_e,Pe,v.colorSpace,v.isVideoTexture);He(W,v);let Ee;const Je=v.mipmaps,We=v.isVideoTexture!==!0,ct=Ce.__version===void 0||Z===!0,R=Y.dataReady,Ae=D(v,ne);if(v.isDepthTexture)Le=w(v.format===bi,v.type),ct&&(We?t.texStorage2D(r.TEXTURE_2D,1,Le,ne.width,ne.height):t.texImage2D(r.TEXTURE_2D,0,Le,ne.width,ne.height,0,_e,Pe,null));else if(v.isDataTexture)if(Je.length>0){We&&ct&&t.texStorage2D(r.TEXTURE_2D,Ae,Le,Je[0].width,Je[0].height);for(let V=0,K=Je.length;V<K;V++)Ee=Je[V],We?R&&t.texSubImage2D(r.TEXTURE_2D,V,0,0,Ee.width,Ee.height,_e,Pe,Ee.data):t.texImage2D(r.TEXTURE_2D,V,Le,Ee.width,Ee.height,0,_e,Pe,Ee.data);v.generateMipmaps=!1}else We?(ct&&t.texStorage2D(r.TEXTURE_2D,Ae,Le,ne.width,ne.height),R&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,ne.width,ne.height,_e,Pe,ne.data)):t.texImage2D(r.TEXTURE_2D,0,Le,ne.width,ne.height,0,_e,Pe,ne.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){We&&ct&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Ae,Le,Je[0].width,Je[0].height,ne.depth);for(let V=0,K=Je.length;V<K;V++)if(Ee=Je[V],v.format!==Ut)if(_e!==null)if(We){if(R)if(v.layerUpdates.size>0){const fe=Lc(Ee.width,Ee.height,v.format,v.type);for(const de of v.layerUpdates){const ze=Ee.data.subarray(de*fe/Ee.data.BYTES_PER_ELEMENT,(de+1)*fe/Ee.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,V,0,0,de,Ee.width,Ee.height,1,_e,ze)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,V,0,0,0,Ee.width,Ee.height,ne.depth,_e,Ee.data)}else t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,V,Le,Ee.width,Ee.height,ne.depth,0,Ee.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else We?R&&t.texSubImage3D(r.TEXTURE_2D_ARRAY,V,0,0,0,Ee.width,Ee.height,ne.depth,_e,Pe,Ee.data):t.texImage3D(r.TEXTURE_2D_ARRAY,V,Le,Ee.width,Ee.height,ne.depth,0,_e,Pe,Ee.data)}else{We&&ct&&t.texStorage2D(r.TEXTURE_2D,Ae,Le,Je[0].width,Je[0].height);for(let V=0,K=Je.length;V<K;V++)Ee=Je[V],v.format!==Ut?_e!==null?We?R&&t.compressedTexSubImage2D(r.TEXTURE_2D,V,0,0,Ee.width,Ee.height,_e,Ee.data):t.compressedTexImage2D(r.TEXTURE_2D,V,Le,Ee.width,Ee.height,0,Ee.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):We?R&&t.texSubImage2D(r.TEXTURE_2D,V,0,0,Ee.width,Ee.height,_e,Pe,Ee.data):t.texImage2D(r.TEXTURE_2D,V,Le,Ee.width,Ee.height,0,_e,Pe,Ee.data)}else if(v.isDataArrayTexture)if(We){if(ct&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Ae,Le,ne.width,ne.height,ne.depth),R)if(v.layerUpdates.size>0){const V=Lc(ne.width,ne.height,v.format,v.type);for(const K of v.layerUpdates){const fe=ne.data.subarray(K*V/ne.data.BYTES_PER_ELEMENT,(K+1)*V/ne.data.BYTES_PER_ELEMENT);t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,K,ne.width,ne.height,1,_e,Pe,fe)}v.clearLayerUpdates()}else t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,_e,Pe,ne.data)}else t.texImage3D(r.TEXTURE_2D_ARRAY,0,Le,ne.width,ne.height,ne.depth,0,_e,Pe,ne.data);else if(v.isData3DTexture)We?(ct&&t.texStorage3D(r.TEXTURE_3D,Ae,Le,ne.width,ne.height,ne.depth),R&&t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,_e,Pe,ne.data)):t.texImage3D(r.TEXTURE_3D,0,Le,ne.width,ne.height,ne.depth,0,_e,Pe,ne.data);else if(v.isFramebufferTexture){if(ct)if(We)t.texStorage2D(r.TEXTURE_2D,Ae,Le,ne.width,ne.height);else{let V=ne.width,K=ne.height;for(let fe=0;fe<Ae;fe++)t.texImage2D(r.TEXTURE_2D,fe,Le,V,K,0,_e,Pe,null),V>>=1,K>>=1}}else if(Je.length>0){if(We&&ct){const V=ue(Je[0]);t.texStorage2D(r.TEXTURE_2D,Ae,Le,V.width,V.height)}for(let V=0,K=Je.length;V<K;V++)Ee=Je[V],We?R&&t.texSubImage2D(r.TEXTURE_2D,V,0,0,_e,Pe,Ee):t.texImage2D(r.TEXTURE_2D,V,Le,_e,Pe,Ee);v.generateMipmaps=!1}else if(We){if(ct){const V=ue(ne);t.texStorage2D(r.TEXTURE_2D,Ae,Le,V.width,V.height)}R&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,_e,Pe,ne)}else t.texImage2D(r.TEXTURE_2D,0,Le,_e,Pe,ne);g(v)&&f(W),Ce.__version=Y.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function re(C,v,U){if(v.image.length!==6)return;const W=it(C,v),Z=v.source;t.bindTexture(r.TEXTURE_CUBE_MAP,C.__webglTexture,r.TEXTURE0+U);const Y=n.get(Z);if(Z.version!==Y.__version||W===!0){t.activeTexture(r.TEXTURE0+U);const Ce=Xe.getPrimaries(Xe.workingColorSpace),le=v.colorSpace===Dn?null:Xe.getPrimaries(v.colorSpace),me=v.colorSpace===Dn||Ce===le?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,v.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,v.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);const Ye=v.isCompressedTexture||v.image[0].isCompressedTexture,ne=v.image[0]&&v.image[0].isDataTexture,_e=[];for(let K=0;K<6;K++)!Ye&&!ne?_e[K]=m(v.image[K],!0,i.maxCubemapSize):_e[K]=ne?v.image[K].image:v.image[K],_e[K]=Re(v,_e[K]);const Pe=_e[0],Le=s.convert(v.format,v.colorSpace),Ee=s.convert(v.type),Je=x(v.internalFormat,Le,Ee,v.colorSpace),We=v.isVideoTexture!==!0,ct=Y.__version===void 0||W===!0,R=Z.dataReady;let Ae=D(v,Pe);He(r.TEXTURE_CUBE_MAP,v);let V;if(Ye){We&&ct&&t.texStorage2D(r.TEXTURE_CUBE_MAP,Ae,Je,Pe.width,Pe.height);for(let K=0;K<6;K++){V=_e[K].mipmaps;for(let fe=0;fe<V.length;fe++){const de=V[fe];v.format!==Ut?Le!==null?We?R&&t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,fe,0,0,de.width,de.height,Le,de.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,fe,Je,de.width,de.height,0,de.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):We?R&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,fe,0,0,de.width,de.height,Le,Ee,de.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,fe,Je,de.width,de.height,0,Le,Ee,de.data)}}}else{if(V=v.mipmaps,We&&ct){V.length>0&&Ae++;const K=ue(_e[0]);t.texStorage2D(r.TEXTURE_CUBE_MAP,Ae,Je,K.width,K.height)}for(let K=0;K<6;K++)if(ne){We?R&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,_e[K].width,_e[K].height,Le,Ee,_e[K].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Je,_e[K].width,_e[K].height,0,Le,Ee,_e[K].data);for(let fe=0;fe<V.length;fe++){const ze=V[fe].image[K].image;We?R&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,fe+1,0,0,ze.width,ze.height,Le,Ee,ze.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,fe+1,Je,ze.width,ze.height,0,Le,Ee,ze.data)}}else{We?R&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,Le,Ee,_e[K]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Je,Le,Ee,_e[K]);for(let fe=0;fe<V.length;fe++){const de=V[fe];We?R&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,fe+1,0,0,Le,Ee,de.image[K]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+K,fe+1,Je,Le,Ee,de.image[K])}}}g(v)&&f(r.TEXTURE_CUBE_MAP),Y.__version=Z.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function ye(C,v,U,W,Z,Y){const Ce=s.convert(U.format,U.colorSpace),le=s.convert(U.type),me=x(U.internalFormat,Ce,le,U.colorSpace),Ye=n.get(v),ne=n.get(U);if(ne.__renderTarget=v,!Ye.__hasExternalTextures){const _e=Math.max(1,v.width>>Y),Pe=Math.max(1,v.height>>Y);Z===r.TEXTURE_3D||Z===r.TEXTURE_2D_ARRAY?t.texImage3D(Z,Y,me,_e,Pe,v.depth,0,Ce,le,null):t.texImage2D(Z,Y,me,_e,Pe,0,Ce,le,null)}t.bindFramebuffer(r.FRAMEBUFFER,C),we(v)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,W,Z,ne.__webglTexture,0,ee(v)):(Z===r.TEXTURE_2D||Z>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,W,Z,ne.__webglTexture,Y),t.bindFramebuffer(r.FRAMEBUFFER,null)}function oe(C,v,U){if(r.bindRenderbuffer(r.RENDERBUFFER,C),v.depthBuffer){const W=v.depthTexture,Z=W&&W.isDepthTexture?W.type:null,Y=w(v.stencilBuffer,Z),Ce=v.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,le=ee(v);we(v)?a.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,le,Y,v.width,v.height):U?r.renderbufferStorageMultisample(r.RENDERBUFFER,le,Y,v.width,v.height):r.renderbufferStorage(r.RENDERBUFFER,Y,v.width,v.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,Ce,r.RENDERBUFFER,C)}else{const W=v.textures;for(let Z=0;Z<W.length;Z++){const Y=W[Z],Ce=s.convert(Y.format,Y.colorSpace),le=s.convert(Y.type),me=x(Y.internalFormat,Ce,le,Y.colorSpace),Ye=ee(v);U&&we(v)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,Ye,me,v.width,v.height):we(v)?a.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Ye,me,v.width,v.height):r.renderbufferStorage(r.RENDERBUFFER,me,v.width,v.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function be(C,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,C),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const W=n.get(v.depthTexture);W.__renderTarget=v,(!W.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),X(v.depthTexture,0);const Z=W.__webglTexture,Y=ee(v);if(v.depthTexture.format===yi)we(v)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0,Y):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0);else if(v.depthTexture.format===bi)we(v)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0,Y):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function Ke(C){const v=n.get(C),U=C.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==C.depthTexture){const W=C.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),W){const Z=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,W.removeEventListener("dispose",Z)};W.addEventListener("dispose",Z),v.__depthDisposeCallback=Z}v.__boundDepthTexture=W}if(C.depthTexture&&!v.__autoAllocateDepthBuffer){if(U)throw new Error("target.depthTexture not supported in Cube render targets");be(v.__webglFramebuffer,C)}else if(U){v.__webglDepthbuffer=[];for(let W=0;W<6;W++)if(t.bindFramebuffer(r.FRAMEBUFFER,v.__webglFramebuffer[W]),v.__webglDepthbuffer[W]===void 0)v.__webglDepthbuffer[W]=r.createRenderbuffer(),oe(v.__webglDepthbuffer[W],C,!1);else{const Z=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,Y=v.__webglDepthbuffer[W];r.bindRenderbuffer(r.RENDERBUFFER,Y),r.framebufferRenderbuffer(r.FRAMEBUFFER,Z,r.RENDERBUFFER,Y)}}else if(t.bindFramebuffer(r.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=r.createRenderbuffer(),oe(v.__webglDepthbuffer,C,!1);else{const W=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,Z=v.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,Z),r.framebufferRenderbuffer(r.FRAMEBUFFER,W,r.RENDERBUFFER,Z)}t.bindFramebuffer(r.FRAMEBUFFER,null)}function Te(C,v,U){const W=n.get(C);v!==void 0&&ye(W.__webglFramebuffer,C,C.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),U!==void 0&&Ke(C)}function nt(C){const v=C.texture,U=n.get(C),W=n.get(v);C.addEventListener("dispose",b);const Z=C.textures,Y=C.isWebGLCubeRenderTarget===!0,Ce=Z.length>1;if(Ce||(W.__webglTexture===void 0&&(W.__webglTexture=r.createTexture()),W.__version=v.version,o.memory.textures++),Y){U.__webglFramebuffer=[];for(let le=0;le<6;le++)if(v.mipmaps&&v.mipmaps.length>0){U.__webglFramebuffer[le]=[];for(let me=0;me<v.mipmaps.length;me++)U.__webglFramebuffer[le][me]=r.createFramebuffer()}else U.__webglFramebuffer[le]=r.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){U.__webglFramebuffer=[];for(let le=0;le<v.mipmaps.length;le++)U.__webglFramebuffer[le]=r.createFramebuffer()}else U.__webglFramebuffer=r.createFramebuffer();if(Ce)for(let le=0,me=Z.length;le<me;le++){const Ye=n.get(Z[le]);Ye.__webglTexture===void 0&&(Ye.__webglTexture=r.createTexture(),o.memory.textures++)}if(C.samples>0&&we(C)===!1){U.__webglMultisampledFramebuffer=r.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let le=0;le<Z.length;le++){const me=Z[le];U.__webglColorRenderbuffer[le]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,U.__webglColorRenderbuffer[le]);const Ye=s.convert(me.format,me.colorSpace),ne=s.convert(me.type),_e=x(me.internalFormat,Ye,ne,me.colorSpace,C.isXRRenderTarget===!0),Pe=ee(C);r.renderbufferStorageMultisample(r.RENDERBUFFER,Pe,_e,C.width,C.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+le,r.RENDERBUFFER,U.__webglColorRenderbuffer[le])}r.bindRenderbuffer(r.RENDERBUFFER,null),C.depthBuffer&&(U.__webglDepthRenderbuffer=r.createRenderbuffer(),oe(U.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(Y){t.bindTexture(r.TEXTURE_CUBE_MAP,W.__webglTexture),He(r.TEXTURE_CUBE_MAP,v);for(let le=0;le<6;le++)if(v.mipmaps&&v.mipmaps.length>0)for(let me=0;me<v.mipmaps.length;me++)ye(U.__webglFramebuffer[le][me],C,v,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+le,me);else ye(U.__webglFramebuffer[le],C,v,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+le,0);g(v)&&f(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ce){for(let le=0,me=Z.length;le<me;le++){const Ye=Z[le],ne=n.get(Ye);t.bindTexture(r.TEXTURE_2D,ne.__webglTexture),He(r.TEXTURE_2D,Ye),ye(U.__webglFramebuffer,C,Ye,r.COLOR_ATTACHMENT0+le,r.TEXTURE_2D,0),g(Ye)&&f(r.TEXTURE_2D)}t.unbindTexture()}else{let le=r.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(le=C.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(le,W.__webglTexture),He(le,v),v.mipmaps&&v.mipmaps.length>0)for(let me=0;me<v.mipmaps.length;me++)ye(U.__webglFramebuffer[me],C,v,r.COLOR_ATTACHMENT0,le,me);else ye(U.__webglFramebuffer,C,v,r.COLOR_ATTACHMENT0,le,0);g(v)&&f(le),t.unbindTexture()}C.depthBuffer&&Ke(C)}function $(C){const v=C.textures;for(let U=0,W=v.length;U<W;U++){const Z=v[U];if(g(Z)){const Y=_(C),Ce=n.get(Z).__webglTexture;t.bindTexture(Y,Ce),f(Y),t.unbindTexture()}}}const j=[],T=[];function Se(C){if(C.samples>0){if(we(C)===!1){const v=C.textures,U=C.width,W=C.height;let Z=r.COLOR_BUFFER_BIT;const Y=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,Ce=n.get(C),le=v.length>1;if(le)for(let me=0;me<v.length;me++)t.bindFramebuffer(r.FRAMEBUFFER,Ce.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+me,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,Ce.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+me,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,Ce.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,Ce.__webglFramebuffer);for(let me=0;me<v.length;me++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(Z|=r.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(Z|=r.STENCIL_BUFFER_BIT)),le){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,Ce.__webglColorRenderbuffer[me]);const Ye=n.get(v[me]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Ye,0)}r.blitFramebuffer(0,0,U,W,0,0,U,W,Z,r.NEAREST),c===!0&&(j.length=0,T.length=0,j.push(r.COLOR_ATTACHMENT0+me),C.depthBuffer&&C.resolveDepthBuffer===!1&&(j.push(Y),T.push(Y),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,T)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,j))}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),le)for(let me=0;me<v.length;me++){t.bindFramebuffer(r.FRAMEBUFFER,Ce.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+me,r.RENDERBUFFER,Ce.__webglColorRenderbuffer[me]);const Ye=n.get(v[me]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,Ce.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+me,r.TEXTURE_2D,Ye,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,Ce.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&c){const v=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[v])}}}function ee(C){return Math.min(i.maxSamples,C.samples)}function we(C){const v=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function se(C){const v=o.render.frame;A.get(C)!==v&&(A.set(C,v),C.update())}function Re(C,v){const U=C.colorSpace,W=C.format,Z=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||U!==Di&&U!==Dn&&(Xe.getTransfer(U)===at?(W!==Ut||Z!==xn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",U)),v}function ue(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=N,this.resetTextureUnits=k,this.setTexture2D=X,this.setTexture2DArray=G,this.setTexture3D=ie,this.setTextureCube=z,this.rebindTextures=Te,this.setupRenderTarget=nt,this.updateRenderTargetMipmap=$,this.updateMultisampleRenderTarget=Se,this.setupDepthRenderbuffer=Ke,this.setupFrameBufferTexture=ye,this.useMultisampledRTT=we}function Ad(r,e){function t(n,i=Dn){let s;const o=Xe.getTransfer(i);if(n===xn)return r.UNSIGNED_BYTE;if(n===ta)return r.UNSIGNED_SHORT_4_4_4_4;if(n===na)return r.UNSIGNED_SHORT_5_5_5_1;if(n===Gc)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===kc)return r.BYTE;if(n===Hc)return r.SHORT;if(n===cs)return r.UNSIGNED_SHORT;if(n===ea)return r.INT;if(n===On)return r.UNSIGNED_INT;if(n===Wt)return r.FLOAT;if(n===ds)return r.HALF_FLOAT;if(n===zc)return r.ALPHA;if(n===Vc)return r.RGB;if(n===Ut)return r.RGBA;if(n===Wc)return r.LUMINANCE;if(n===Yc)return r.LUMINANCE_ALPHA;if(n===yi)return r.DEPTH_COMPONENT;if(n===bi)return r.DEPTH_STENCIL;if(n===ia)return r.RED;if(n===ar)return r.RED_INTEGER;if(n===Jc)return r.RG;if(n===sa)return r.RG_INTEGER;if(n===ra)return r.RGBA_INTEGER;if(n===Fs||n===Ls||n===Us||n===Ns)if(o===at)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===Fs)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ls)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Us)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ns)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===Fs)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ls)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Us)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ns)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===vo||n===Mo||n===yo||n===Bo)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===vo)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Mo)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===yo)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Bo)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Co||n===So||n===To)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===Co||n===So)return o===at?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===To)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===bo||n===Do||n===Io||n===Po||n===Ro||n===Fo||n===Lo||n===Uo||n===No||n===Oo||n===Qo||n===ko||n===Ho||n===Go)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===bo)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Do)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Io)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Po)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ro)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Fo)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Lo)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Uo)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===No)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Oo)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Qo)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ko)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ho)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Go)return o===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Os||n===zo||n===Vo)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===Os)return o===at?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===zo)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Vo)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Xc||n===Wo||n===Yo||n===Jo)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===Os)return s.COMPRESSED_RED_RGTC1_EXT;if(n===Wo)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Yo)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Jo)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ti?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:t}}const C_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,S_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class T_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const i=new ft,s=e.properties.get(i);s.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new hn({vertexShader:C_,fragmentShader:S_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new wt(new gs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class b_ extends En{constructor(e,t){super();const n=this;let i=null,s=1,o=null,a="local-floor",c=1,l=null,A=null,h=null,u=null,d=null,p=null;const m=new T_,g=t.getContextAttributes();let f=null,_=null;const x=[],w=[],D=new q;let B=null;const b=new yt;b.viewport=new je;const I=new yt;I.viewport=new je;const M=[b,I],E=new $u;let P=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let re=x[J];return re===void 0&&(re=new Ao,x[J]=re),re.getTargetRaySpace()},this.getControllerGrip=function(J){let re=x[J];return re===void 0&&(re=new Ao,x[J]=re),re.getGripSpace()},this.getHand=function(J){let re=x[J];return re===void 0&&(re=new Ao,x[J]=re),re.getHandSpace()};function N(J){const re=w.indexOf(J.inputSource);if(re===-1)return;const ye=x[re];ye!==void 0&&(ye.update(J.inputSource,J.frame,l||o),ye.dispatchEvent({type:J.type,data:J.inputSource}))}function H(){i.removeEventListener("select",N),i.removeEventListener("selectstart",N),i.removeEventListener("selectend",N),i.removeEventListener("squeeze",N),i.removeEventListener("squeezestart",N),i.removeEventListener("squeezeend",N),i.removeEventListener("end",H),i.removeEventListener("inputsourceschange",X);for(let J=0;J<x.length;J++){const re=w[J];re!==null&&(w[J]=null,x[J].disconnect(re))}P=null,k=null,m.reset(),e.setRenderTarget(f),d=null,u=null,h=null,i=null,_=null,it.stop(),n.isPresenting=!1,e.setPixelRatio(B),e.setSize(D.width,D.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){s=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){a=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(J){l=J},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return h},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(J){if(i=J,i!==null){if(f=e.getRenderTarget(),i.addEventListener("select",N),i.addEventListener("selectstart",N),i.addEventListener("selectend",N),i.addEventListener("squeeze",N),i.addEventListener("squeezestart",N),i.addEventListener("squeezeend",N),i.addEventListener("end",H),i.addEventListener("inputsourceschange",X),g.xrCompatible!==!0&&await t.makeXRCompatible(),B=e.getPixelRatio(),e.getSize(D),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,oe=null,be=null;g.depth&&(be=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=g.stencil?bi:yi,oe=g.stencil?Ti:On);const Ke={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:s};h=new XRWebGLBinding(i,t),u=h.createProjectionLayer(Ke),i.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),_=new _n(u.textureWidth,u.textureHeight,{format:Ut,type:xn,depthTexture:new il(u.textureWidth,u.textureHeight,oe,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}else{const ye={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(i,t,ye),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new _n(d.framebufferWidth,d.framebufferHeight,{format:Ut,type:xn,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await i.requestReferenceSpace(a),it.setContext(i),it.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function X(J){for(let re=0;re<J.removed.length;re++){const ye=J.removed[re],oe=w.indexOf(ye);oe>=0&&(w[oe]=null,x[oe].disconnect(ye))}for(let re=0;re<J.added.length;re++){const ye=J.added[re];let oe=w.indexOf(ye);if(oe===-1){for(let Ke=0;Ke<x.length;Ke++)if(Ke>=w.length){w.push(ye),oe=Ke;break}else if(w[Ke]===null){w[Ke]=ye,oe=Ke;break}if(oe===-1)break}const be=x[oe];be&&be.connect(ye)}}const G=new S,ie=new S;function z(J,re,ye){G.setFromMatrixPosition(re.matrixWorld),ie.setFromMatrixPosition(ye.matrixWorld);const oe=G.distanceTo(ie),be=re.projectionMatrix.elements,Ke=ye.projectionMatrix.elements,Te=be[14]/(be[10]-1),nt=be[14]/(be[10]+1),$=(be[9]+1)/be[5],j=(be[9]-1)/be[5],T=(be[8]-1)/be[0],Se=(Ke[8]+1)/Ke[0],ee=Te*T,we=Te*Se,se=oe/(-T+Se),Re=se*-T;if(re.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(Re),J.translateZ(se),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),be[10]===-1)J.projectionMatrix.copy(re.projectionMatrix),J.projectionMatrixInverse.copy(re.projectionMatrixInverse);else{const ue=Te+se,C=nt+se,v=ee-Re,U=we+(oe-Re),W=$*nt/C*ue,Z=j*nt/C*ue;J.projectionMatrix.makePerspective(v,U,W,Z,ue,C),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function ae(J,re){re===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(re.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(i===null)return;let re=J.near,ye=J.far;m.texture!==null&&(m.depthNear>0&&(re=m.depthNear),m.depthFar>0&&(ye=m.depthFar)),E.near=I.near=b.near=re,E.far=I.far=b.far=ye,(P!==E.near||k!==E.far)&&(i.updateRenderState({depthNear:E.near,depthFar:E.far}),P=E.near,k=E.far),b.layers.mask=J.layers.mask|2,I.layers.mask=J.layers.mask|4,E.layers.mask=b.layers.mask|I.layers.mask;const oe=J.parent,be=E.cameras;ae(E,oe);for(let Ke=0;Ke<be.length;Ke++)ae(be[Ke],oe);be.length===2?z(E,b,I):E.projectionMatrix.copy(b.projectionMatrix),ge(J,E,oe)};function ge(J,re,ye){ye===null?J.matrix.copy(re.matrixWorld):(J.matrix.copy(ye.matrixWorld),J.matrix.invert(),J.matrix.multiply(re.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(re.projectionMatrix),J.projectionMatrixInverse.copy(re.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=ls*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return E},this.getFoveation=function(){if(!(u===null&&d===null))return c},this.setFoveation=function(J){c=J,u!==null&&(u.fixedFoveation=J),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=J)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(E)};let Me=null;function He(J,re){if(A=re.getViewerPose(l||o),p=re,A!==null){const ye=A.views;d!==null&&(e.setRenderTargetFramebuffer(_,d.framebuffer),e.setRenderTarget(_));let oe=!1;ye.length!==E.cameras.length&&(E.cameras.length=0,oe=!0);for(let Te=0;Te<ye.length;Te++){const nt=ye[Te];let $=null;if(d!==null)$=d.getViewport(nt);else{const T=h.getViewSubImage(u,nt);$=T.viewport,Te===0&&(e.setRenderTargetTextures(_,T.colorTexture,u.ignoreDepthValues?void 0:T.depthStencilTexture),e.setRenderTarget(_))}let j=M[Te];j===void 0&&(j=new yt,j.layers.enable(Te),j.viewport=new je,M[Te]=j),j.matrix.fromArray(nt.transform.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale),j.projectionMatrix.fromArray(nt.projectionMatrix),j.projectionMatrixInverse.copy(j.projectionMatrix).invert(),j.viewport.set($.x,$.y,$.width,$.height),Te===0&&(E.matrix.copy(j.matrix),E.matrix.decompose(E.position,E.quaternion,E.scale)),oe===!0&&E.cameras.push(j)}const be=i.enabledFeatures;if(be&&be.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&h){const Te=h.getDepthInformation(ye[0]);Te&&Te.isValid&&Te.texture&&m.init(e,Te,i.renderState)}}for(let ye=0;ye<x.length;ye++){const oe=w[ye],be=x[ye];oe!==null&&be!==void 0&&be.update(oe,re,l||o)}Me&&Me(J,re),re.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:re}),p=null}const it=new rd;it.setAnimationLoop(He),this.setAnimationLoop=function(J){Me=J},this.dispose=function(){}}}const pi=new jt,D_=new Fe;function I_(r,e){function t(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function n(g,f){f.color.getRGB(g.fogColor.value,su(r)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function i(g,f,_,x,w){f.isMeshBasicMaterial||f.isMeshLambertMaterial?s(g,f):f.isMeshToonMaterial?(s(g,f),h(g,f)):f.isMeshPhongMaterial?(s(g,f),A(g,f)):f.isMeshStandardMaterial?(s(g,f),u(g,f),f.isMeshPhysicalMaterial&&d(g,f,w)):f.isMeshMatcapMaterial?(s(g,f),p(g,f)):f.isMeshDepthMaterial?s(g,f):f.isMeshDistanceMaterial?(s(g,f),m(g,f)):f.isMeshNormalMaterial?s(g,f):f.isLineBasicMaterial?(o(g,f),f.isLineDashedMaterial&&a(g,f)):f.isPointsMaterial?c(g,f,_,x):f.isSpriteMaterial?l(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function s(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,t(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,t(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===Nt&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,t(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===Nt&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,t(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,t(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);const _=e.get(f),x=_.envMap,w=_.envMapRotation;x&&(g.envMap.value=x,pi.copy(w),pi.x*=-1,pi.y*=-1,pi.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(pi.y*=-1,pi.z*=-1),g.envMapRotation.value.setFromMatrix4(D_.makeRotationFromEuler(pi)),g.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,g.aoMapTransform))}function o(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,t(f.map,g.mapTransform))}function a(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function c(g,f,_,x){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*_,g.scale.value=x*.5,f.map&&(g.map.value=f.map,t(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function l(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,t(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function A(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function h(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function u(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function d(g,f,_){g.ior.value=f.ior,f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Nt&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,f){f.matcap&&(g.matcap.value=f.matcap)}function m(g,f){const _=e.get(f).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function P_(r,e,t,n){let i={},s={},o=[];const a=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,x){const w=x.program;n.uniformBlockBinding(_,w)}function l(_,x){let w=i[_.id];w===void 0&&(p(_),w=A(_),i[_.id]=w,_.addEventListener("dispose",g));const D=x.program;n.updateUBOMapping(_,D);const B=e.render.frame;s[_.id]!==B&&(u(_),s[_.id]=B)}function A(_){const x=h();_.__bindingPointIndex=x;const w=r.createBuffer(),D=_.__size,B=_.usage;return r.bindBuffer(r.UNIFORM_BUFFER,w),r.bufferData(r.UNIFORM_BUFFER,D,B),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,x,w),w}function h(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(_){const x=i[_.id],w=_.uniforms,D=_.__cache;r.bindBuffer(r.UNIFORM_BUFFER,x);for(let B=0,b=w.length;B<b;B++){const I=Array.isArray(w[B])?w[B]:[w[B]];for(let M=0,E=I.length;M<E;M++){const P=I[M];if(d(P,B,M,D)===!0){const k=P.__offset,N=Array.isArray(P.value)?P.value:[P.value];let H=0;for(let X=0;X<N.length;X++){const G=N[X],ie=m(G);typeof G=="number"||typeof G=="boolean"?(P.__data[0]=G,r.bufferSubData(r.UNIFORM_BUFFER,k+H,P.__data)):G.isMatrix3?(P.__data[0]=G.elements[0],P.__data[1]=G.elements[1],P.__data[2]=G.elements[2],P.__data[3]=0,P.__data[4]=G.elements[3],P.__data[5]=G.elements[4],P.__data[6]=G.elements[5],P.__data[7]=0,P.__data[8]=G.elements[6],P.__data[9]=G.elements[7],P.__data[10]=G.elements[8],P.__data[11]=0):(G.toArray(P.__data,H),H+=ie.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,k,P.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)}function d(_,x,w,D){const B=_.value,b=x+"_"+w;if(D[b]===void 0)return typeof B=="number"||typeof B=="boolean"?D[b]=B:D[b]=B.clone(),!0;{const I=D[b];if(typeof B=="number"||typeof B=="boolean"){if(I!==B)return D[b]=B,!0}else if(I.equals(B)===!1)return I.copy(B),!0}return!1}function p(_){const x=_.uniforms;let w=0;const D=16;for(let b=0,I=x.length;b<I;b++){const M=Array.isArray(x[b])?x[b]:[x[b]];for(let E=0,P=M.length;E<P;E++){const k=M[E],N=Array.isArray(k.value)?k.value:[k.value];for(let H=0,X=N.length;H<X;H++){const G=N[H],ie=m(G),z=w%D,ae=z%ie.boundary,ge=z+ae;w+=ae,ge!==0&&D-ge<ie.storage&&(w+=D-ge),k.__data=new Float32Array(ie.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=w,w+=ie.storage}}}const B=w%D;return B>0&&(w+=D-B),_.__size=w,_.__cache={},this}function m(_){const x={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(x.boundary=4,x.storage=4):_.isVector2?(x.boundary=8,x.storage=8):_.isVector3||_.isColor?(x.boundary=16,x.storage=12):_.isVector4?(x.boundary=16,x.storage=16):_.isMatrix3?(x.boundary=48,x.storage=48):_.isMatrix4?(x.boundary=64,x.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),x}function g(_){const x=_.target;x.removeEventListener("dispose",g);const w=o.indexOf(x.__bindingPointIndex);o.splice(w,1),r.deleteBuffer(i[x.id]),delete i[x.id],delete s[x.id]}function f(){for(const _ in i)r.deleteBuffer(i[_]);o=[],i={},s={}}return{bind:c,update:l,dispose:f}}class R_{constructor(e={}){const{canvas:t=tu(),context:n=null,depth:i=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:A="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;const p=new Uint32Array(4),m=new Int32Array(4);let g=null,f=null;const _=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=zt,this.toneMapping=Fn,this.toneMappingExposure=1;const w=this;let D=!1,B=0,b=0,I=null,M=-1,E=null;const P=new je,k=new je;let N=null;const H=new pe(0);let X=0,G=t.width,ie=t.height,z=1,ae=null,ge=null;const Me=new je(0,0,G,ie),He=new je(0,0,G,ie);let it=!1;const J=new Ar;let re=!1,ye=!1;this.transmissionResolutionScale=1;const oe=new Fe,be=new Fe,Ke=new S,Te=new je,nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let $=!1;function j(){return I===null?z:1}let T=n;function Se(y,F){return t.getContext(y,F)}try{const y={alpha:!0,depth:i,stencil:s,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:A,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${jo}`),t.addEventListener("webglcontextlost",K,!1),t.addEventListener("webglcontextrestored",fe,!1),t.addEventListener("webglcontextcreationerror",de,!1),T===null){const F="webgl2";if(T=Se(F,y),T===null)throw Se(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(y){throw console.error("THREE.WebGLRenderer: "+y.message),y}let ee,we,se,Re,ue,C,v,U,W,Z,Y,Ce,le,me,Ye,ne,_e,Pe,Le,Ee,Je,We,ct,R;function Ae(){ee=new Vw(T),ee.init(),We=new Ad(T,ee),we=new Ow(T,ee,e,We),se=new y_(T,ee),we.reverseDepthBuffer&&u&&se.buffers.depth.setReversed(!0),Re=new Jw(T),ue=new h_,C=new B_(T,ee,se,ue,we,We,Re),v=new kw(w),U=new zw(w),W=new em(T),ct=new Uw(T,W),Z=new Ww(T,W,Re,ct),Y=new Kw(T,Z,W,Re),Le=new Xw(T,we,C),ne=new Qw(ue),Ce=new A_(w,v,U,ee,we,ct,ne),le=new I_(w,ue),me=new d_,Ye=new x_(ee),Pe=new Lw(w,v,U,se,Y,d,c),_e=new v_(w,Y,we),R=new P_(T,Re,we,se),Ee=new Nw(T,ee,Re),Je=new Yw(T,ee,Re),Re.programs=Ce.programs,w.capabilities=we,w.extensions=ee,w.properties=ue,w.renderLists=me,w.shadowMap=_e,w.state=se,w.info=Re}Ae();const V=new b_(w,T);this.xr=V,this.getContext=function(){return T},this.getContextAttributes=function(){return T.getContextAttributes()},this.forceContextLoss=function(){const y=ee.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){const y=ee.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(y){y!==void 0&&(z=y,this.setSize(G,ie,!1))},this.getSize=function(y){return y.set(G,ie)},this.setSize=function(y,F,O=!0){if(V.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=y,ie=F,t.width=Math.floor(y*z),t.height=Math.floor(F*z),O===!0&&(t.style.width=y+"px",t.style.height=F+"px"),this.setViewport(0,0,y,F)},this.getDrawingBufferSize=function(y){return y.set(G*z,ie*z).floor()},this.setDrawingBufferSize=function(y,F,O){G=y,ie=F,z=O,t.width=Math.floor(y*O),t.height=Math.floor(F*O),this.setViewport(0,0,y,F)},this.getCurrentViewport=function(y){return y.copy(P)},this.getViewport=function(y){return y.copy(Me)},this.setViewport=function(y,F,O,Q){y.isVector4?Me.set(y.x,y.y,y.z,y.w):Me.set(y,F,O,Q),se.viewport(P.copy(Me).multiplyScalar(z).round())},this.getScissor=function(y){return y.copy(He)},this.setScissor=function(y,F,O,Q){y.isVector4?He.set(y.x,y.y,y.z,y.w):He.set(y,F,O,Q),se.scissor(k.copy(He).multiplyScalar(z).round())},this.getScissorTest=function(){return it},this.setScissorTest=function(y){se.setScissorTest(it=y)},this.setOpaqueSort=function(y){ae=y},this.setTransparentSort=function(y){ge=y},this.getClearColor=function(y){return y.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor.apply(Pe,arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha.apply(Pe,arguments)},this.clear=function(y=!0,F=!0,O=!0){let Q=0;if(y){let L=!1;if(I!==null){const te=I.texture.format;L=te===ra||te===sa||te===ar}if(L){const te=I.texture.type,he=te===xn||te===On||te===cs||te===Ti||te===ta||te===na,xe=Pe.getClearColor(),ve=Pe.getClearAlpha(),Ue=xe.r,Ne=xe.g,De=xe.b;he?(p[0]=Ue,p[1]=Ne,p[2]=De,p[3]=ve,T.clearBufferuiv(T.COLOR,0,p)):(m[0]=Ue,m[1]=Ne,m[2]=De,m[3]=ve,T.clearBufferiv(T.COLOR,0,m))}else Q|=T.COLOR_BUFFER_BIT}F&&(Q|=T.DEPTH_BUFFER_BIT),O&&(Q|=T.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),T.clear(Q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",K,!1),t.removeEventListener("webglcontextrestored",fe,!1),t.removeEventListener("webglcontextcreationerror",de,!1),Pe.dispose(),me.dispose(),Ye.dispose(),ue.dispose(),v.dispose(),U.dispose(),Y.dispose(),ct.dispose(),R.dispose(),Ce.dispose(),V.dispose(),V.removeEventListener("sessionstart",yl),V.removeEventListener("sessionend",Bl),ti.stop()};function K(y){y.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),D=!0}function fe(){console.log("THREE.WebGLRenderer: Context Restored."),D=!1;const y=Re.autoReset,F=_e.enabled,O=_e.autoUpdate,Q=_e.needsUpdate,L=_e.type;Ae(),Re.autoReset=y,_e.enabled=F,_e.autoUpdate=O,_e.needsUpdate=Q,_e.type=L}function de(y){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function ze(y){const F=y.target;F.removeEventListener("dispose",ze),ht(F)}function ht(y){Ct(y),ue.remove(y)}function Ct(y){const F=ue.get(y).programs;F!==void 0&&(F.forEach(function(O){Ce.releaseProgram(O)}),y.isShaderMaterial&&Ce.releaseShaderCache(y))}this.renderBufferDirect=function(y,F,O,Q,L,te){F===null&&(F=nt);const he=L.isMesh&&L.matrixWorld.determinant()<0,xe=hd(y,F,O,Q,L);se.setMaterial(Q,he);let ve=O.index,Ue=1;if(Q.wireframe===!0){if(ve=Z.getWireframeAttribute(O),ve===void 0)return;Ue=2}const Ne=O.drawRange,De=O.attributes.position;let qe=Ne.start*Ue,st=(Ne.start+Ne.count)*Ue;te!==null&&(qe=Math.max(qe,te.start*Ue),st=Math.min(st,(te.start+te.count)*Ue)),ve!==null?(qe=Math.max(qe,0),st=Math.min(st,ve.count)):De!=null&&(qe=Math.max(qe,0),st=Math.min(st,De.count));const gt=st-qe;if(gt<0||gt===1/0)return;ct.setup(L,Q,xe,O,ve);let ut,et=Ee;if(ve!==null&&(ut=W.get(ve),et=Je,et.setIndex(ut)),L.isMesh)Q.wireframe===!0?(se.setLineWidth(Q.wireframeLinewidth*j()),et.setMode(T.LINES)):et.setMode(T.TRIANGLES);else if(L.isLine){let Ie=Q.linewidth;Ie===void 0&&(Ie=1),se.setLineWidth(Ie*j()),L.isLineSegments?et.setMode(T.LINES):L.isLineLoop?et.setMode(T.LINE_LOOP):et.setMode(T.LINE_STRIP)}else L.isPoints?et.setMode(T.POINTS):L.isSprite&&et.setMode(T.TRIANGLES);if(L.isBatchedMesh)if(L._multiDrawInstances!==null)et.renderMultiDrawInstances(L._multiDrawStarts,L._multiDrawCounts,L._multiDrawCount,L._multiDrawInstances);else if(ee.get("WEBGL_multi_draw"))et.renderMultiDraw(L._multiDrawStarts,L._multiDrawCounts,L._multiDrawCount);else{const Ie=L._multiDrawStarts,Mt=L._multiDrawCounts,rt=L._multiDrawCount,rn=ve?W.get(ve).bytesPerElement:1,Ui=ue.get(Q).currentProgram.getUniforms();for(let Xt=0;Xt<rt;Xt++)Ui.setValue(T,"_gl_DrawID",Xt),et.render(Ie[Xt]/rn,Mt[Xt])}else if(L.isInstancedMesh)et.renderInstances(qe,gt,L.count);else if(O.isInstancedBufferGeometry){const Ie=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,Mt=Math.min(O.instanceCount,Ie);et.renderInstances(qe,gt,Mt)}else et.render(qe,gt)};function ot(y,F,O){y.transparent===!0&&y.side===pn&&y.forceSinglePass===!1?(y.side=Nt,y.needsUpdate=!0,mr(y,F,O),y.side=Un,y.needsUpdate=!0,mr(y,F,O),y.side=pn):mr(y,F,O)}this.compile=function(y,F,O=null){O===null&&(O=y),f=Ye.get(O),f.init(F),x.push(f),O.traverseVisible(function(L){L.isLight&&L.layers.test(F.layers)&&(f.pushLight(L),L.castShadow&&f.pushShadow(L))}),y!==O&&y.traverseVisible(function(L){L.isLight&&L.layers.test(F.layers)&&(f.pushLight(L),L.castShadow&&f.pushShadow(L))}),f.setupLights();const Q=new Set;return y.traverse(function(L){if(!(L.isMesh||L.isPoints||L.isLine||L.isSprite))return;const te=L.material;if(te)if(Array.isArray(te))for(let he=0;he<te.length;he++){const xe=te[he];ot(xe,O,L),Q.add(xe)}else ot(te,O,L),Q.add(te)}),x.pop(),f=null,Q},this.compileAsync=function(y,F,O=null){const Q=this.compile(y,F,O);return new Promise(L=>{function te(){if(Q.forEach(function(he){ue.get(he).currentProgram.isReady()&&Q.delete(he)}),Q.size===0){L(y);return}setTimeout(te,10)}ee.get("KHR_parallel_shader_compile")!==null?te():setTimeout(te,10)})};let sn=null;function Mn(y){sn&&sn(y)}function yl(){ti.stop()}function Bl(){ti.start()}const ti=new rd;ti.setAnimationLoop(Mn),typeof self<"u"&&ti.setContext(self),this.setAnimationLoop=function(y){sn=y,V.setAnimationLoop(y),y===null?ti.stop():ti.start()},V.addEventListener("sessionstart",yl),V.addEventListener("sessionend",Bl),this.render=function(y,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),V.enabled===!0&&V.isPresenting===!0&&(V.cameraAutoUpdate===!0&&V.updateCamera(F),F=V.getCamera()),y.isScene===!0&&y.onBeforeRender(w,y,F,I),f=Ye.get(y,x.length),f.init(F),x.push(f),be.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),J.setFromProjectionMatrix(be),ye=this.localClippingEnabled,re=ne.init(this.clippingPlanes,ye),g=me.get(y,_.length),g.init(),_.push(g),V.enabled===!0&&V.isPresenting===!0){const te=w.xr.getDepthSensingMesh();te!==null&&Ra(te,F,-1/0,w.sortObjects)}Ra(y,F,0,w.sortObjects),g.finish(),w.sortObjects===!0&&g.sort(ae,ge),$=V.enabled===!1||V.isPresenting===!1||V.hasDepthSensing()===!1,$&&Pe.addToRenderList(g,y),this.info.render.frame++,re===!0&&ne.beginShadows();const O=f.state.shadowsArray;_e.render(O,y,F),re===!0&&ne.endShadows(),this.info.autoReset===!0&&this.info.reset();const Q=g.opaque,L=g.transmissive;if(f.setupLights(),F.isArrayCamera){const te=F.cameras;if(L.length>0)for(let he=0,xe=te.length;he<xe;he++){const ve=te[he];Sl(Q,L,y,ve)}$&&Pe.render(y);for(let he=0,xe=te.length;he<xe;he++){const ve=te[he];Cl(g,y,ve,ve.viewport)}}else L.length>0&&Sl(Q,L,y,F),$&&Pe.render(y),Cl(g,y,F);I!==null&&b===0&&(C.updateMultisampleRenderTarget(I),C.updateRenderTargetMipmap(I)),y.isScene===!0&&y.onAfterRender(w,y,F),ct.resetDefaultState(),M=-1,E=null,x.pop(),x.length>0?(f=x[x.length-1],re===!0&&ne.setGlobalState(w.clippingPlanes,f.state.camera)):f=null,_.pop(),_.length>0?g=_[_.length-1]:g=null};function Ra(y,F,O,Q){if(y.visible===!1)return;if(y.layers.test(F.layers)){if(y.isGroup)O=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(F);else if(y.isLight)f.pushLight(y),y.castShadow&&f.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||J.intersectsSprite(y)){Q&&Te.setFromMatrixPosition(y.matrixWorld).applyMatrix4(be);const he=Y.update(y),xe=y.material;xe.visible&&g.push(y,he,xe,O,Te.z,null)}}else if((y.isMesh||y.isLine||y.isPoints)&&(!y.frustumCulled||J.intersectsObject(y))){const he=Y.update(y),xe=y.material;if(Q&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),Te.copy(y.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),Te.copy(he.boundingSphere.center)),Te.applyMatrix4(y.matrixWorld).applyMatrix4(be)),Array.isArray(xe)){const ve=he.groups;for(let Ue=0,Ne=ve.length;Ue<Ne;Ue++){const De=ve[Ue],qe=xe[De.materialIndex];qe&&qe.visible&&g.push(y,he,qe,O,Te.z,De)}}else xe.visible&&g.push(y,he,xe,O,Te.z,null)}}const te=y.children;for(let he=0,xe=te.length;he<xe;he++)Ra(te[he],F,O,Q)}function Cl(y,F,O,Q){const L=y.opaque,te=y.transmissive,he=y.transparent;f.setupLightsView(O),re===!0&&ne.setGlobalState(w.clippingPlanes,O),Q&&se.viewport(P.copy(Q)),L.length>0&&gr(L,F,O),te.length>0&&gr(te,F,O),he.length>0&&gr(he,F,O),se.buffers.depth.setTest(!0),se.buffers.depth.setMask(!0),se.buffers.color.setMask(!0),se.setPolygonOffset(!1)}function Sl(y,F,O,Q){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[Q.id]===void 0&&(f.state.transmissionRenderTarget[Q.id]=new _n(1,1,{generateMipmaps:!0,type:ee.has("EXT_color_buffer_half_float")||ee.has("EXT_color_buffer_float")?ds:xn,minFilter:gn,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Xe.workingColorSpace}));const te=f.state.transmissionRenderTarget[Q.id],he=Q.viewport||P;te.setSize(he.z*w.transmissionResolutionScale,he.w*w.transmissionResolutionScale);const xe=w.getRenderTarget();w.setRenderTarget(te),w.getClearColor(H),X=w.getClearAlpha(),X<1&&w.setClearColor(16777215,.5),w.clear(),$&&Pe.render(O);const ve=w.toneMapping;w.toneMapping=Fn;const Ue=Q.viewport;if(Q.viewport!==void 0&&(Q.viewport=void 0),f.setupLightsView(Q),re===!0&&ne.setGlobalState(w.clippingPlanes,Q),gr(y,O,Q),C.updateMultisampleRenderTarget(te),C.updateRenderTargetMipmap(te),ee.has("WEBGL_multisampled_render_to_texture")===!1){let Ne=!1;for(let De=0,qe=F.length;De<qe;De++){const st=F[De],gt=st.object,ut=st.geometry,et=st.material,Ie=st.group;if(et.side===pn&&gt.layers.test(Q.layers)){const Mt=et.side;et.side=Nt,et.needsUpdate=!0,Tl(gt,O,Q,ut,et,Ie),et.side=Mt,et.needsUpdate=!0,Ne=!0}}Ne===!0&&(C.updateMultisampleRenderTarget(te),C.updateRenderTargetMipmap(te))}w.setRenderTarget(xe),w.setClearColor(H,X),Ue!==void 0&&(Q.viewport=Ue),w.toneMapping=ve}function gr(y,F,O){const Q=F.isScene===!0?F.overrideMaterial:null;for(let L=0,te=y.length;L<te;L++){const he=y[L],xe=he.object,ve=he.geometry,Ue=Q===null?he.material:Q,Ne=he.group;xe.layers.test(O.layers)&&Tl(xe,F,O,ve,Ue,Ne)}}function Tl(y,F,O,Q,L,te){y.onBeforeRender(w,F,O,Q,L,te),y.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),L.onBeforeRender(w,F,O,Q,y,te),L.transparent===!0&&L.side===pn&&L.forceSinglePass===!1?(L.side=Nt,L.needsUpdate=!0,w.renderBufferDirect(O,F,Q,L,y,te),L.side=Un,L.needsUpdate=!0,w.renderBufferDirect(O,F,Q,L,y,te),L.side=pn):w.renderBufferDirect(O,F,Q,L,y,te),y.onAfterRender(w,F,O,Q,L,te)}function mr(y,F,O){F.isScene!==!0&&(F=nt);const Q=ue.get(y),L=f.state.lights,te=f.state.shadowsArray,he=L.state.version,xe=Ce.getParameters(y,L.state,te,F,O),ve=Ce.getProgramCacheKey(xe);let Ue=Q.programs;Q.environment=y.isMeshStandardMaterial?F.environment:null,Q.fog=F.fog,Q.envMap=(y.isMeshStandardMaterial?U:v).get(y.envMap||Q.environment),Q.envMapRotation=Q.environment!==null&&y.envMap===null?F.environmentRotation:y.envMapRotation,Ue===void 0&&(y.addEventListener("dispose",ze),Ue=new Map,Q.programs=Ue);let Ne=Ue.get(ve);if(Ne!==void 0){if(Q.currentProgram===Ne&&Q.lightsStateVersion===he)return Dl(y,xe),Ne}else xe.uniforms=Ce.getUniforms(y),y.onBeforeCompile(xe,w),Ne=Ce.acquireProgram(xe,ve),Ue.set(ve,Ne),Q.uniforms=xe.uniforms;const De=Q.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(De.clippingPlanes=ne.uniform),Dl(y,xe),Q.needsLights=dd(y),Q.lightsStateVersion=he,Q.needsLights&&(De.ambientLightColor.value=L.state.ambient,De.lightProbe.value=L.state.probe,De.directionalLights.value=L.state.directional,De.directionalLightShadows.value=L.state.directionalShadow,De.spotLights.value=L.state.spot,De.spotLightShadows.value=L.state.spotShadow,De.rectAreaLights.value=L.state.rectArea,De.ltc_1.value=L.state.rectAreaLTC1,De.ltc_2.value=L.state.rectAreaLTC2,De.pointLights.value=L.state.point,De.pointLightShadows.value=L.state.pointShadow,De.hemisphereLights.value=L.state.hemi,De.directionalShadowMap.value=L.state.directionalShadowMap,De.directionalShadowMatrix.value=L.state.directionalShadowMatrix,De.spotShadowMap.value=L.state.spotShadowMap,De.spotLightMatrix.value=L.state.spotLightMatrix,De.spotLightMap.value=L.state.spotLightMap,De.pointShadowMap.value=L.state.pointShadowMap,De.pointShadowMatrix.value=L.state.pointShadowMatrix),Q.currentProgram=Ne,Q.uniformsList=null,Ne}function bl(y){if(y.uniformsList===null){const F=y.currentProgram.getUniforms();y.uniformsList=ho.seqWithValue(F.seq,y.uniforms)}return y.uniformsList}function Dl(y,F){const O=ue.get(y);O.outputColorSpace=F.outputColorSpace,O.batching=F.batching,O.batchingColor=F.batchingColor,O.instancing=F.instancing,O.instancingColor=F.instancingColor,O.instancingMorph=F.instancingMorph,O.skinning=F.skinning,O.morphTargets=F.morphTargets,O.morphNormals=F.morphNormals,O.morphColors=F.morphColors,O.morphTargetsCount=F.morphTargetsCount,O.numClippingPlanes=F.numClippingPlanes,O.numIntersection=F.numClipIntersection,O.vertexAlphas=F.vertexAlphas,O.vertexTangents=F.vertexTangents,O.toneMapping=F.toneMapping}function hd(y,F,O,Q,L){F.isScene!==!0&&(F=nt),C.resetTextureUnits();const te=F.fog,he=Q.isMeshStandardMaterial?F.environment:null,xe=I===null?w.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Di,ve=(Q.isMeshStandardMaterial?U:v).get(Q.envMap||he),Ue=Q.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,Ne=!!O.attributes.tangent&&(!!Q.normalMap||Q.anisotropy>0),De=!!O.morphAttributes.position,qe=!!O.morphAttributes.normal,st=!!O.morphAttributes.color;let gt=Fn;Q.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(gt=w.toneMapping);const ut=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,et=ut!==void 0?ut.length:0,Ie=ue.get(Q),Mt=f.state.lights;if(re===!0&&(ye===!0||y!==E)){const Pt=y===E&&Q.id===M;ne.setState(Q,y,Pt)}let rt=!1;Q.version===Ie.__version?(Ie.needsLights&&Ie.lightsStateVersion!==Mt.state.version||Ie.outputColorSpace!==xe||L.isBatchedMesh&&Ie.batching===!1||!L.isBatchedMesh&&Ie.batching===!0||L.isBatchedMesh&&Ie.batchingColor===!0&&L.colorTexture===null||L.isBatchedMesh&&Ie.batchingColor===!1&&L.colorTexture!==null||L.isInstancedMesh&&Ie.instancing===!1||!L.isInstancedMesh&&Ie.instancing===!0||L.isSkinnedMesh&&Ie.skinning===!1||!L.isSkinnedMesh&&Ie.skinning===!0||L.isInstancedMesh&&Ie.instancingColor===!0&&L.instanceColor===null||L.isInstancedMesh&&Ie.instancingColor===!1&&L.instanceColor!==null||L.isInstancedMesh&&Ie.instancingMorph===!0&&L.morphTexture===null||L.isInstancedMesh&&Ie.instancingMorph===!1&&L.morphTexture!==null||Ie.envMap!==ve||Q.fog===!0&&Ie.fog!==te||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==ne.numPlanes||Ie.numIntersection!==ne.numIntersection)||Ie.vertexAlphas!==Ue||Ie.vertexTangents!==Ne||Ie.morphTargets!==De||Ie.morphNormals!==qe||Ie.morphColors!==st||Ie.toneMapping!==gt||Ie.morphTargetsCount!==et)&&(rt=!0):(rt=!0,Ie.__version=Q.version);let rn=Ie.currentProgram;rt===!0&&(rn=mr(Q,F,L));let Ui=!1,Xt=!1,ws=!1;const lt=rn.getUniforms(),$t=Ie.uniforms;if(se.useProgram(rn.program)&&(Ui=!0,Xt=!0,ws=!0),Q.id!==M&&(M=Q.id,Xt=!0),Ui||E!==y){se.buffers.depth.getReversed()?(oe.copy(y.projectionMatrix),Ef(oe),vf(oe),lt.setValue(T,"projectionMatrix",oe)):lt.setValue(T,"projectionMatrix",y.projectionMatrix),lt.setValue(T,"viewMatrix",y.matrixWorldInverse);const kt=lt.map.cameraPosition;kt!==void 0&&kt.setValue(T,Ke.setFromMatrixPosition(y.matrixWorld)),we.logarithmicDepthBuffer&&lt.setValue(T,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(Q.isMeshPhongMaterial||Q.isMeshToonMaterial||Q.isMeshLambertMaterial||Q.isMeshBasicMaterial||Q.isMeshStandardMaterial||Q.isShaderMaterial)&&lt.setValue(T,"isOrthographic",y.isOrthographicCamera===!0),E!==y&&(E=y,Xt=!0,ws=!0)}if(L.isSkinnedMesh){lt.setOptional(T,L,"bindMatrix"),lt.setOptional(T,L,"bindMatrixInverse");const Pt=L.skeleton;Pt&&(Pt.boneTexture===null&&Pt.computeBoneTexture(),lt.setValue(T,"boneTexture",Pt.boneTexture,C))}L.isBatchedMesh&&(lt.setOptional(T,L,"batchingTexture"),lt.setValue(T,"batchingTexture",L._matricesTexture,C),lt.setOptional(T,L,"batchingIdTexture"),lt.setValue(T,"batchingIdTexture",L._indirectTexture,C),lt.setOptional(T,L,"batchingColorTexture"),L._colorsTexture!==null&&lt.setValue(T,"batchingColorTexture",L._colorsTexture,C));const en=O.morphAttributes;if((en.position!==void 0||en.normal!==void 0||en.color!==void 0)&&Le.update(L,O,rn),(Xt||Ie.receiveShadow!==L.receiveShadow)&&(Ie.receiveShadow=L.receiveShadow,lt.setValue(T,"receiveShadow",L.receiveShadow)),Q.isMeshGouraudMaterial&&Q.envMap!==null&&($t.envMap.value=ve,$t.flipEnvMap.value=ve.isCubeTexture&&ve.isRenderTargetTexture===!1?-1:1),Q.isMeshStandardMaterial&&Q.envMap===null&&F.environment!==null&&($t.envMapIntensity.value=F.environmentIntensity),Xt&&(lt.setValue(T,"toneMappingExposure",w.toneMappingExposure),Ie.needsLights&&ud($t,ws),te&&Q.fog===!0&&le.refreshFogUniforms($t,te),le.refreshMaterialUniforms($t,Q,z,ie,f.state.transmissionRenderTarget[y.id]),ho.upload(T,bl(Ie),$t,C)),Q.isShaderMaterial&&Q.uniformsNeedUpdate===!0&&(ho.upload(T,bl(Ie),$t,C),Q.uniformsNeedUpdate=!1),Q.isSpriteMaterial&&lt.setValue(T,"center",L.center),lt.setValue(T,"modelViewMatrix",L.modelViewMatrix),lt.setValue(T,"normalMatrix",L.normalMatrix),lt.setValue(T,"modelMatrix",L.matrixWorld),Q.isShaderMaterial||Q.isRawShaderMaterial){const Pt=Q.uniformsGroups;for(let kt=0,Fa=Pt.length;kt<Fa;kt++){const ni=Pt[kt];R.update(ni,rn),R.bind(ni,rn)}}return rn}function ud(y,F){y.ambientLightColor.needsUpdate=F,y.lightProbe.needsUpdate=F,y.directionalLights.needsUpdate=F,y.directionalLightShadows.needsUpdate=F,y.pointLights.needsUpdate=F,y.pointLightShadows.needsUpdate=F,y.spotLights.needsUpdate=F,y.spotLightShadows.needsUpdate=F,y.rectAreaLights.needsUpdate=F,y.hemisphereLights.needsUpdate=F}function dd(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(y,F,O){ue.get(y.texture).__webglTexture=F,ue.get(y.depthTexture).__webglTexture=O;const Q=ue.get(y);Q.__hasExternalTextures=!0,Q.__autoAllocateDepthBuffer=O===void 0,Q.__autoAllocateDepthBuffer||ee.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(y,F){const O=ue.get(y);O.__webglFramebuffer=F,O.__useDefaultFramebuffer=F===void 0};const fd=T.createFramebuffer();this.setRenderTarget=function(y,F=0,O=0){I=y,B=F,b=O;let Q=!0,L=null,te=!1,he=!1;if(y){const ve=ue.get(y);if(ve.__useDefaultFramebuffer!==void 0)se.bindFramebuffer(T.FRAMEBUFFER,null),Q=!1;else if(ve.__webglFramebuffer===void 0)C.setupRenderTarget(y);else if(ve.__hasExternalTextures)C.rebindTextures(y,ue.get(y.texture).__webglTexture,ue.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){const De=y.depthTexture;if(ve.__boundDepthTexture!==De){if(De!==null&&ue.has(De)&&(y.width!==De.image.width||y.height!==De.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(y)}}const Ue=y.texture;(Ue.isData3DTexture||Ue.isDataArrayTexture||Ue.isCompressedArrayTexture)&&(he=!0);const Ne=ue.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Ne[F])?L=Ne[F][O]:L=Ne[F],te=!0):y.samples>0&&C.useMultisampledRTT(y)===!1?L=ue.get(y).__webglMultisampledFramebuffer:Array.isArray(Ne)?L=Ne[O]:L=Ne,P.copy(y.viewport),k.copy(y.scissor),N=y.scissorTest}else P.copy(Me).multiplyScalar(z).floor(),k.copy(He).multiplyScalar(z).floor(),N=it;if(O!==0&&(L=fd),se.bindFramebuffer(T.FRAMEBUFFER,L)&&Q&&se.drawBuffers(y,L),se.viewport(P),se.scissor(k),se.setScissorTest(N),te){const ve=ue.get(y.texture);T.framebufferTexture2D(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_CUBE_MAP_POSITIVE_X+F,ve.__webglTexture,O)}else if(he){const ve=ue.get(y.texture),Ue=F;T.framebufferTextureLayer(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,ve.__webglTexture,O,Ue)}else if(y!==null&&O!==0){const ve=ue.get(y.texture);T.framebufferTexture2D(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,ve.__webglTexture,O)}M=-1},this.readRenderTargetPixels=function(y,F,O,Q,L,te,he){if(!(y&&y.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let xe=ue.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&he!==void 0&&(xe=xe[he]),xe){se.bindFramebuffer(T.FRAMEBUFFER,xe);try{const ve=y.texture,Ue=ve.format,Ne=ve.type;if(!we.textureFormatReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!we.textureTypeReadable(Ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=y.width-Q&&O>=0&&O<=y.height-L&&T.readPixels(F,O,Q,L,We.convert(Ue),We.convert(Ne),te)}finally{const ve=I!==null?ue.get(I).__webglFramebuffer:null;se.bindFramebuffer(T.FRAMEBUFFER,ve)}}},this.readRenderTargetPixelsAsync=async function(y,F,O,Q,L,te,he){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let xe=ue.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&he!==void 0&&(xe=xe[he]),xe){const ve=y.texture,Ue=ve.format,Ne=ve.type;if(!we.textureFormatReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!we.textureTypeReadable(Ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=y.width-Q&&O>=0&&O<=y.height-L){se.bindFramebuffer(T.FRAMEBUFFER,xe);const De=T.createBuffer();T.bindBuffer(T.PIXEL_PACK_BUFFER,De),T.bufferData(T.PIXEL_PACK_BUFFER,te.byteLength,T.STREAM_READ),T.readPixels(F,O,Q,L,We.convert(Ue),We.convert(Ne),0);const qe=I!==null?ue.get(I).__webglFramebuffer:null;se.bindFramebuffer(T.FRAMEBUFFER,qe);const st=T.fenceSync(T.SYNC_GPU_COMMANDS_COMPLETE,0);return T.flush(),await _f(T,st,4),T.bindBuffer(T.PIXEL_PACK_BUFFER,De),T.getBufferSubData(T.PIXEL_PACK_BUFFER,0,te),T.deleteBuffer(De),T.deleteSync(st),te}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(y,F=null,O=0){y.isTexture!==!0&&(ts("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,y=arguments[1]);const Q=Math.pow(2,-O),L=Math.floor(y.image.width*Q),te=Math.floor(y.image.height*Q),he=F!==null?F.x:0,xe=F!==null?F.y:0;C.setTexture2D(y,0),T.copyTexSubImage2D(T.TEXTURE_2D,O,0,0,he,xe,L,te),se.unbindTexture()};const pd=T.createFramebuffer(),gd=T.createFramebuffer();this.copyTextureToTexture=function(y,F,O=null,Q=null,L=0,te=null){y.isTexture!==!0&&(ts("WebGLRenderer: copyTextureToTexture function signature has changed."),Q=arguments[0]||null,y=arguments[1],F=arguments[2],te=arguments[3]||0,O=null),te===null&&(L!==0?(ts("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),te=L,L=0):te=0);let he,xe,ve,Ue,Ne,De,qe,st,gt;const ut=y.isCompressedTexture?y.mipmaps[te]:y.image;if(O!==null)he=O.max.x-O.min.x,xe=O.max.y-O.min.y,ve=O.isBox3?O.max.z-O.min.z:1,Ue=O.min.x,Ne=O.min.y,De=O.isBox3?O.min.z:0;else{const en=Math.pow(2,-L);he=Math.floor(ut.width*en),xe=Math.floor(ut.height*en),y.isDataArrayTexture?ve=ut.depth:y.isData3DTexture?ve=Math.floor(ut.depth*en):ve=1,Ue=0,Ne=0,De=0}Q!==null?(qe=Q.x,st=Q.y,gt=Q.z):(qe=0,st=0,gt=0);const et=We.convert(F.format),Ie=We.convert(F.type);let Mt;F.isData3DTexture?(C.setTexture3D(F,0),Mt=T.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(C.setTexture2DArray(F,0),Mt=T.TEXTURE_2D_ARRAY):(C.setTexture2D(F,0),Mt=T.TEXTURE_2D),T.pixelStorei(T.UNPACK_FLIP_Y_WEBGL,F.flipY),T.pixelStorei(T.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),T.pixelStorei(T.UNPACK_ALIGNMENT,F.unpackAlignment);const rt=T.getParameter(T.UNPACK_ROW_LENGTH),rn=T.getParameter(T.UNPACK_IMAGE_HEIGHT),Ui=T.getParameter(T.UNPACK_SKIP_PIXELS),Xt=T.getParameter(T.UNPACK_SKIP_ROWS),ws=T.getParameter(T.UNPACK_SKIP_IMAGES);T.pixelStorei(T.UNPACK_ROW_LENGTH,ut.width),T.pixelStorei(T.UNPACK_IMAGE_HEIGHT,ut.height),T.pixelStorei(T.UNPACK_SKIP_PIXELS,Ue),T.pixelStorei(T.UNPACK_SKIP_ROWS,Ne),T.pixelStorei(T.UNPACK_SKIP_IMAGES,De);const lt=y.isDataArrayTexture||y.isData3DTexture,$t=F.isDataArrayTexture||F.isData3DTexture;if(y.isDepthTexture){const en=ue.get(y),Pt=ue.get(F),kt=ue.get(en.__renderTarget),Fa=ue.get(Pt.__renderTarget);se.bindFramebuffer(T.READ_FRAMEBUFFER,kt.__webglFramebuffer),se.bindFramebuffer(T.DRAW_FRAMEBUFFER,Fa.__webglFramebuffer);for(let ni=0;ni<ve;ni++)lt&&(T.framebufferTextureLayer(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,ue.get(y).__webglTexture,L,De+ni),T.framebufferTextureLayer(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,ue.get(F).__webglTexture,te,gt+ni)),T.blitFramebuffer(Ue,Ne,he,xe,qe,st,he,xe,T.DEPTH_BUFFER_BIT,T.NEAREST);se.bindFramebuffer(T.READ_FRAMEBUFFER,null),se.bindFramebuffer(T.DRAW_FRAMEBUFFER,null)}else if(L!==0||y.isRenderTargetTexture||ue.has(y)){const en=ue.get(y),Pt=ue.get(F);se.bindFramebuffer(T.READ_FRAMEBUFFER,pd),se.bindFramebuffer(T.DRAW_FRAMEBUFFER,gd);for(let kt=0;kt<ve;kt++)lt?T.framebufferTextureLayer(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,en.__webglTexture,L,De+kt):T.framebufferTexture2D(T.READ_FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,en.__webglTexture,L),$t?T.framebufferTextureLayer(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,Pt.__webglTexture,te,gt+kt):T.framebufferTexture2D(T.DRAW_FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,Pt.__webglTexture,te),L!==0?T.blitFramebuffer(Ue,Ne,he,xe,qe,st,he,xe,T.COLOR_BUFFER_BIT,T.NEAREST):$t?T.copyTexSubImage3D(Mt,te,qe,st,gt+kt,Ue,Ne,he,xe):T.copyTexSubImage2D(Mt,te,qe,st,Ue,Ne,he,xe);se.bindFramebuffer(T.READ_FRAMEBUFFER,null),se.bindFramebuffer(T.DRAW_FRAMEBUFFER,null)}else $t?y.isDataTexture||y.isData3DTexture?T.texSubImage3D(Mt,te,qe,st,gt,he,xe,ve,et,Ie,ut.data):F.isCompressedArrayTexture?T.compressedTexSubImage3D(Mt,te,qe,st,gt,he,xe,ve,et,ut.data):T.texSubImage3D(Mt,te,qe,st,gt,he,xe,ve,et,Ie,ut):y.isDataTexture?T.texSubImage2D(T.TEXTURE_2D,te,qe,st,he,xe,et,Ie,ut.data):y.isCompressedTexture?T.compressedTexSubImage2D(T.TEXTURE_2D,te,qe,st,ut.width,ut.height,et,ut.data):T.texSubImage2D(T.TEXTURE_2D,te,qe,st,he,xe,et,Ie,ut);T.pixelStorei(T.UNPACK_ROW_LENGTH,rt),T.pixelStorei(T.UNPACK_IMAGE_HEIGHT,rn),T.pixelStorei(T.UNPACK_SKIP_PIXELS,Ui),T.pixelStorei(T.UNPACK_SKIP_ROWS,Xt),T.pixelStorei(T.UNPACK_SKIP_IMAGES,ws),te===0&&F.generateMipmaps&&T.generateMipmap(Mt),se.unbindTexture()},this.copyTextureToTexture3D=function(y,F,O=null,Q=null,L=0){return y.isTexture!==!0&&(ts("WebGLRenderer: copyTextureToTexture3D function signature has changed."),O=arguments[0]||null,Q=arguments[1]||null,y=arguments[2],F=arguments[3],L=arguments[4]||0),ts('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(y,F,O,Q,L)},this.initRenderTarget=function(y){ue.get(y).__webglFramebuffer===void 0&&C.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?C.setTextureCube(y,0):y.isData3DTexture?C.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?C.setTexture2DArray(y,0):C.setTexture2D(y,0),se.unbindTexture()},this.resetState=function(){B=0,b=0,I=null,se.reset(),ct.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return An}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=Xe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Xe._getUnpackColorSpace()}}const z_=Object.freeze(Object.defineProperty({__proto__:null,ACESFilmicToneMapping:Uh,AddEquation:Xn,AddOperation:Ph,AdditiveAnimationBlendMode:Kc,AdditiveBlending:Mc,AgXToneMapping:Oh,AlphaFormat:zc,AlwaysCompare:$h,AlwaysDepth:go,AlwaysStencilFunc:Sc,AmbientLight:Ju,AnimationAction:id,AnimationClip:sr,AnimationLoader:Yp,AnimationMixer:Eg,AnimationObjectGroup:xg,AnimationUtils:Gp,ArcCurve:wu,ArrayCamera:$u,ArrowHelper:Wg,AttachedBindMode:Cc,Audio:td,AudioAnalyser:lg,AudioContext:wl,AudioListener:og,AudioLoader:ig,AxesHelper:Yg,BackSide:Nt,BasicDepthPacking:Vh,BasicShadowMap:_d,BatchedMesh:fu,Bone:tl,BooleanKeyframeTrack:Fi,Box2:Ig,Box3:Ot,Box3Helper:zg,BoxGeometry:Ri,BoxHelper:Gg,BufferAttribute:tt,BufferGeometry:ke,BufferGeometryLoader:ju,ByteType:kc,Cache:Pn,Camera:Aa,CameraHelper:Hg,CanvasTexture:up,CapsuleGeometry:ma,CatmullRomCurve3:xu,CineonToneMapping:Lh,CircleGeometry:wa,ClampToEdgeWrapping:nn,Clock:ed,Color:pe,ColorKeyframeTrack:pl,ColorManagement:Xe,CompressedArrayTexture:Ap,CompressedCubeTexture:hp,CompressedTexture:pa,CompressedTextureLoader:Jp,ConeGeometry:xa,ConstantAlphaFactor:bh,ConstantColorFactor:Sh,Controls:Xg,CubeCamera:ou,CubeReflectionMapping:Nn,CubeRefractionMapping:Kn,CubeTexture:lr,CubeTextureLoader:Xp,CubeUVReflectionMapping:us,CubicBezierCurve:rl,CubicBezierCurve3:_u,CubicInterpolant:Qu,CullFaceBack:vc,CullFaceFront:hh,CullFaceFrontBack:xd,CullFaceNone:Ah,Curve:un,CurvePath:vu,CustomBlending:dh,CustomToneMapping:Nh,CylinderGeometry:ps,Cylindrical:Dg,Data3DTexture:ca,DataArrayTexture:cr,DataTexture:mn,DataTextureLoader:Kp,DataUtils:Nf,DecrementStencilOp:Fd,DecrementWrapStencilOp:Ud,DefaultLoadingManager:Gu,DepthFormat:yi,DepthStencilFormat:bi,DepthTexture:il,DetachedBindMode:kh,DirectionalLight:Yu,DirectionalLightHelper:kg,DiscreteInterpolant:ku,DodecahedronGeometry:_a,DoubleSide:pn,DstAlphaFactor:vh,DstColorFactor:yh,DynamicCopyUsage:Zd,DynamicDrawUsage:Wd,DynamicReadUsage:Xd,EdgesGeometry:Mu,EllipseCurve:ga,EqualCompare:Kh,EqualDepth:wo,EqualStencilFunc:kd,EquirectangularReflectionMapping:Gs,EquirectangularRefractionMapping:zs,Euler:jt,EventDispatcher:En,ExtrudeGeometry:va,FileLoader:Qn,Float16BufferAttribute:Vf,Float32BufferAttribute:Be,FloatType:Wt,Fog:ua,FogExp2:ha,FramebufferTexture:lp,FrontSide:Un,Frustum:Ar,GLBufferAttribute:Sg,GLSL1:$d,GLSL3:Tc,GreaterCompare:qh,GreaterDepth:_o,GreaterEqualCompare:jh,GreaterEqualDepth:xo,GreaterEqualStencilFunc:Vd,GreaterStencilFunc:Gd,GridHelper:Og,Group:ss,HalfFloatType:ds,HemisphereLight:zu,HemisphereLightHelper:Ng,IcosahedronGeometry:Ma,ImageBitmapLoader:ng,ImageLoader:rr,ImageUtils:nu,IncrementStencilOp:Rd,IncrementWrapStencilOp:Ld,InstancedBufferAttribute:hs,InstancedBufferGeometry:Zu,InstancedInterleavedBuffer:Cg,InstancedMesh:du,Int16BufferAttribute:Gf,Int32BufferAttribute:zf,Int8BufferAttribute:Qf,IntType:ea,InterleavedBuffer:da,InterleavedBufferAttribute:Ii,Interpolant:fr,InterpolateDiscrete:Ys,InterpolateLinear:Xo,InterpolateSmooth:lo,InvertStencilOp:Nd,KeepStencilOp:gi,KeyframeTrack:dn,LOD:hu,LatheGeometry:hr,Layers:la,LessCompare:Xh,LessDepth:mo,LessEqualCompare:qc,LessEqualDepth:Si,LessEqualStencilFunc:Hd,LessStencilFunc:Qd,Light:ei,LightProbe:qu,Line:qn,Line3:Pg,LineBasicMaterial:Qt,LineCurve:ol,LineCurve3:Eu,LineDashedMaterial:Uu,LineLoop:pu,LineSegments:vn,LinearFilter:xt,LinearInterpolant:fl,LinearMipMapLinearFilter:yd,LinearMipMapNearestFilter:Md,LinearMipmapLinearFilter:gn,LinearMipmapNearestFilter:Rs,LinearSRGBColorSpace:Di,LinearToneMapping:Rh,LinearTransfer:Xs,Loader:Jt,LoaderUtils:Rc,LoadingManager:gl,LoopOnce:Hh,LoopPingPong:zh,LoopRepeat:Gh,LuminanceAlphaFormat:Yc,LuminanceFormat:Wc,MOUSE:md,Material:It,MaterialLoader:Ia,MathUtils:wf,Matrix2:vl,Matrix3:Qe,Matrix4:Fe,MaxEquation:mh,Mesh:wt,MeshBasicMaterial:jn,MeshDepthMaterial:hl,MeshDistanceMaterial:ul,MeshLambertMaterial:Fu,MeshMatcapMaterial:Lu,MeshNormalMaterial:Ru,MeshPhongMaterial:Iu,MeshPhysicalMaterial:Du,MeshStandardMaterial:Al,MeshToonMaterial:Pu,MinEquation:gh,MirroredRepeatWrapping:Ws,MixOperation:Ih,MultiplyBlending:Bc,MultiplyOperation:or,NearestFilter:Bt,NearestMipMapLinearFilter:vd,NearestMipMapNearestFilter:Ed,NearestMipmapLinearFilter:ns,NearestMipmapNearestFilter:Qc,NeutralToneMapping:Qh,NeverCompare:Jh,NeverDepth:po,NeverStencilFunc:Od,NoBlending:Rn,NoColorSpace:Dn,NoToneMapping:Fn,NormalAnimationBlendMode:oa,NormalBlending:Mi,NotEqualCompare:Zh,NotEqualDepth:Eo,NotEqualStencilFunc:zd,NumberKeyframeTrack:nr,Object3D:$e,ObjectLoader:eg,ObjectSpaceNormalMap:Yh,OctahedronGeometry:ur,OneFactor:xh,OneMinusConstantAlphaFactor:Dh,OneMinusConstantColorFactor:Th,OneMinusDstAlphaFactor:Mh,OneMinusDstColorFactor:Bh,OneMinusSrcAlphaFactor:fo,OneMinusSrcColorFactor:Eh,OrthographicCamera:Da,PCFShadowMap:Oc,PCFSoftShadowMap:uh,PMREMGenerator:Uc,Path:js,PerspectiveCamera:yt,Plane:Jn,PlaneGeometry:gs,PlaneHelper:Vg,PointLight:Wu,PointLightHelper:Lg,Points:gu,PointsMaterial:nl,PolarGridHelper:Qg,PolyhedronGeometry:$n,PositionalAudio:cg,PropertyBinding:Ze,PropertyMixer:nd,QuadraticBezierCurve:al,QuadraticBezierCurve3:cl,Quaternion:Yt,QuaternionKeyframeTrack:pr,QuaternionLinearInterpolant:Hu,RED_GREEN_RGTC2_Format:Yo,RED_RGTC1_Format:Xc,REVISION:jo,RGBADepthPacking:Wh,RGBAFormat:Ut,RGBAIntegerFormat:ra,RGBA_ASTC_10x10_Format:ko,RGBA_ASTC_10x5_Format:No,RGBA_ASTC_10x6_Format:Oo,RGBA_ASTC_10x8_Format:Qo,RGBA_ASTC_12x10_Format:Ho,RGBA_ASTC_12x12_Format:Go,RGBA_ASTC_4x4_Format:bo,RGBA_ASTC_5x4_Format:Do,RGBA_ASTC_5x5_Format:Io,RGBA_ASTC_6x5_Format:Po,RGBA_ASTC_6x6_Format:Ro,RGBA_ASTC_8x5_Format:Fo,RGBA_ASTC_8x6_Format:Lo,RGBA_ASTC_8x8_Format:Uo,RGBA_BPTC_Format:Os,RGBA_ETC2_EAC_Format:To,RGBA_PVRTC_2BPPV1_Format:Bo,RGBA_PVRTC_4BPPV1_Format:yo,RGBA_S3TC_DXT1_Format:Ls,RGBA_S3TC_DXT3_Format:Us,RGBA_S3TC_DXT5_Format:Ns,RGBDepthPacking:bd,RGBFormat:Vc,RGBIntegerFormat:Bd,RGB_BPTC_SIGNED_Format:zo,RGB_BPTC_UNSIGNED_Format:Vo,RGB_ETC1_Format:Co,RGB_ETC2_Format:So,RGB_PVRTC_2BPPV1_Format:Mo,RGB_PVRTC_4BPPV1_Format:vo,RGB_S3TC_DXT1_Format:Fs,RGDepthPacking:Dd,RGFormat:Jc,RGIntegerFormat:sa,RawShaderMaterial:bu,Ray:fs,Raycaster:Tg,RectAreaLight:Xu,RedFormat:ia,RedIntegerFormat:ar,ReinhardToneMapping:Fh,RenderTarget:aa,RenderTarget3D:vg,RenderTargetArray:Mg,RepeatWrapping:Vs,ReplaceStencilOp:Pd,ReverseSubtractEquation:ph,RingGeometry:ya,SIGNED_RED_GREEN_RGTC2_Format:Jo,SIGNED_RED_RGTC1_Format:Wo,SRGBColorSpace:zt,SRGBTransfer:at,Scene:cu,ShaderChunk:Ve,ShaderLib:ln,ShaderMaterial:hn,ShadowMaterial:Tu,Shape:Ci,ShapeGeometry:Ba,ShapePath:Jg,ShapeUtils:wn,ShortType:Hc,Skeleton:fa,SkeletonHelper:Fg,SkinnedMesh:uu,Source:Ei,Sphere:Dt,SphereGeometry:dr,Spherical:bg,SphericalHarmonics3:Ku,SplineCurve:ll,SpotLight:Vu,SpotLightHelper:Rg,Sprite:Au,SpriteMaterial:el,SrcAlphaFactor:uo,SrcAlphaSaturateFactor:Ch,SrcColorFactor:_h,StaticCopyUsage:qd,StaticDrawUsage:Ks,StaticReadUsage:Jd,StereoCamera:sg,StreamCopyUsage:jd,StreamDrawUsage:Yd,StreamReadUsage:Kd,StringKeyframeTrack:Li,SubtractEquation:fh,SubtractiveBlending:yc,TOUCH:wd,TangentSpaceNormalMap:Zn,TetrahedronGeometry:Ca,Texture:ft,TextureLoader:qp,TextureUtils:$g,TimestampQuery:ef,TorusGeometry:Sa,TorusKnotGeometry:Ta,Triangle:Vt,TriangleFanDrawMode:Td,TriangleStripDrawMode:Sd,TrianglesDrawMode:Cd,TubeGeometry:ba,UVMapping:$o,Uint16BufferAttribute:jc,Uint32BufferAttribute:$c,Uint8BufferAttribute:kf,Uint8ClampedBufferAttribute:Hf,Uniform:El,UniformsGroup:Bg,UniformsLib:ce,UniformsUtils:ru,UnsignedByteType:xn,UnsignedInt248Type:Ti,UnsignedInt5999Type:Gc,UnsignedIntType:On,UnsignedShort4444Type:ta,UnsignedShort5551Type:na,UnsignedShortType:cs,VSMShadowMap:fn,Vector2:q,Vector3:S,Vector4:je,VectorKeyframeTrack:ir,VideoFrameTexture:cp,VideoTexture:mu,WebGL3DRenderTarget:Sf,WebGLArrayRenderTarget:Cf,WebGLCoordinateSystem:An,WebGLCubeRenderTarget:au,WebGLRenderTarget:_n,WebGLRenderer:R_,WebGLUtils:Ad,WebGPUCoordinateSystem:qs,WebXRController:Ao,WireframeGeometry:Su,WrapAroundEnding:Js,ZeroCurvatureEnding:xi,ZeroFactor:wh,ZeroSlopeEnding:_i,ZeroStencilOp:Id,createCanvasElement:tu},Symbol.toStringTag,{value:"Module"}));function V_(r,e=!1){const t=r[0].index!==null,n=new Set(Object.keys(r[0].attributes)),i=new Set(Object.keys(r[0].morphAttributes)),s={},o={},a=r[0].morphTargetsRelative,c=new ke;let l=0;for(let A=0;A<r.length;++A){const h=r[A];let u=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+A+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const d in h.attributes){if(!n.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+A+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;s[d]===void 0&&(s[d]=[]),s[d].push(h.attributes[d]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+A+". Make sure all geometries have the same number of attributes."),null;if(a!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+A+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const d in h.morphAttributes){if(!i.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+A+".  .morphAttributes must be consistent throughout all geometries."),null;o[d]===void 0&&(o[d]=[]),o[d].push(h.morphAttributes[d])}if(e){let d;if(t)d=h.index.count;else if(h.attributes.position!==void 0)d=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+A+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,d,A),l+=d}}if(t){let A=0;const h=[];for(let u=0;u<r.length;++u){const d=r[u].index;for(let p=0;p<d.count;++p)h.push(d.getX(p)+A);A+=r[u].attributes.position.count}c.setIndex(h)}for(const A in s){const h=ch(s[A]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+A+" attribute."),null;c.setAttribute(A,h)}for(const A in o){const h=o[A][0].length;if(h===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[A]=[];for(let u=0;u<h;++u){const d=[];for(let m=0;m<o[A].length;++m)d.push(o[A][m][u]);const p=ch(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+A+" morphAttribute."),null;c.morphAttributes[A].push(p)}}return c}function ch(r){let e,t,n,i=-1,s=0;for(let l=0;l<r.length;++l){const A=r[l];if(e===void 0&&(e=A.array.constructor),e!==A.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=A.itemSize),t!==A.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=A.normalized),n!==A.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=A.gpuType),i!==A.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=A.count*t}const o=new e(s),a=new tt(o,t,n);let c=0;for(let l=0;l<r.length;++l){const A=r[l];if(A.isInterleavedBufferAttribute){const h=c/t;for(let u=0,d=A.count;u<d;u++)for(let p=0;p<t;p++){const m=A.getComponent(u,p);a.setComponent(u+h,p,m)}}else o.set(A.array,c);c+=A.count*t}return i!==void 0&&(a.gpuType=i),a}function F_(r,e=Math.PI/3){const t=Math.cos(e),n=(1+1e-10)*100,i=[new S,new S,new S],s=new S,o=new S,a=new S,c=new S;function l(m){const g=~~(m.x*n),f=~~(m.y*n),_=~~(m.z*n);return`${g},${f},${_}`}const A=r.index?r.toNonIndexed():r,h=A.attributes.position,u={};for(let m=0,g=h.count/3;m<g;m++){const f=3*m,_=i[0].fromBufferAttribute(h,f+0),x=i[1].fromBufferAttribute(h,f+1),w=i[2].fromBufferAttribute(h,f+2);s.subVectors(w,x),o.subVectors(_,x);const D=new S().crossVectors(s,o).normalize();for(let B=0;B<3;B++){const b=i[B],I=l(b);I in u||(u[I]=[]),u[I].push(D)}}const d=new Float32Array(h.count*3),p=new tt(d,3,!1);for(let m=0,g=h.count/3;m<g;m++){const f=3*m,_=i[0].fromBufferAttribute(h,f+0),x=i[1].fromBufferAttribute(h,f+1),w=i[2].fromBufferAttribute(h,f+2);s.subVectors(w,x),o.subVectors(_,x),a.crossVectors(s,o).normalize();for(let D=0;D<3;D++){const B=i[D],b=l(B),I=u[b];c.set(0,0,0);for(let M=0,E=I.length;M<E;M++){const P=I[M];a.dot(P)>t&&c.add(P)}c.normalize(),p.setXYZ(f+D,c.x,c.y,c.z)}}return A.setAttribute("normal",p),A}const L_="QAWgLwAAAAByLycEAAA6LyIEiABoLwAAiACyLhYEwADgLgAAwAArLgoEiABYLgAAiADzLQUEAAAgLgAAAAArLgoEeP9YLgAAeP+yLhYEQP/gLgAAQP86LyIEeP9oLwAAeP/nLkUIAACvLjsIiAAqLiQIwACkLQwIiABtLQIIAACkLQwIeP8qLiQIQP+vLjsIeP8BLlQMAADKLUUMiABHLSIMwADELP8LiACOLPALAADELP8LeP9HLSIMQP/KLUUMeP/BLEoQAACMLDcQiAAMLAgQwACNK9oPiABYK8cPAACNK9oPeP8MLAgQQP+MLDcQeP8qKyEUAAD3KgkUiAB8Ks8TwAABKpYTiADOKX4TAAABKpYTeP98Ks8TQP/3KgkUeP8/KdAXAAAOKbQXiACYKHAXwAAjKCwXiADyJxAXAAAjKCwXeP+YKHAXQP8OKbQXeP8DJ1EbAADVJjEbiABmJuMawAD3JZUaiADJJXUaAAD3JZUaeP9mJuMaQP/VJjEbeP98JJ0eAABRJHkeiADpIyEewACBI8odiABVI6YdAACBI8odeP/pIyEeQP9RJHkeeP+tIa0hAACFIYUhiAAlISUhwADFIMUgiACeIJ4gAADFIMUgeP8lISUhQP+FIYUheP+dHnwkAAB5HlEkiAAhHukjwADKHYEjiACmHVUjAADKHYEjeP8hHukjQP95HlEkeP9RGwMnAAAxG9UmiADjGmYmwACVGvcliAB1GsklAACVGvcleP/jGmYmQP8xG9UmeP/QFz8pAAC0Fw4piABwF5gowAAsFyMoiAAQF/InAAAsFyMoeP9wF5goQP+0Fw4peP8hFCorAAAJFPcqiADPE3wqwACWEwEqiAB+E84pAACWEwEqeP/PE3wqQP8JFPcqeP9KEMEsAAA3EIwsiAAIEAwswADaD40riADHD1grAADaD40reP8IEAwsQP83EIwseP9UDAEuAABFDMotiAAiDEctwAD/C8QsiADwC44sAAD/C8QseP8iDEctQP9FDMoteP9FCOcuAAA7CK8uiAAkCCouwAAMCKQtiAACCG0tAAAMCKQteP8kCCouQP87CK8ueP8nBHIvAAAiBDoviAAWBLIuwAAKBCsuiAAFBPMtAAAKBCsueP8WBLIuQP8iBDoveP8AAKAvAAAAAGgviAAAAOAuwAAAAFguiAAAACAuAAAAAFgueP8AAOAuQP8AAGgveP/Z+3IvAADe+zoviADq+7IuwAD2+ysuiAD7+/MtAAD2+ysueP/q+7IuQP/e+zoveP+79+cuAADF968uiADc9youwAD096QtiAD+920tAAD096QteP/c9youQP/F968ueP+s8wEuAAC788otiADe80ctwAAB9MQsiAAQ9I4sAAAB9MQseP/e80ctQP+788oteP+278EsAADJ74wsiAD47wwswAAm8I0riAA58FgrAAAm8I0reP/47wwsQP/J74wseP/f6yorAAD36/cqiAAx7HwqwABq7AEqiACC7M4pAABq7AEqeP8x7HwqQP/36/cqeP8w6D8pAABM6A4piACQ6JgowADU6CMoiADw6PInAADU6CMoeP+Q6JgoQP9M6A4peP+v5AMnAADP5NUmiAAd5WYmwABr5fcliACL5cklAABr5fcleP8d5WYmQP/P5NUmeP9j4XwkAACH4VEkiADf4ekjwAA24oEjiABa4lUjAAA24oEjeP/f4ekjQP+H4VEkeP9T3q0hAAB73oUhiADb3iUhwAA738UgiABi354gAAA738UgeP/b3iUhQP973oUheP+E250eAACv23keiAAX3CEewAB/3ModiACr3KYdAAB/3ModeP8X3CEeQP+v23keeP/92FEbAAAr2TEbiACa2eMawAAJ2pUaiAA32nUaAAAJ2pUaeP+a2eMaQP8r2TEbeP/B1tAXAADy1rQXiABo13AXwADd1ywXiAAO2BAXAADd1ywXeP9o13AXQP/y1rQXeP/W1CEUAAAJ1QkUiACE1c8TwAD/1ZYTiAAy1n4TAAD/1ZYTeP+E1c8TQP8J1QkUeP8/00oQAAB00zcQiAD00wgQwABz1NoPiACo1McPAABz1NoPeP/00wgQQP900zcQeP//0VQMAAA20kUMiAC50iIMwAA80/8LiABy0/ALAAA80/8LeP+50iIMQP820kUMeP8Z0UUIAABR0TsIiADW0SQIwABc0gwIiACT0gIIAABc0gwIeP/W0SQIQP9R0TsIeP+O0CcEAADG0CIEiABO0RYEwADV0QoEiAAN0gUEAADV0QoEeP9O0RYEQP/G0CIEeP9g0AAAAACY0AAAiAAg0QAAwACo0QAAiADg0QAAAACo0QAAeP8g0QAAQP+Y0AAAeP+O0Nn7AADG0N77iABO0er7wADV0fb7iAAN0vv7AADV0fb7eP9O0er7QP/G0N77eP8Z0bv3AABR0cX3iADW0dz3wABc0vT3iACT0v73AABc0vT3eP/W0dz3QP9R0cX3eP//0azzAAA20rvziAC50t7zwAA80wH0iABy0xD0AAA80wH0eP+50t7zQP820rvzeP8/07bvAAB008nviAD00/jvwABz1CbwiACo1DnwAABz1CbweP/00/jvQP9008nveP/W1N/rAAAJ1ffriACE1THswAD/1WrsiAAy1oLsAAD/1WrseP+E1THsQP8J1ffreP/B1jDoAADy1kzoiABo15DowADd19ToiAAO2PDoAADd19ToeP9o15DoQP/y1kzoeP/92K/kAAAr2c/kiACa2R3lwAAJ2mvliAA32ovlAAAJ2mvleP+a2R3lQP8r2c/keP+E22PhAACv24fhiAAX3N/hwAB/3DbiiACr3FriAAB/3DbieP8X3N/hQP+v24fheP9T3lPeAAB73nveiADb3tvewAA73zvfiABi32LfAAA73zvfeP/b3tveQP973nveeP9j4YTbAACH4a/biADf4RfcwAA24n/ciABa4qvcAAA24n/ceP/f4RfcQP+H4a/beP+v5P3YAADP5CvZiAAd5ZrZwABr5QnaiACL5TfaAABr5QnaeP8d5ZrZQP/P5CvZeP8w6MHWAABM6PLWiACQ6GjXwADU6N3XiADw6A7YAADU6N3XeP+Q6GjXQP9M6PLWeP/f69bUAAD36wnViAAx7ITVwABq7P/ViACC7DLWAABq7P/VeP8x7ITVQP/36wnVeP+27z/TAADJ73TTiAD47/TTwAAm8HPUiAA58KjUAAAm8HPUeP/47/TTQP/J73TTeP+s8//RAAC78zbSiADe87nSwAAB9DzTiAAQ9HLTAAAB9DzTeP/e87nSQP+78zbSeP+79xnRAADF91HRiADc99bRwAD091zSiAD+95PSAAD091zSeP/c99bRQP/F91HReP/Z+47QAADe+8bQiADq+07RwAD2+9XRiAD7+w3SAAD2+9XReP/q+07RQP/e+8bQeP8AAGDQAAAAAJjQiAAAACDRwAAAAKjRiAAAAODRAAAAAKjReP8AACDRQP8AAJjQeP8nBI7QAAAiBMbQiAAWBE7RwAAKBNXRiAAFBA3SAAAKBNXReP8WBE7RQP8iBMbQeP9FCBnRAAA7CFHRiAAkCNbRwAAMCFzSiAACCJPSAAAMCFzSeP8kCNbRQP87CFHReP9UDP/RAABFDDbSiAAiDLnSwAD/CzzTiADwC3LTAAD/CzzTeP8iDLnSQP9FDDbSeP9KED/TAAA3EHTTiAAIEPTTwADaD3PUiADHD6jUAADaD3PUeP8IEPTTQP83EHTTeP8hFNbUAAAJFAnViADPE4TVwACWE//ViAB+EzLWAACWE//VeP/PE4TVQP8JFAnVeP/QF8HWAAC0F/LWiABwF2jXwAAsF93XiAAQFw7YAAAsF93XeP9wF2jXQP+0F/LWeP9RG/3YAAAxGyvZiADjGprZwACVGgnaiAB1GjfaAACVGgnaeP/jGprZQP8xGyvZeP+dHoTbAAB5Hq/biAAhHhfcwADKHX/ciACmHavcAADKHX/ceP8hHhfcQP95Hq/beP+tIVPeAACFIXveiAAlIdvewADFIDvfiACeIGLfAADFIDvfeP8lIdveQP+FIXveeP98JGPhAABRJIfhiADpI9/hwACBIzbiiABVI1riAACBIzbieP/pI9/hQP9RJIfheP8DJ6/kAADVJs/kiABmJh3lwAD3JWvliADJJYvlAAD3JWvleP9mJh3lQP/VJs/keP8/KTDoAAAOKUzoiACYKJDowAAjKNToiADyJ/DoAAAjKNToeP+YKJDoQP8OKUzoeP8qK9/rAAD3KvfriAB8KjHswAABKmrsiADOKYLsAAABKmrseP98KjHsQP/3KvfreP/BLLbvAACMLMnviAAMLPjvwACNKybwiABYKznwAACNKybweP8MLPjvQP+MLMnveP8BLqzzAADKLbvziABHLd7zwADELAH0iACOLBD0AADELAH0eP9HLd7zQP/KLbvzeP/nLrv3AACvLsX3iAAqLtz3wACkLfT3iABtLf73AACkLfT3eP8qLtz3QP+vLsX3eP9yL9n7AAA6L977iACyLur7wAArLvb7iADzLfv7AAArLvb7eP+yLur7QP86L977eP+0MHL6EP+0MHL68AAMLXL68AAMLXL6EP84MQoFEP84MQoF8AA4Mfb68AA4Mfb6EP+0MAoFdAEMLQoFdAEMLfb6dAG0MPb6dAGILPb6EP+ILPb68ACILAoF8ACILAoFEP8MLY4FEP8MLY4F8AC0MI4F8AC0MI4FEP8MLfb6jP4MLQoFjP60MPb6jP60MAoFjP7aMQ7+kADaMQ7+cAK2Lg7+cAK2Lg7+kABqMmIBkABqMmIBcAJqMp7+cAJqMp7+kADaMWIBAAO2LmIBAAO2Lp7+AAPaMZ7+AAMmLp7+kAAmLp7+cAImLmIBcAImLmIBkAC2LvIBkAC2LvIBcALaMfIBcALaMfIBkAC2Lp7+AAC2LmIBAADaMZ7+AADaMWIBAACTL/8GEP+TL/8G8ADbLYkG8ADbLYkGEP9VLV0REP9VLV0R8ADxL6EH8ADxL6EHEP/VLDsRdAEdK8UQdAG5LQkHdAFxL38HdAE5LecGEP85LecG8ACdKqMQ8ACdKqMQEP/7KkQREP/7KkQR8ACzLLoR8ACzLLoREP+5LQkHjP4dK8UQjP5xL38HjP7VLDsRjP4lLBMTEP8lLBMT8ACaKi8S8ACaKi8SEP9LJ4EcEP9LJ4Ec8ABVLMcT8ABVLMcTEP/ZJj8cdAFOJVsbdAFYKqESdAHjK4UTdAHmKV8SEP/mKV8S8ADcJBkb8ADcJBkbEP8MJc0bEP8MJc0b8ACXJrEc8ACXJrEcEP9YKqESjP5OJVsbjP7jK4UTjP7ZJj8cjP5eJoMeEP9eJoMe8ADII+0b8ADII+0bEP89H14mEP89H14m8ABeJj0f8ABeJj0fEP/gHgAmdAFKHGsjdAFrI0ocdAEAJuAedAENI+0bEP8NI+0b8ADtGw0j8ADtGw0jEP/tG8gjEP/tG8gj8ACDHl4m8ACDHl4mEP9rI0ocjP5KHGsjjP4AJuAejP7gHgAmjP6gJOAhkACgJOAhcAJoIqcfcAJoIqcfkACsIqAkkACsIqAkcAKgJKwicAKgJKwikABGIjokAAMNIAIiAAMCIg0gAAM6JEYiAAOcIacfkACcIacfcAKnH5whcAKnH5whkACnH2gikACnH2gicALgIaAkcALgIaAkkAACIg0gAAANIAIiAAA6JEYiAABGIjokAACxHJcmEP+xHJcm8ADNGwwl8ADNGwwlEP/HE1UsEP/HE1Us8ACBHEsn8ACBHEsnEP+FE+MrdAGhElgqdAFbG04ldAE/HNkmdAEZG9wkEP8ZG9wk8ABfEuYp8ABfEuYpEP8vEpoqEP8vEpoq8AATEyUs8AATEyUsEP9bG04ljP6hElgqjP4/HNkmjP6FE+MrjP66EbMsEP+6EbMs8ABEEfsq8ABEEfsqEP+hB/EvEP+hB/Ev8ABdEVUt8ABdEVUtEP9/B3EvdAEJB7ktdAHFEB0rdAE7EdUsdAGjEJ0qEP+jEJ0q8ADnBjkt8ADnBjktEP+JBtstEP+JBtst8AD/BpMv8AD/BpMvEP/FEB0rjP4JB7ktjP47EdUsjP5/B3EvjP6OBbQwEP+OBbQw8ACOBQwt8ACOBQwtEP/2+jgxEP/2+jgx8AAKBTgx8AAKBTgxEP/2+rQwdAH2+gwtdAEKBQwtdAEKBbQwdAEKBYgsEP8KBYgs8AD2+ogs8AD2+ogsEP9y+gwtEP9y+gwt8ABy+rQw8ABy+rQwEP8KBQwtjP72+gwtjP4KBbQwjP72+rQwjP7yAdoxkADyAdoxcALyAbYucALyAbYukACe/moykACe/moycAJiAWoycAJiAWoykACe/toxAAOe/rYuAANiAbYuAANiAdoxAANiASYukABiASYucAKe/iYucAKe/iYukAAO/rYukAAO/rYucAIO/toxcAIO/toxkABiAbYuAACe/rYuAABiAdoxAACe/toxAAAB+ZMvEP8B+ZMv8AB3+dst8AB3+dstEP+j7lUtEP+j7lUt8ABf+PEv8ABf+PEvEP/F7tUsdAE77x0rdAH3+LktdAGB+HEvdAEZ+TktEP8Z+Tkt8ABd750q8ABd750qEP+87vsqEP+87vsq8ABG7rMs8ABG7rMsEP/3+LktjP477x0rjP6B+HEvjP7F7tUsjP7t7CUsEP/t7CUs8ADR7Zoq8ADR7ZoqEP9/40snEP9/40sn8AA57FUs8AA57FUsEP/B49kmdAGl5E4ldAFf7VgqdAF77OMrdAGh7eYpEP+h7eYp8ADn5Nwk8ADn5NwkEP8z5AwlEP8z5Awl8ABP45cm8ABP45cmEP9f7VgqjP6l5E4ljP577OMrjP7B49kmjP594V4mEP994V4m8AAT5Mgj8AAT5MgjEP+i2T0fEP+i2T0f8ADD4F4m8ADD4F4mEP8A2uAedAGV3EocdAG242sjdAEg4QAmdAET5A0jEP8T5A0j8ADz3O0b8ADz3O0bEP843O0bEP843O0b8ACi2YMe8ACi2YMeEP+242sjjP6V3EocjP4g4QAmjP4A2uAejP4g3qAkkAAg3qAkcAJZ4GgicAJZ4GgikABg26wikABg26wicAJU3aAkcAJU3aAkkADG20YiAAP+3Q0gAAPz3wIiAAO63TokAANZ4JwhkABZ4JwhcAJk3qcfcAJk3qcfkACY3acfkACY3acfcAJg2+AhcAJg2+AhkADz3wIiAAD+3Q0gAAC63TokAADG20YiAABp2bEcEP9p2bEc8AD02s0b8AD02s0bEP+r08cTEP+r08cT8AC12IEc8AC12IEcEP8d1IUTdAGo1aESdAGy2lsbdAEn2T8cdAEk2xkbEP8k2xkb8AAa1l8S8AAa1l8SEP9m1S8SEP9m1S8S8ADb0xMT8ADb0xMTEP+y2lsbjP6o1aESjP4n2T8cjP4d1IUTjP5N07oREP9N07oR8AAF1UQR8AAF1UQREP8P0KEHEP8P0KEH8ACr0l0R8ACr0l0REP+P0H8HdAFH0gkHdAHj1MUQdAEr0zsRdAFj1aMQEP9j1aMQ8ADH0ucG8ADH0ucGEP8l0okGEP8l0okG8ABt0P8G8ABt0P8GEP/j1MUQjP5H0gkHjP4r0zsRjP6P0H8HjP5Mz44FEP9Mz44F8AD00o4F8AD00o4FEP/Izvb6EP/Izvb68ADIzgoF8ADIzgoFEP9Mz/b6dAH00vb6dAH00goFdAFMzwoFdAF40woFEP940woF8AB40/b68AB40/b6EP/00nL6EP/00nL68ABMz3L68ABMz3L6EP/00goFjP700vb6jP5MzwoFjP5Mz/b6jP4mzvIBkAAmzvIBcAJK0fIBcAJK0fIBkACWzZ7+kACWzZ7+cAKWzWIBcAKWzWIBkAAmzp7+AANK0Z7+AANK0WIBAAMmzmIBAAPa0WIBkADa0WIBcALa0Z7+cALa0Z7+kABK0Q7+kABK0Q7+cAImzg7+cAImzg7+kABK0WIBAABK0Z7+AAAmzmIBAAAmzp7+AABt0AH5EP9t0AH58AAl0nf58AAl0nf5EP+r0qPuEP+r0qPu8AAP0F/48AAP0F/4EP8r08XudAHj1DvvdAFH0vf4dAGP0IH4dAHH0hn5EP/H0hn58ABj1V3v8ABj1V3vEP8F1bzuEP8F1bzu8ABN00bu8ABN00buEP9H0vf4jP7j1DvvjP6P0IH4jP4r08XujP7b0+3sEP/b0+3s8ABm1dHt8ABm1dHtEP+12H/jEP+12H/j8ACr0zns8ACr0znsEP8n2cHjdAGy2qXkdAGo1V/tdAEd1HvsdAEa1qHtEP8a1qHt8AAk2+fk8AAk2+fkEP/02jPkEP/02jPk8ABp2U/j8ABp2U/jEP+o1V/tjP6y2qXkjP4d1HvsjP4n2cHjjP6i2X3hEP+i2X3h8AA43BPk8AA43BPkEP/D4KLZEP/D4KLZ8ACi2cPg8ACi2cPgEP8g4QDadAG245XcdAGV3LbjdAEA2iDhdAHz3BPkEP/z3BPk8AAT5PPc8AAT5PPcEP8T5DjcEP8T5Djc8AB94aLZ8AB94aLZEP+V3LbjjP6245XcjP4A2iDhjP4g4QDajP5g2yDekABg2yDecAKY3VngcAKY3VngkABU3WDbkABU3WDbcAJg21TdcAJg21TdkAC63cbbAAPz3/7dAAP+3fPfAAPG27rdAANk3lngkABk3lngcAJZ4GTecAJZ4GTekABZ4JjdkABZ4JjdcAIg3mDbcAIg3mDbkAD+3fPfAADz3/7dAADG27rdAAC63cbbAABP42nZEP9P42nZ8AAz5PTa8AAz5PTaEP857KvTEP857KvT8AB/47XY8AB/47XYEP977B3UdAFf7ajVdAGl5LLadAHB4yfZdAHn5CTbEP/n5CTb8ACh7RrW8ACh7RrWEP/R7WbVEP/R7WbV8ADt7NvT8ADt7NvTEP+l5LLajP5f7ajVjP7B4yfZjP577B3UjP5G7k3TEP9G7k3T8AC87gXV8AC87gXVEP9f+A/QEP9f+A/Q8ACj7qvS8ACj7qvSEP+B+I/QdAH3+EfSdAE77+PUdAHF7ivTdAFd72PVEP9d72PV8AAZ+cfS8AAZ+cfSEP93+SXSEP93+SXS8AAB+W3Q8AAB+W3QEP877+PUjP73+EfSjP7F7ivTjP6B+I/QjP5y+kzPEP9y+kzP8ABy+vTS8ABy+vTSEP8KBcjOEP8KBcjO8AD2+sjO8AD2+sjOEP8KBUzPdAEKBfTSdAH2+vTSdAH2+kzPdAH2+njTEP/2+njT8AAKBXjT8AAKBXjTEP+OBfTSEP+OBfTS8ACOBUzP8ACOBUzPEP/2+vTSjP4KBfTSjP72+kzPjP4KBUzPjP4O/ibOkAAO/ibOcAIO/krRcAIO/krRkABiAZbNkABiAZbNcAKe/pbNcAKe/pbNkABiASbOAANiAUrRAAOe/krRAAOe/ibOAAOe/trRkACe/trRcAJiAdrRcAJiAdrRkADyAUrRkADyAUrRcALyASbOcALyASbOkACe/krRAABiAUrRAACe/ibOAABiASbOAAD/Bm3QEP//Bm3Q8ACJBiXS8ACJBiXSEP9dEavSEP9dEavS8AChBw/Q8AChBw/QEP87ESvTdAHFEOPUdAEJB0fSdAF/B4/QdAHnBsfSEP/nBsfS8ACjEGPV8ACjEGPVEP9EEQXVEP9EEQXV8AC6EU3T8AC6EU3TEP8JB0fSjP7FEOPUjP5/B4/QjP47ESvTjP4TE9vTEP8TE9vT8AAvEmbV8AAvEmbVEP+BHLXYEP+BHLXY8ADHE6vT8ADHE6vTEP8/HCfZdAFbG7LadAGhEqjVdAGFEx3UdAFfEhrWEP9fEhrW8AAZGyTb8AAZGyTbEP/NG/TaEP/NG/Ta8ACxHGnZ8ACxHGnZEP+hEqjVjP5bG7LajP6FEx3UjP4/HCfZjP6DHqLZEP+DHqLZ8ADtGzjc8ADtGzjcEP9eJsPgEP9eJsPg8AA9H6LZ8AA9H6LZEP8AJiDhdAFrI7bjdAFKHJXcdAHgHgDadAHtG/PcEP/tG/Pc8AANIxPk8AANIxPkEP/IIxPkEP/IIxPk8ABeJn3h8ABeJn3hEP9KHJXcjP5rI7bjjP7gHgDajP4AJiDhjP7gIWDbkADgIWDbcAKnH5jdcAKnH5jdkACgJFTdkACgJFTdcAKsImDbcAKsImDbkAA6JLrdAAMCIvPfAAMNIP7dAANGIsbbAAOnH2TekACnH2TecAKcIVngcAKcIVngkABoIlngkABoIlngcAKgJCDecAKgJCDekAANIP7dAAACIvPfAABGIsbbAAA6JLrdAACXJk/jEP+XJk/j8AAMJTPk8AAMJTPkEP9VLDnsEP9VLDns8ABLJ3/j8ABLJ3/jEP/jK3vsdAFYKl/tdAFOJaXkdAHZJsHjdAHcJOfkEP/cJOfk8ADmKaHt8ADmKaHtEP+aKtHtEP+aKtHt8AAlLO3s8AAlLO3sEP9OJaXkjP5YKl/tjP7ZJsHjjP7jK3vsjP6zLEbuEP+zLEbu8AD7Krzu8AD7KrzuEP/xL1/4EP/xL1/48ABVLaPu8ABVLaPuEP9xL4H4dAG5Lff4dAEdKzvvdAHVLMXudAGeKl3vEP+eKl3v8AA5LRn58AA5LRn5EP/bLXf5EP/bLXf58ACTLwH58ACTLwH5EP8dKzvvjP65Lff4jP7VLMXujP5xL4H4jP4AAAEAAgAAAAIAAwADAAIABAADAAQABQAFAAQABgAFAAYABwAHAAYACAAHAAgACQAJAAgACgAJAAoACwALAAoADAALAAwADQANAAwADgANAA4ADwAPAA4AAQAPAAEAAAABABAAEQABABEAAgACABEAEgACABIABAAEABIAEwAEABMABgAGABMAFAAGABQACAAIABQAFQAIABUACgAKABUAFgAKABYADAAMABYAFwAMABcADgAOABcAEAAOABAAAQAQABgAGQAQABkAEQARABkAGgARABoAEgASABoAGwASABsAEwATABsAHAATABwAFAAUABwAHQAUAB0AFQAVAB0AHgAVAB4AFgAWAB4AHwAWAB8AFwAXAB8AGAAXABgAEAAYACAAIQAYACEAGQAZACEAIgAZACIAGgAaACIAIwAaACMAGwAbACMAJAAbACQAHAAcACQAJQAcACUAHQAdACUAJgAdACYAHgAeACYAJwAeACcAHwAfACcAIAAfACAAGAAgACgAKQAgACkAIQAhACkAKgAhACoAIgAiACoAKwAiACsAIwAjACsALAAjACwAJAAkACwALQAkAC0AJQAlAC0ALgAlAC4AJgAmAC4ALwAmAC8AJwAnAC8AKAAnACgAIAAoADAAMQAoADEAKQApADEAMgApADIAKgAqADIAMwAqADMAKwArADMANAArADQALAAsADQANQAsADUALQAtADUANgAtADYALgAuADYANwAuADcALwAvADcAMAAvADAAKAAwADgAOQAwADkAMQAxADkAOgAxADoAMgAyADoAOwAyADsAMwAzADsAPAAzADwANAA0ADwAPQA0AD0ANQA1AD0APgA1AD4ANgA2AD4APwA2AD8ANwA3AD8AOAA3ADgAMAA4AEAAQQA4AEEAOQA5AEEAQgA5AEIAOgA6AEIAQwA6AEMAOwA7AEMARAA7AEQAPAA8AEQARQA8AEUAPQA9AEUARgA9AEYAPgA+AEYARwA+AEcAPwA/AEcAQAA/AEAAOABAAEgASQBAAEkAQQBBAEkASgBBAEoAQgBCAEoASwBCAEsAQwBDAEsATABDAEwARABEAEwATQBEAE0ARQBFAE0ATgBFAE4ARgBGAE4ATwBGAE8ARwBHAE8ASABHAEgAQABIAFAAUQBIAFEASQBJAFEAUgBJAFIASgBKAFIAUwBKAFMASwBLAFMAVABLAFQATABMAFQAVQBMAFUATQBNAFUAVgBNAFYATgBOAFYAVwBOAFcATwBPAFcAUABPAFAASABQAFgAWQBQAFkAUQBRAFkAWgBRAFoAUgBSAFoAWwBSAFsAUwBTAFsAXABTAFwAVABUAFwAXQBUAF0AVQBVAF0AXgBVAF4AVgBWAF4AXwBWAF8AVwBXAF8AWABXAFgAUABYAGAAYQBYAGEAWQBZAGEAYgBZAGIAWgBaAGIAYwBaAGMAWwBbAGMAZABbAGQAXABcAGQAZQBcAGUAXQBdAGUAZgBdAGYAXgBeAGYAZwBeAGcAXwBfAGcAYABfAGAAWABgAGgAaQBgAGkAYQBhAGkAagBhAGoAYgBiAGoAawBiAGsAYwBjAGsAbABjAGwAZABkAGwAbQBkAG0AZQBlAG0AbgBlAG4AZgBmAG4AbwBmAG8AZwBnAG8AaABnAGgAYABoAHAAcQBoAHEAaQBpAHEAcgBpAHIAagBqAHIAcwBqAHMAawBrAHMAdABrAHQAbABsAHQAdQBsAHUAbQBtAHUAdgBtAHYAbgBuAHYAdwBuAHcAbwBvAHcAcABvAHAAaABwAHgAeQBwAHkAcQBxAHkAegBxAHoAcgByAHoAewByAHsAcwBzAHsAfABzAHwAdAB0AHwAfQB0AH0AdQB1AH0AfgB1AH4AdgB2AH4AfwB2AH8AdwB3AH8AeAB3AHgAcAB4AIAAgQB4AIEAeQB5AIEAggB5AIIAegB6AIIAgwB6AIMAewB7AIMAhAB7AIQAfAB8AIQAhQB8AIUAfQB9AIUAhgB9AIYAfgB+AIYAhwB+AIcAfwB/AIcAgAB/AIAAeACAAIgAiQCAAIkAgQCBAIkAigCBAIoAggCCAIoAiwCCAIsAgwCDAIsAjACDAIwAhACEAIwAjQCEAI0AhQCFAI0AjgCFAI4AhgCGAI4AjwCGAI8AhwCHAI8AiACHAIgAgACIAJAAkQCIAJEAiQCJAJEAkgCJAJIAigCKAJIAkwCKAJMAiwCLAJMAlACLAJQAjACMAJQAlQCMAJUAjQCNAJUAlgCNAJYAjgCOAJYAlwCOAJcAjwCPAJcAkACPAJAAiACQAJgAmQCQAJkAkQCRAJkAmgCRAJoAkgCSAJoAmwCSAJsAkwCTAJsAnACTAJwAlACUAJwAnQCUAJ0AlQCVAJ0AngCVAJ4AlgCWAJ4AnwCWAJ8AlwCXAJ8AmACXAJgAkACYAKAAoQCYAKEAmQCZAKEAogCZAKIAmgCaAKIAowCaAKMAmwCbAKMApACbAKQAnACcAKQApQCcAKUAnQCdAKUApgCdAKYAngCeAKYApwCeAKcAnwCfAKcAoACfAKAAmACgAKgAqQCgAKkAoQChAKkAqgChAKoAogCiAKoAqwCiAKsAowCjAKsArACjAKwApACkAKwArQCkAK0ApQClAK0ArgClAK4ApgCmAK4ArwCmAK8ApwCnAK8AqACnAKgAoACoALAAsQCoALEAqQCpALEAsgCpALIAqgCqALIAswCqALMAqwCrALMAtACrALQArACsALQAtQCsALUArQCtALUAtgCtALYArgCuALYAtwCuALcArwCvALcAsACvALAAqACwALgAuQCwALkAsQCxALkAugCxALoAsgCyALoAuwCyALsAswCzALsAvACzALwAtAC0ALwAvQC0AL0AtQC1AL0AvgC1AL4AtgC2AL4AvwC2AL8AtwC3AL8AuAC3ALgAsAC4AMAAwQC4AMEAuQC5AMEAwgC5AMIAugC6AMIAwwC6AMMAuwC7AMMAxAC7AMQAvAC8AMQAxQC8AMUAvQC9AMUAxgC9AMYAvgC+AMYAxwC+AMcAvwC/AMcAwAC/AMAAuADAAMgAyQDAAMkAwQDBAMkAygDBAMoAwgDCAMoAywDCAMsAwwDDAMsAzADDAMwAxADEAMwAzQDEAM0AxQDFAM0AzgDFAM4AxgDGAM4AzwDGAM8AxwDHAM8AyADHAMgAwADIANAA0QDIANEAyQDJANEA0gDJANIAygDKANIA0wDKANMAywDLANMA1ADLANQAzADMANQA1QDMANUAzQDNANUA1gDNANYAzgDOANYA1wDOANcAzwDPANcA0ADPANAAyADQANgA2QDQANkA0QDRANkA2gDRANoA0gDSANoA2wDSANsA0wDTANsA3ADTANwA1ADUANwA3QDUAN0A1QDVAN0A3gDVAN4A1gDWAN4A3wDWAN8A1wDXAN8A2ADXANgA0ADYAOAA4QDYAOEA2QDZAOEA4gDZAOIA2gDaAOIA4wDaAOMA2wDbAOMA5ADbAOQA3ADcAOQA5QDcAOUA3QDdAOUA5gDdAOYA3gDeAOYA5wDeAOcA3wDfAOcA4ADfAOAA2ADgAOgA6QDgAOkA4QDhAOkA6gDhAOoA4gDiAOoA6wDiAOsA4wDjAOsA7ADjAOwA5ADkAOwA7QDkAO0A5QDlAO0A7gDlAO4A5gDmAO4A7wDmAO8A5wDnAO8A6ADnAOgA4ADoAPAA8QDoAPEA6QDpAPEA8gDpAPIA6gDqAPIA8wDqAPMA6wDrAPMA9ADrAPQA7ADsAPQA9QDsAPUA7QDtAPUA9gDtAPYA7gDuAPYA9wDuAPcA7wDvAPcA8ADvAPAA6ADwAPgA+QDwAPkA8QDxAPkA+gDxAPoA8gDyAPoA+wDyAPsA8wDzAPsA/ADzAPwA9AD0APwA/QD0AP0A9QD1AP0A/gD1AP4A9gD2AP4A/wD2AP8A9wD3AP8A+AD3APgA8AD4AAABAQH4AAEB+QD5AAEBAgH5AAIB+gD6AAIBAwH6AAMB+wD7AAMBBAH7AAQB/AD8AAQBBQH8AAUB/QD9AAUBBgH9AAYB/gD+AAYBBwH+AAcB/wD/AAcBAAH/AAAB+AAAAQgBCQEAAQkBAQEBAQkBCgEBAQoBAgECAQoBCwECAQsBAwEDAQsBDAEDAQwBBAEEAQwBDQEEAQ0BBQEFAQ0BDgEFAQ4BBgEGAQ4BDwEGAQ8BBwEHAQ8BCAEHAQgBAAEIARABEQEIAREBCQEJAREBEgEJARIBCgEKARIBEwEKARMBCwELARMBFAELARQBDAEMARQBFQEMARUBDQENARUBFgENARYBDgEOARYBFwEOARcBDwEPARcBEAEPARABCAEQARgBGQEQARkBEQERARkBGgERARoBEgESARoBGwESARsBEwETARsBHAETARwBFAEUARwBHQEUAR0BFQEVAR0BHgEVAR4BFgEWAR4BHwEWAR8BFwEXAR8BGAEXARgBEAEYASABIQEYASEBGQEZASEBIgEZASIBGgEaASIBIwEaASMBGwEbASMBJAEbASQBHAEcASQBJQEcASUBHQEdASUBJgEdASYBHgEeASYBJwEeAScBHwEfAScBIAEfASABGAEgASgBKQEgASkBIQEhASkBKgEhASoBIgEiASoBKwEiASsBIwEjASsBLAEjASwBJAEkASwBLQEkAS0BJQElAS0BLgElAS4BJgEmAS4BLwEmAS8BJwEnAS8BKAEnASgBIAEoATABMQEoATEBKQEpATEBMgEpATIBKgEqATIBMwEqATMBKwErATMBNAErATQBLAEsATQBNQEsATUBLQEtATUBNgEtATYBLgEuATYBNwEuATcBLwEvATcBMAEvATABKAEwATgBOQEwATkBMQExATkBOgExAToBMgEyAToBOwEyATsBMwEzATsBPAEzATwBNAE0ATwBPQE0AT0BNQE1AT0BPgE1AT4BNgE2AT4BPwE2AT8BNwE3AT8BOAE3ATgBMAE4AUABQQE4AUEBOQE5AUEBQgE5AUIBOgE6AUIBQwE6AUMBOwE7AUMBRAE7AUQBPAE8AUQBRQE8AUUBPQE9AUUBRgE9AUYBPgE+AUYBRwE+AUcBPwE/AUcBQAE/AUABOAFAAUgBSQFAAUkBQQFBAUkBSgFBAUoBQgFCAUoBSwFCAUsBQwFDAUsBTAFDAUwBRAFEAUwBTQFEAU0BRQFFAU0BTgFFAU4BRgFGAU4BTwFGAU8BRwFHAU8BSAFHAUgBQAFIAVABUQFIAVEBSQFJAVEBUgFJAVIBSgFKAVIBUwFKAVMBSwFLAVMBVAFLAVQBTAFMAVQBVQFMAVUBTQFNAVUBVgFNAVYBTgFOAVYBVwFOAVcBTwFPAVcBUAFPAVABSAFQAVgBWQFQAVkBUQFRAVkBWgFRAVoBUgFSAVoBWwFSAVsBUwFTAVsBXAFTAVwBVAFUAVwBXQFUAV0BVQFVAV0BXgFVAV4BVgFWAV4BXwFWAV8BVwFXAV8BWAFXAVgBUAFYAWABYQFYAWEBWQFZAWEBYgFZAWIBWgFaAWIBYwFaAWMBWwFbAWMBZAFbAWQBXAFcAWQBZQFcAWUBXQFdAWUBZgFdAWYBXgFeAWYBZwFeAWcBXwFfAWcBYAFfAWABWAFgAWgBaQFgAWkBYQFhAWkBagFhAWoBYgFiAWoBawFiAWsBYwFjAWsBbAFjAWwBZAFkAWwBbQFkAW0BZQFlAW0BbgFlAW4BZgFmAW4BbwFmAW8BZwFnAW8BaAFnAWgBYAFoAXABcQFoAXEBaQFpAXEBcgFpAXIBagFqAXIBcwFqAXMBawFrAXMBdAFrAXQBbAFsAXQBdQFsAXUBbQFtAXUBdgFtAXYBbgFuAXYBdwFuAXcBbwFvAXcBcAFvAXABaAFwAXgBeQFwAXkBcQFxAXkBegFxAXoBcgFyAXoBewFyAXsBcwFzAXsBfAFzAXwBdAF0AXwBfQF0AX0BdQF1AX0BfgF1AX4BdgF2AX4BfwF2AX8BdwF3AX8BeAF3AXgBcAF4AYABgQF4AYEBeQF5AYEBggF5AYIBegF6AYIBgwF6AYMBewF7AYMBhAF7AYQBfAF8AYQBhQF8AYUBfQF9AYUBhgF9AYYBfgF+AYYBhwF+AYcBfwF/AYcBgAF/AYABeAGAAYgBiQGAAYkBgQGBAYkBigGBAYoBggGCAYoBiwGCAYsBgwGDAYsBjAGDAYwBhAGEAYwBjQGEAY0BhQGFAY0BjgGFAY4BhgGGAY4BjwGGAY8BhwGHAY8BiAGHAYgBgAGIAZABkQGIAZEBiQGJAZEBkgGJAZIBigGKAZIBkwGKAZMBiwGLAZMBlAGLAZQBjAGMAZQBlQGMAZUBjQGNAZUBlgGNAZYBjgGOAZYBlwGOAZcBjwGPAZcBkAGPAZABiAGQAZgBmQGQAZkBkQGRAZkBmgGRAZoBkgGSAZoBmwGSAZsBkwGTAZsBnAGTAZwBlAGUAZwBnQGUAZ0BlQGVAZ0BngGVAZ4BlgGWAZ4BnwGWAZ8BlwGXAZ8BmAGXAZgBkAGYAaABoQGYAaEBmQGZAaEBogGZAaIBmgGaAaIBowGaAaMBmwGbAaMBpAGbAaQBnAGcAaQBpQGcAaUBnQGdAaUBpgGdAaYBngGeAaYBpwGeAacBnwGfAacBoAGfAaABmAGgAagBqQGgAakBoQGhAakBqgGhAaoBogGiAaoBqwGiAasBowGjAasBrAGjAawBpAGkAawBrQGkAa0BpQGlAa0BrgGlAa4BpgGmAa4BrwGmAa8BpwGnAa8BqAGnAagBoAGoAbABsQGoAbEBqQGpAbEBsgGpAbIBqgGqAbIBswGqAbMBqwGrAbMBtAGrAbQBrAGsAbQBtQGsAbUBrQGtAbUBtgGtAbYBrgGuAbYBtwGuAbcBrwGvAbcBsAGvAbABqAGwAbgBuQGwAbkBsQGxAbkBugGxAboBsgGyAboBuwGyAbsBswGzAbsBvAGzAbwBtAG0AbwBvQG0Ab0BtQG1Ab0BvgG1Ab4BtgG2Ab4BvwG2Ab8BtwG3Ab8BuAG3AbgBsAG4AcABwQG4AcEBuQG5AcEBwgG5AcIBugG6AcIBwwG6AcMBuwG7AcMBxAG7AcQBvAG8AcQBxQG8AcUBvQG9AcUBxgG9AcYBvgG+AcYBxwG+AccBvwG/AccBwAG/AcABuAHAAcgByQHAAckBwQHBAckBygHBAcoBwgHCAcoBywHCAcsBwwHDAcsBzAHDAcwBxAHEAcwBzQHEAc0BxQHFAc0BzgHFAc4BxgHGAc4BzwHGAc8BxwHHAc8ByAHHAcgBwAHIAdAB0QHIAdEByQHJAdEB0gHJAdIBygHKAdIB0wHKAdMBywHLAdMB1AHLAdQBzAHMAdQB1QHMAdUBzQHNAdUB1gHNAdYBzgHOAdYB1wHOAdcBzwHPAdcB0AHPAdAByAHQAdgB2QHQAdkB0QHRAdkB2gHRAdoB0gHSAdoB2wHSAdsB0wHTAdsB3AHTAdwB1AHUAdwB3QHUAd0B1QHVAd0B3gHVAd4B1gHWAd4B3wHWAd8B1wHXAd8B2AHXAdgB0AHYAeAB4QHYAeEB2QHZAeEB4gHZAeIB2gHaAeIB4wHaAeMB2wHbAeMB5AHbAeQB3AHcAeQB5QHcAeUB3QHdAeUB5gHdAeYB3gHeAeYB5wHeAecB3wHfAecB4AHfAeAB2AHgAegB6QHgAekB4QHhAekB6gHhAeoB4gHiAeoB6wHiAesB4wHjAesB7AHjAewB5AHkAewB7QHkAe0B5QHlAe0B7gHlAe4B5gHmAe4B7wHmAe8B5wHnAe8B6AHnAegB4AHoAfAB8QHoAfEB6QHpAfEB8gHpAfIB6gHqAfIB8wHqAfMB6wHrAfMB9AHrAfQB7AHsAfQB9QHsAfUB7QHtAfUB9gHtAfYB7gHuAfYB9wHuAfcB7wHvAfcB8AHvAfAB6AHwAfgB+QHwAfkB8QHxAfkB+gHxAfoB8gHyAfoB+wHyAfsB8wHzAfsB/AHzAfwB9AH0AfwB/QH0Af0B9QH1Af0B/gH1Af4B9gH2Af4B/wH2Af8B9wH3Af8B+AH3AfgB8AH4AQACAQL4AQEC+QH5AQECAgL5AQIC+gH6AQICAwL6AQMC+wH7AQMCBAL7AQQC/AH8AQQCBQL8AQUC/QH9AQUCBgL9AQYC/gH+AQYCBwL+AQcC/wH/AQcCAAL/AQAC+AEAAggCCQIAAgkCAQIBAgkCCgIBAgoCAgICAgoCCwICAgsCAwIDAgsCDAIDAgwCBAIEAgwCDQIEAg0CBQIFAg0CDgIFAg4CBgIGAg4CDwIGAg8CBwIHAg8CCAIHAggCAAIIAhACEQIIAhECCQIJAhECEgIJAhICCgIKAhICEwIKAhMCCwILAhMCFAILAhQCDAIMAhQCFQIMAhUCDQINAhUCFgINAhYCDgIOAhYCFwIOAhcCDwIPAhcCEAIPAhACCAIQAhgCGQIQAhkCEQIRAhkCGgIRAhoCEgISAhoCGwISAhsCEwITAhsCHAITAhwCFAIUAhwCHQIUAh0CFQIVAh0CHgIVAh4CFgIWAh4CHwIWAh8CFwIXAh8CGAIXAhgCEAIYAiACIQIYAiECGQIZAiECIgIZAiICGgIaAiICIwIaAiMCGwIbAiMCJAIbAiQCHAIcAiQCJQIcAiUCHQIdAiUCJgIdAiYCHgIeAiYCJwIeAicCHwIfAicCIAIfAiACGAIgAigCKQIgAikCIQIhAikCKgIhAioCIgIiAioCKwIiAisCIwIjAisCLAIjAiwCJAIkAiwCLQIkAi0CJQIlAi0CLgIlAi4CJgImAi4CLwImAi8CJwInAi8CKAInAigCIAIoAjACMQIoAjECKQIpAjECMgIpAjICKgIqAjICMwIqAjMCKwIrAjMCNAIrAjQCLAIsAjQCNQIsAjUCLQItAjUCNgItAjYCLgIuAjYCNwIuAjcCLwIvAjcCMAIvAjACKAIwAjgCOQIwAjkCMQIxAjkCOgIxAjoCMgIyAjoCOwIyAjsCMwIzAjsCPAIzAjwCNAI0AjwCPQI0Aj0CNQI1Aj0CPgI1Aj4CNgI2Aj4CPwI2Aj8CNwI3Aj8COAI3AjgCMAI4AgAAAwA4AgMAOQI5AgMABQA5AgUAOgI6AgUABwA6AgcAOwI7AgcACQA7AgkAPAI8AgkACwA8AgsAPQI9AgsADQA9Ag0APgI+Ag0ADwA+Ag8APwI/Ag8AAAA/AgAAOAJAAkECQgJAAkICQwJEAkUCRgJEAkYCRwJIAkkCSgJIAkoCSwJMAk0CTgJMAk4CTwJQAlECUgJQAlICUwJUAkMCTAJCAkoCTQJVAk8CUAJJAlECTgJWAkcCQAJLAkECRgJXAlMCRAJIAkUCUgJVAlQCTAJVAkwCTwJDAkICTQJDAk0CTAJKAkkCTgJKAk4CTQJRAlACTwJRAk8CTgJXAlUCUAJXAlACUwJJAkgCUgJJAlICUQJFAkQCUwJFAlMCUgJWAlcCRAJWAkQCRwJIAksCRgJIAkYCRQJBAkACRwJBAkcCRgJUAlYCQAJUAkACQwJLAkoCQgJLAkICQQJVAlcCVgJVAlYCVAJYAlkCWgJYAloCWwJcAl0CXgJcAl4CXwJgAmECYgJgAmICYwJkAmUCZgJkAmYCZwJoAmkCagJoAmoCawJsAlsCZAJaAmICZQJtAmcCaAJhAmkCZgJuAl8CWAJjAlkCXgJvAmsCXAJgAl0CagJtAmwCZAJtAmQCZwJbAloCZQJbAmUCZAJiAmECZgJiAmYCZQJpAmgCZwJpAmcCZgJvAm0CaAJvAmgCawJhAmACagJhAmoCaQJdAlwCawJdAmsCagJuAm8CXAJuAlwCXwJgAmMCXgJgAl4CXQJZAlgCXwJZAl8CXgJsAm4CWAJsAlgCWwJjAmICWgJjAloCWQJtAm8CbgJtAm4CbAJwAnECcgJwAnICcwJ0AnUCdgJ0AnYCdwJ4AnkCegJ4AnoCewJ8An0CfgJ8An4CfwKAAoECggKAAoICgwKEAnMCfAJyAnoCfQKFAn8CgAJ5AoECfgKGAncCcAJ7AnECdgKHAoMCdAJ4AnUCggKFAoQCfAKFAnwCfwJzAnICfQJzAn0CfAJ6AnkCfgJ6An4CfQKBAoACfwKBAn8CfgKHAoUCgAKHAoACgwJ5AngCggJ5AoICgQJ1AnQCgwJ1AoMCggKGAocCdAKGAnQCdwJ4AnsCdgJ4AnYCdQJxAnACdwJxAncCdgKEAoYCcAKEAnACcwJ7AnoCcgJ7AnICcQKFAocChgKFAoYChAKIAokCigKIAooCiwKMAo0CjgKMAo4CjwKQApECkgKQApICkwKUApUClgKUApYClwKYApkCmgKYApoCmwKcAosClAKKApIClQKdApcCmAKRApkClgKeAo8CiAKTAokCjgKfApsCjAKQAo0CmgKdApwClAKdApQClwKLAooClQKLApUClAKSApEClgKSApYClQKZApgClwKZApcClgKfAp0CmAKfApgCmwKRApACmgKRApoCmQKNAowCmwKNApsCmgKeAp8CjAKeAowCjwKQApMCjgKQAo4CjQKJAogCjwKJAo8CjgKcAp4CiAKcAogCiwKTApICigKTAooCiQKdAp8CngKdAp4CnAKgAqECogKgAqICowKkAqUCpgKkAqYCpwKoAqkCqgKoAqoCqwKsAq0CrgKsAq4CrwKwArECsgKwArICswK0AqMCrAKiAqoCrQK1Aq8CsAKpArECrgK2AqcCoAKrAqECpgK3ArMCpAKoAqUCsgK1ArQCrAK1AqwCrwKjAqICrQKjAq0CrAKqAqkCrgKqAq4CrQKxArACrwKxAq8CrgK3ArUCsAK3ArACswKpAqgCsgKpArICsQKlAqQCswKlArMCsgK2ArcCpAK2AqQCpwKoAqsCpgKoAqYCpQKhAqACpwKhAqcCpgK0ArYCoAK0AqACowKrAqoCogKrAqICoQK1ArcCtgK1ArYCtAK4ArkCugK4AroCuwK8Ar0CvgK8Ar4CvwLAAsECwgLAAsICwwLEAsUCxgLEAsYCxwLIAskCygLIAsoCywLMArsCxAK6AsICxQLNAscCyALBAskCxgLOAr8CuALDArkCvgLPAssCvALAAr0CygLNAswCxALNAsQCxwK7AroCxQK7AsUCxALCAsECxgLCAsYCxQLJAsgCxwLJAscCxgLPAs0CyALPAsgCywLBAsACygLBAsoCyQK9ArwCywK9AssCygLOAs8CvALOArwCvwLAAsMCvgLAAr4CvQK5ArgCvwK5Ar8CvgLMAs4CuALMArgCuwLDAsICugLDAroCuQLNAs8CzgLNAs4CzALQAtEC0gLQAtIC0wLUAtUC1gLUAtYC1wLYAtkC2gLYAtoC2wLcAt0C3gLcAt4C3wLgAuEC4gLgAuIC4wLkAtMC3ALSAtoC3QLlAt8C4ALZAuEC3gLmAtcC0ALbAtEC1gLnAuMC1ALYAtUC4gLlAuQC3ALlAtwC3wLTAtIC3QLTAt0C3ALaAtkC3gLaAt4C3QLhAuAC3wLhAt8C3gLnAuUC4ALnAuAC4wLZAtgC4gLZAuIC4QLVAtQC4wLVAuMC4gLmAucC1ALmAtQC1wLYAtsC1gLYAtYC1QLRAtAC1wLRAtcC1gLkAuYC0ALkAtAC0wLbAtoC0gLbAtIC0QLlAucC5gLlAuYC5ALoAukC6gLoAuoC6wLsAu0C7gLsAu4C7wLwAvEC8gLwAvIC8wL0AvUC9gL0AvYC9wL4AvkC+gL4AvoC+wL8AusC9ALqAvIC9QL9AvcC+ALxAvkC9gL+Au8C6ALzAukC7gL/AvsC7ALwAu0C+gL9AvwC9AL9AvQC9wLrAuoC9QLrAvUC9ALyAvEC9gLyAvYC9QL5AvgC9wL5AvcC9gL/Av0C+AL/AvgC+wLxAvAC+gLxAvoC+QLtAuwC+wLtAvsC+gL+Av8C7AL+AuwC7wLwAvMC7gLwAu4C7QLpAugC7wLpAu8C7gL8Av4C6AL8AugC6wLzAvIC6gLzAuoC6QL9Av8C/gL9Av4C/AIAAwEDAgMAAwIDAwMEAwUDBgMEAwYDBwMIAwkDCgMIAwoDCwMMAw0DDgMMAw4DDwMQAxEDEgMQAxIDEwMUAwMDDAMCAwoDDQMVAw8DEAMJAxEDDgMWAwcDAAMLAwEDBgMXAxMDBAMIAwUDEgMVAxQDDAMVAwwDDwMDAwIDDQMDAw0DDAMKAwkDDgMKAw4DDQMRAxADDwMRAw8DDgMXAxUDEAMXAxADEwMJAwgDEgMJAxIDEQMFAwQDEwMFAxMDEgMWAxcDBAMWAwQDBwMIAwsDBgMIAwYDBQMBAwADBwMBAwcDBgMUAxYDAAMUAwADAwMLAwoDAgMLAwIDAQMVAxcDFgMVAxYDFAMYAxkDGgMYAxoDGwMcAx0DHgMcAx4DHwMgAyEDIgMgAyIDIwMkAyUDJgMkAyYDJwMoAykDKgMoAyoDKwMsAxsDJAMaAyIDJQMtAycDKAMhAykDJgMuAx8DGAMjAxkDHgMvAysDHAMgAx0DKgMtAywDJAMtAyQDJwMbAxoDJQMbAyUDJAMiAyEDJgMiAyYDJQMpAygDJwMpAycDJgMvAy0DKAMvAygDKwMhAyADKgMhAyoDKQMdAxwDKwMdAysDKgMuAy8DHAMuAxwDHwMgAyMDHgMgAx4DHQMZAxgDHwMZAx8DHgMsAy4DGAMsAxgDGwMjAyIDGgMjAxoDGQMtAy8DLgMtAy4DLAMwAzEDMgMwAzIDMwM0AzUDNgM0AzYDNwM4AzkDOgM4AzoDOwM8Az0DPgM8Az4DPwNAA0EDQgNAA0IDQwNEAzMDPAMyAzoDPQNFAz8DQAM5A0EDPgNGAzcDMAM7AzEDNgNHA0MDNAM4AzUDQgNFA0QDPANFAzwDPwMzAzIDPQMzAz0DPAM6AzkDPgM6Az4DPQNBA0ADPwNBAz8DPgNHA0UDQANHA0ADQwM5AzgDQgM5A0IDQQM1AzQDQwM1A0MDQgNGA0cDNANGAzQDNwM4AzsDNgM4AzYDNQMxAzADNwMxAzcDNgNEA0YDMANEAzADMwM7AzoDMgM7AzIDMQNFA0cDRgNFA0YDRANIA0kDSgNIA0oDSwNMA00DTgNMA04DTwNQA1EDUgNQA1IDUwNUA1UDVgNUA1YDVwNYA1kDWgNYA1oDWwNcA0sDVANKA1IDVQNdA1cDWANRA1kDVgNeA08DSANTA0kDTgNfA1sDTANQA00DWgNdA1wDVANdA1QDVwNLA0oDVQNLA1UDVANSA1EDVgNSA1YDVQNZA1gDVwNZA1cDVgNfA10DWANfA1gDWwNRA1ADWgNRA1oDWQNNA0wDWwNNA1sDWgNeA18DTANeA0wDTwNQA1MDTgNQA04DTQNJA0gDTwNJA08DTgNcA14DSANcA0gDSwNTA1IDSgNTA0oDSQNdA18DXgNdA14DXANgA2EDYgNgA2IDYwNkA2UDZgNkA2YDZwNoA2kDagNoA2oDawNsA20DbgNsA24DbwNwA3EDcgNwA3IDcwN0A2MDbANiA2oDbQN1A28DcANpA3EDbgN2A2cDYANrA2EDZgN3A3MDZANoA2UDcgN1A3QDbAN1A2wDbwNjA2IDbQNjA20DbANqA2kDbgNqA24DbQNxA3ADbwNxA28DbgN3A3UDcAN3A3ADcwNpA2gDcgNpA3IDcQNlA2QDcwNlA3MDcgN2A3cDZAN2A2QDZwNoA2sDZgNoA2YDZQNhA2ADZwNhA2cDZgN0A3YDYAN0A2ADYwNrA2oDYgNrA2IDYQN1A3cDdgN1A3YDdAN4A3kDegN4A3oDewN8A30DfgN8A34DfwOAA4EDggOAA4IDgwOEA4UDhgOEA4YDhwOIA4kDigOIA4oDiwOMA3sDhAN6A4IDhQONA4cDiAOBA4kDhgOOA38DeAODA3kDfgOPA4sDfAOAA30DigONA4wDhAONA4QDhwN7A3oDhQN7A4UDhAOCA4EDhgOCA4YDhQOJA4gDhwOJA4cDhgOPA40DiAOPA4gDiwOBA4ADigOBA4oDiQN9A3wDiwN9A4sDigOOA48DfAOOA3wDfwOAA4MDfgOAA34DfQN5A3gDfwN5A38DfgOMA44DeAOMA3gDewODA4IDegODA3oDeQONA48DjgONA44DjAOQA5EDkgOQA5IDkwOUA5UDlgOUA5YDlwOYA5kDmgOYA5oDmwOcA50DngOcA54DnwOgA6EDogOgA6IDowOkA5MDnAOSA5oDnQOlA58DoAOZA6EDngOmA5cDkAObA5EDlgOnA6MDlAOYA5UDogOlA6QDnAOlA5wDnwOTA5IDnQOTA50DnAOaA5kDngOaA54DnQOhA6ADnwOhA58DngOnA6UDoAOnA6ADowOZA5gDogOZA6IDoQOVA5QDowOVA6MDogOmA6cDlAOmA5QDlwOYA5sDlgOYA5YDlQORA5ADlwORA5cDlgOkA6YDkAOkA5ADkwObA5oDkgObA5IDkQOlA6cDpgOlA6YDpAOoA6kDqgOoA6oDqwOsA60DrgOsA64DrwOwA7EDsgOwA7IDswO0A7UDtgO0A7YDtwO4A7kDugO4A7oDuwO8A6sDtAOqA7IDtQO9A7cDuAOxA7kDtgO+A68DqAOzA6kDrgO/A7sDrAOwA60DugO9A7wDtAO9A7QDtwOrA6oDtQOrA7UDtAOyA7EDtgOyA7YDtQO5A7gDtwO5A7cDtgO/A70DuAO/A7gDuwOxA7ADugOxA7oDuQOtA6wDuwOtA7sDugO+A78DrAO+A6wDrwOwA7MDrgOwA64DrQOpA6gDrwOpA68DrgO8A74DqAO8A6gDqwOzA7IDqgOzA6oDqQO9A78DvgO9A74DvAPAA8EDwgPAA8IDwwPEA8UDxgPEA8YDxwPIA8kDygPIA8oDywPMA80DzgPMA84DzwPQA9ED0gPQA9ID0wPUA8MDzAPCA8oDzQPVA88D0APJA9EDzgPWA8cDwAPLA8EDxgPXA9MDxAPIA8UD0gPVA9QDzAPVA8wDzwPDA8IDzQPDA80DzAPKA8kDzgPKA84DzQPRA9ADzwPRA88DzgPXA9UD0APXA9AD0wPJA8gD0gPJA9ID0QPFA8QD0wPFA9MD0gPWA9cDxAPWA8QDxwPIA8sDxgPIA8YDxQPBA8ADxwPBA8cDxgPUA9YDwAPUA8ADwwPLA8oDwgPLA8IDwQPVA9cD1gPVA9YD1APYA9kD2gPYA9oD2wPcA90D3gPcA94D3wPgA+ED4gPgA+ID4wPkA+UD5gPkA+YD5wPoA+kD6gPoA+oD6wPsA9sD5APaA+ID5QPtA+cD6APhA+kD5gPuA98D2APjA9kD3gPvA+sD3APgA90D6gPtA+wD5APtA+QD5wPbA9oD5QPbA+UD5APiA+ED5gPiA+YD5QPpA+gD5wPpA+cD5gPvA+0D6APvA+gD6wPhA+AD6gPhA+oD6QPdA9wD6wPdA+sD6gPuA+8D3APuA9wD3wPgA+MD3gPgA94D3QPZA9gD3wPZA98D3gPsA+4D2APsA9gD2wPjA+ID2gPjA9oD2QPtA+8D7gPtA+4D7APwA/ED8gPwA/ID8wP0A/UD9gP0A/YD9wP4A/kD+gP4A/oD+wP8A/0D/gP8A/4D/wMABAEEAgQABAIEAwQEBPMD/APyA/oD/QMFBP8DAAT5AwEE/gMGBPcD8AP7A/ED9gMHBAME9AP4A/UDAgQFBAQE/AMFBPwD/wPzA/ID/QPzA/0D/AP6A/kD/gP6A/4D/QMBBAAE/wMBBP8D/gMHBAUEAAQHBAAEAwT5A/gDAgT5AwIEAQT1A/QDAwT1AwMEAgQGBAcE9AMGBPQD9wP4A/sD9gP4A/YD9QPxA/AD9wPxA/cD9gMEBAYE8AMEBPAD8wP7A/oD8gP7A/ID8QMFBAcEBgQFBAYEBAQIBAkECgQIBAoECwQMBA0EDgQMBA4EDwQQBBEEEgQQBBIEEwQUBBUEFgQUBBYEFwQYBBkEGgQYBBoEGwQcBAsEFAQKBBIEFQQdBBcEGAQRBBkEFgQeBA8ECAQTBAkEDgQfBBsEDAQQBA0EGgQdBBwEFAQdBBQEFwQLBAoEFQQLBBUEFAQSBBEEFgQSBBYEFQQZBBgEFwQZBBcEFgQfBB0EGAQfBBgEGwQRBBAEGgQRBBoEGQQNBAwEGwQNBBsEGgQeBB8EDAQeBAwEDwQQBBMEDgQQBA4EDQQJBAgEDwQJBA8EDgQcBB4ECAQcBAgECwQTBBIECgQTBAoECQQdBB8EHgQdBB4EHAQgBCEEIgQgBCIEIwQkBCUEJgQkBCYEJwQoBCkEKgQoBCoEKwQsBC0ELgQsBC4ELwQwBDEEMgQwBDIEMwQ0BCMELAQiBCoELQQ1BC8EMAQpBDEELgQ2BCcEIAQrBCEEJgQ3BDMEJAQoBCUEMgQ1BDQELAQ1BCwELwQjBCIELQQjBC0ELAQqBCkELgQqBC4ELQQxBDAELwQxBC8ELgQ3BDUEMAQ3BDAEMwQpBCgEMgQpBDIEMQQlBCQEMwQlBDMEMgQ2BDcEJAQ2BCQEJwQoBCsEJgQoBCYEJQQhBCAEJwQhBCcEJgQ0BDYEIAQ0BCAEIwQrBCoEIgQrBCIEIQQ1BDcENgQ1BDYENAQ4BDkEOgQ4BDoEOwQ8BD0EPgQ8BD4EPwRABEEEQgRABEIEQwREBEUERgREBEYERwRIBEkESgRIBEoESwRMBDsERAQ6BEIERQRNBEcESARBBEkERgROBD8EOARDBDkEPgRPBEsEPARABD0ESgRNBEwERARNBEQERwQ7BDoERQQ7BEUERARCBEEERgRCBEYERQRJBEgERwRJBEcERgRPBE0ESARPBEgESwRBBEAESgRBBEoESQQ9BDwESwQ9BEsESgROBE8EPAROBDwEPwRABEMEPgRABD4EPQQ5BDgEPwQ5BD8EPgRMBE4EOARMBDgEOwRDBEIEOgRDBDoEOQRNBE8ETgRNBE4ETARQBFEEUgRQBFIEUwRUBFUEVgRUBFYEVwRYBFkEWgRYBFoEWwRcBF0EXgRcBF4EXwRgBGEEYgRgBGIEYwRkBFMEXARSBFoEXQRlBF8EYARZBGEEXgRmBFcEUARbBFEEVgRnBGMEVARYBFUEYgRlBGQEXARlBFwEXwRTBFIEXQRTBF0EXARaBFkEXgRaBF4EXQRhBGAEXwRhBF8EXgRnBGUEYARnBGAEYwRZBFgEYgRZBGIEYQRVBFQEYwRVBGMEYgRmBGcEVARmBFQEVwRYBFsEVgRYBFYEVQRRBFAEVwRRBFcEVgRkBGYEUARkBFAEUwRbBFoEUgRbBFIEUQRlBGcEZgRlBGYEZARoBGkEagRoBGoEawRsBG0EbgRsBG4EbwRwBHEEcgRwBHIEcwR0BHUEdgR0BHYEdwR4BHkEegR4BHoEewR8BGsEdARqBHIEdQR9BHcEeARxBHkEdgR+BG8EaARzBGkEbgR/BHsEbARwBG0EegR9BHwEdAR9BHQEdwRrBGoEdQRrBHUEdARyBHEEdgRyBHYEdQR5BHgEdwR5BHcEdgR/BH0EeAR/BHgEewRxBHAEegRxBHoEeQRtBGwEewRtBHsEegR+BH8EbAR+BGwEbwRwBHMEbgRwBG4EbQRpBGgEbwRpBG8EbgR8BH4EaAR8BGgEawRzBHIEagRzBGoEaQR9BH8EfgR9BH4EfASABIEEggSABIIEgwSEBIUEhgSEBIYEhwSIBIkEigSIBIoEiwSMBI0EjgSMBI4EjwSQBJEEkgSQBJIEkwSUBIMEjASCBIoEjQSVBI8EkASJBJEEjgSWBIcEgASLBIEEhgSXBJMEhASIBIUEkgSVBJQEjASVBIwEjwSDBIIEjQSDBI0EjASKBIkEjgSKBI4EjQSRBJAEjwSRBI8EjgSXBJUEkASXBJAEkwSJBIgEkgSJBJIEkQSFBIQEkwSFBJMEkgSWBJcEhASWBIQEhwSIBIsEhgSIBIYEhQSBBIAEhwSBBIcEhgSUBJYEgASUBIAEgwSLBIoEggSLBIIEgQSVBJcElgSVBJYElASYBJkEmgSYBJoEmwScBJ0EngScBJ4EnwSgBKEEogSgBKIEowSkBKUEpgSkBKYEpwSoBKkEqgSoBKoEqwSsBJsEpASaBKIEpQStBKcEqAShBKkEpgSuBJ8EmASjBJkEngSvBKsEnASgBJ0EqgStBKwEpAStBKQEpwSbBJoEpQSbBKUEpASiBKEEpgSiBKYEpQSpBKgEpwSpBKcEpgSvBK0EqASvBKgEqwShBKAEqgShBKoEqQSdBJwEqwSdBKsEqgSuBK8EnASuBJwEnwSgBKMEngSgBJ4EnQSZBJgEnwSZBJ8EngSsBK4EmASsBJgEmwSjBKIEmgSjBJoEmQStBK8ErgStBK4ErASwBLEEsgSwBLIEswS0BLUEtgS0BLYEtwS4BLkEugS4BLoEuwS8BL0EvgS8BL4EvwTABMEEwgTABMIEwwTEBLMEvASyBLoEvQTFBL8EwAS5BMEEvgTGBLcEsAS7BLEEtgTHBMMEtAS4BLUEwgTFBMQEvATFBLwEvwSzBLIEvQSzBL0EvAS6BLkEvgS6BL4EvQTBBMAEvwTBBL8EvgTHBMUEwATHBMAEwwS5BLgEwgS5BMIEwQS1BLQEwwS1BMMEwgTGBMcEtATGBLQEtwS4BLsEtgS4BLYEtQSxBLAEtwSxBLcEtgTEBMYEsATEBLAEswS7BLoEsgS7BLIEsQTFBMcExgTFBMYExATIBMkEygTIBMoEywTMBM0EzgTMBM4EzwTQBNEE0gTQBNIE0wTUBNUE1gTUBNYE1wTYBNkE2gTYBNoE2wTcBMsE1ATKBNIE1QTdBNcE2ATRBNkE1gTeBM8EyATTBMkEzgTfBNsEzATQBM0E2gTdBNwE1ATdBNQE1wTLBMoE1QTLBNUE1ATSBNEE1gTSBNYE1QTZBNgE1wTZBNcE1gTfBN0E2ATfBNgE2wTRBNAE2gTRBNoE2QTNBMwE2wTNBNsE2gTeBN8EzATeBMwEzwTQBNMEzgTQBM4EzQTJBMgEzwTJBM8EzgTcBN4EyATcBMgEywTTBNIEygTTBMoEyQTdBN8E3gTdBN4E3ATgBOEE4gTgBOIE4wTkBOUE5gTkBOYE5wToBOkE6gToBOoE6wTsBO0E7gTsBO4E7wTwBPEE8gTwBPIE8wT0BOME7ATiBOoE7QT1BO8E8ATpBPEE7gT2BOcE4ATrBOEE5gT3BPME5AToBOUE8gT1BPQE7AT1BOwE7wTjBOIE7QTjBO0E7ATqBOkE7gTqBO4E7QTxBPAE7wTxBO8E7gT3BPUE8AT3BPAE8wTpBOgE8gTpBPIE8QTlBOQE8wTlBPME8gT2BPcE5AT2BOQE5wToBOsE5gToBOYE5QThBOAE5wThBOcE5gT0BPYE4AT0BOAE4wTrBOoE4gTrBOIE4QT1BPcE9gT1BPYE9AT4BPkE+gT4BPoE+wT8BP0E/gT8BP4E/wQABQEFAgUABQIFAwUEBQUFBgUEBQYFBwUIBQkFCgUIBQoFCwUMBfsEBAX6BAIFBQUNBQcFCAUBBQkFBgUOBf8E+AQDBfkE/gQPBQsF/AQABf0ECgUNBQwFBAUNBQQFBwX7BPoEBQX7BAUFBAUCBQEFBgUCBQYFBQUJBQgFBwUJBQcFBgUPBQ0FCAUPBQgFCwUBBQAFCgUBBQoFCQX9BPwECwX9BAsFCgUOBQ8F/AQOBfwE/wQABQMF/gQABf4E/QT5BPgE/wT5BP8E/gQMBQ4F+AQMBfgE+wQDBQIF+gQDBfoE+QQNBQ8FDgUNBQ4FDAUQBREFEgUQBRIFEwUUBRUFFgUUBRYFFwUYBRkFGgUYBRoFGwUcBR0FHgUcBR4FHwUgBSEFIgUgBSIFIwUkBRMFHAUSBRoFHQUlBR8FIAUZBSEFHgUmBRcFEAUbBREFFgUnBSMFFAUYBRUFIgUlBSQFHAUlBRwFHwUTBRIFHQUTBR0FHAUaBRkFHgUaBR4FHQUhBSAFHwUhBR8FHgUnBSUFIAUnBSAFIwUZBRgFIgUZBSIFIQUVBRQFIwUVBSMFIgUmBScFFAUmBRQFFwUYBRsFFgUYBRYFFQURBRAFFwURBRcFFgUkBSYFEAUkBRAFEwUbBRoFEgUbBRIFEQUlBScFJgUlBSYFJAUoBSkFKgUoBSoFKwUsBS0FLgUsBS4FLwUwBTEFMgUwBTIFMwU0BTUFNgU0BTYFNwU4BTkFOgU4BToFOwU8BSsFNAUqBTIFNQU9BTcFOAUxBTkFNgU+BS8FKAUzBSkFLgU/BTsFLAUwBS0FOgU9BTwFNAU9BTQFNwUrBSoFNQUrBTUFNAUyBTEFNgUyBTYFNQU5BTgFNwU5BTcFNgU/BT0FOAU/BTgFOwUxBTAFOgUxBToFOQUtBSwFOwUtBTsFOgU+BT8FLAU+BSwFLwUwBTMFLgUwBS4FLQUpBSgFLwUpBS8FLgU8BT4FKAU8BSgFKwUzBTIFKgUzBSoFKQU9BT8FPgU9BT4FPAU=",U_="2ACQBiDRAACkBCDRpAQAACDRkAZc+yDRpARw+SDRAABc+yDRXPsAACDRcPmkBCDRXPsgHOjqAADjE+jq4xPjE+jqHewAAOjq4OMd7OjqHezg4+jqAAAd7Ojq4xMAAOjqIBwwGwDxAAA5EwDxORM5EwDxx+wAAADx0OTH7ADxx+zQ5ADxAADH7ADxORMAAADxMBvoF2jyAADnEGjy5xDnEGjyGe8AAGjyGOgZ72jyGe8Y6GjyAAAZ72jy5xAAAGjy6Be4GmgQAADlEmgQ5RLlEmgQG+0AAGgQSOUb7WgQG+1I5WgQAAAb7WgQ5RIAAGgQuBoAHkgSAAA3FUgSNxU3FUgSyeoAAEgSAOLJ6kgSyeoA4kgSAADJ6kgSNxUAAEgSAB6YHMgZAAA4FMgZOBQ4FMgZyOsAAMgZaOPI68gZyOto48gZAADI68gZOBQAAMgZmByYDZgrAACdCZgrnQmdCZgrY/YAAJgraPJj9pgrY/Zo8pgrAABj9pgrnQkAAJgrmA3oCOAuAABMBuAuTAZMBuAutPkAAOAuGPe0+eAutPkY9+AuAAC0+eAuTAYAAOAu6AhIIbTx3AVIIUwO3AVoH0wO3AVoH7Tx3AVkI7TxQPxkI0wOQPxkI0wOwANkI7TxwANIIWgQQPxoH2gQQPxoH2gQwANIIWgQwANMHbTxwANMHUwOwANMHUwOQPxMHbTxQPxoH7TxJPpoH0wOJPpIIUwOJPpIIbTxJPpoH5jvwANoH5jvQPxIIZjvwANIIZjvQPy3FbTxG+a3FUwOG+bHFEwOu+fHFLTxu+dzDrTxet9zDkwOet/xFEwOOuPxFLTxOuNlDWgQTeF1DGgQ7eLzEmgQrebjE2gQDeXlEbTxgejlEUwOgehnC0wOweRnC7TxweShCrTx3+GhCkwO3+GRC0wOP+CRC7TxP+DzEpjvreZ1DJjv7eLjE5jvDeVlDZjvTeFv9LTxP+Bv9EwOP+Bf9UwO3+Ff9bTx3+EP67TxOuMP60wOOuON8UwOet+N8bTxet8d7GgQDeUN7WgQreaL82gQ7eKb8mgQTeGZ9LTxweSZ9EwOweQb7kwOgegb7rTxgeg567Txu+c560wOu+dJ6kwOG+ZJ6rTxG+aL85jv7eIN7Zjvreab8pjvTeEd7JjvDeW43rTxJPq43kwOJPqY4EwOJPqY4LTxJPqc3LTxwAOc3EwOwAOc3EwOQPyc3LTxQPy43mgQwAOY4GgQwAOY4GgQQPy43mgQQPy04rTxQPy04kwOQPy04kwOwAO04rTxwAOY4LTx3AWY4EwO3AW43kwO3AW43rTx3AWY4JjvQPyY4JjvwAO43pjvQPy43pjvwANJ6rTx5RlJ6kwO5Rk560wORRg567TxRRiN8bTxhiCN8UwOhiAP60wOxhwP67Txxhyb8mgQsx6L82gQEx0N7WgQUxkd7GgQ8xob7rTxfxcb7kwOfxeZ9EwOPxuZ9LTxPxtf9bTxIR5f9UwOIR5v9EwOwR9v9LTxwR8N7ZjvUxmL85jvEx0d7Jjv8xqb8pjvsx6RC7TxwR+RC0wOwR+hCkwOIR6hCrTxIR7xFLTxxhzxFEwOxhxzDkwOhiBzDrTxhiDjE2gQ8xrzEmgQUxl1DGgQEx1lDWgQsx5nC7TxPxtnC0wOPxvlEUwOfxflEbTxfxfHFLTxRRjHFEwORRi3FUwO5Rm3FbTx5Rl1DJjvEx3zEpjvUxllDZjvsx7jE5jv8xoAAAEAAgACAAMABAAEAAUABgAGAAcAAAAAAAIABAAEAAYAAAABAAAACAABAAgACQAAAAcACgAAAAoACAAHAAYACwAHAAsACgAGAAUADAAGAAwACwAFAAQADQAFAA0ADAAEAAMADgAEAA4ADQADAAIADwADAA8ADgACAAEACQACAAkADwAJAAgAEAAJABAAEQAIAAoAEgAIABIAEAAKAAsAEwAKABMAEgALAAwAFAALABQAEwAMAA0AFQAMABUAFAANAA4AFgANABYAFQAOAA8AFwAOABcAFgAPAAkAEQAPABEAFwARABAAGAARABgAGQAQABIAGgAQABoAGAASABMAGwASABsAGgATABQAHAATABwAGwAUABUAHQAUAB0AHAAVABYAHgAVAB4AHQAWABcAHwAWAB8AHgAXABEAGQAXABkAHwAZABgAIAAZACAAIQAYABoAIgAYACIAIAAaABsAIwAaACMAIgAbABwAJAAbACQAIwAcAB0AJQAcACUAJAAdAB4AJgAdACYAJQAeAB8AJwAeACcAJgAfABkAIQAfACEAJwAhACAAKAAhACgAKQAgACIAKgAgACoAKAAiACMAKwAiACsAKgAjACQALAAjACwAKwAkACUALQAkAC0ALAAlACYALgAlAC4ALQAmACcALwAmAC8ALgAnACEAKQAnACkALwApACgAMAApADAAMQAoACoAMgAoADIAMAAqACsAMwAqADMAMgArACwANAArADQAMwAsAC0ANQAsADUANAAtAC4ANgAtADYANQAuAC8ANwAuADcANgAvACkAMQAvADEANwAxADAAOAAxADgAOQAwADIAOgAwADoAOAAyADMAOwAyADsAOgAzADQAPAAzADwAOwA0ADUAPQA0AD0APAA1ADYAPgA1AD4APQA2ADcAPwA2AD8APgA3ADEAOQA3ADkAPwA5ADgAQAA5AEAAQQA4ADoAQgA4AEIAQAA6ADsAQwA6AEMAQgA7ADwARAA7AEQAQwA8AD0ARQA8AEUARAA9AD4ARgA9AEYARQA+AD8ARwA+AEcARgA/ADkAQQA/AEEARwBBAEAAQgBCAEMARABEAEUARgBGAEcAQQBBAEIARABEAEYAQQBIAEkASgBIAEoASwBMAE0ATgBMAE4ATwBQAFEAUgBQAFIAUwBUAFUAVgBUAFYAVwBYAFkAWgBYAFoAWwBcAEsAVABKAFIAVQBdAFcAWABRAFkAVgBeAE8ASABTAEkATgBfAFsATABQAE0AWgBdAFwAVABdAFQAVwBLAEoAVQBLAFUAVABSAFEAVgBSAFYAVQBZAFgAVwBZAFcAVgBfAF0AWABfAFgAWwBRAFAAWgBRAFoAWQBNAEwAWwBNAFsAWgBeAF8ATABeAEwATwBQAFMATgBQAE4ATQBJAEgATwBJAE8ATgBcAF4ASABcAEgASwBTAFIASgBTAEoASQBdAF8AXgBdAF4AXABgAGEAYgBgAGIAYwBkAGUAZgBkAGYAZwBoAGkAagBoAGoAawBsAG0AbgBsAG4AbwBwAHEAcgBwAHIAcwB0AGMAbABiAGoAbQB1AG8AcABpAHEAbgB2AGcAYABrAGEAZgB3AHMAZABoAGUAcgB1AHQAbAB1AGwAbwBjAGIAbQBjAG0AbABqAGkAbgBqAG4AbQBxAHAAbwBxAG8AbgB3AHUAcAB3AHAAcwBpAGgAcgBpAHIAcQBlAGQAcwBlAHMAcgB2AHcAZAB2AGQAZwBoAGsAZgBoAGYAZQBhAGAAZwBhAGcAZgB0AHYAYAB0AGAAYwBrAGoAYgBrAGIAYQB1AHcAdgB1AHYAdAB4AHkAegB4AHoAewB8AH0AfgB8AH4AfwCAAIEAggCAAIIAgwCEAIUAhgCEAIYAhwCIAIkAigCIAIoAiwCMAHsAhAB6AIIAhQCNAIcAiACBAIkAhgCOAH8AeACDAHkAfgCPAIsAfACAAH0AigCNAIwAhACNAIQAhwB7AHoAhQB7AIUAhACCAIEAhgCCAIYAhQCJAIgAhwCJAIcAhgCPAI0AiACPAIgAiwCBAIAAigCBAIoAiQB9AHwAiwB9AIsAigCOAI8AfACOAHwAfwCAAIMAfgCAAH4AfQB5AHgAfwB5AH8AfgCMAI4AeACMAHgAewCDAIIAegCDAHoAeQCNAI8AjgCNAI4AjACQAJEAkgCQAJIAkwCUAJUAlgCUAJYAlwCYAJkAmgCYAJoAmwCcAJ0AngCcAJ4AnwCgAKEAogCgAKIAowCkAJMAnACSAJoAnQClAJ8AoACZAKEAngCmAJcAkACbAJEAlgCnAKMAlACYAJUAogClAKQAnAClAJwAnwCTAJIAnQCTAJ0AnACaAJkAngCaAJ4AnQChAKAAnwChAJ8AngCnAKUAoACnAKAAowCZAJgAogCZAKIAoQCVAJQAowCVAKMAogCmAKcAlACmAJQAlwCYAJsAlgCYAJYAlQCRAJAAlwCRAJcAlgCkAKYAkACkAJAAkwCbAJoAkgCbAJIAkQClAKcApgClAKYApACoAKkAqgCoAKoAqwCsAK0ArgCsAK4ArwCwALEAsgCwALIAswC0ALUAtgC0ALYAtwC4ALkAugC4ALoAuwC8AKsAtACqALIAtQC9ALcAuACxALkAtgC+AK8AqACzAKkArgC/ALsArACwAK0AugC9ALwAtAC9ALQAtwCrAKoAtQCrALUAtACyALEAtgCyALYAtQC5ALgAtwC5ALcAtgC/AL0AuAC/ALgAuwCxALAAugCxALoAuQCtAKwAuwCtALsAugC+AL8ArAC+AKwArwCwALMArgCwAK4ArQCpAKgArwCpAK8ArgC8AL4AqAC8AKgAqwCzALIAqgCzAKoAqQC9AL8AvgC9AL4AvADAAMEAwgDAAMIAwwDEAMUAxgDEAMYAxwDIAMkAygDIAMoAywDMAM0AzgDMAM4AzwDQANEA0gDQANIA0wDUAMMAzADCAMoAzQDVAM8A0ADJANEAzgDWAMcAwADLAMEAxgDXANMAxADIAMUA0gDVANQAzADVAMwAzwDDAMIAzQDDAM0AzADKAMkAzgDKAM4AzQDRANAAzwDRAM8AzgDXANUA0ADXANAA0wDJAMgA0gDJANIA0QDFAMQA0wDFANMA0gDWANcAxADWAMQAxwDIAMsAxgDIAMYAxQDBAMAAxwDBAMcAxgDUANYAwADUAMAAwwDLAMoAwgDLAMIAwQDVANcA1gDVANYA1AA=",N_="oAHICgT8TB3ICswGTB049cwGTB049QT8TB04EwT8JOs4E8wGJOs4E8wG3BQ4EwT83BTICjwPJOs49TwPJOs49TwP3BTICjwP3BTI7AT83BTI7MwG3BTI7MwGJOvI7AT8JOs49QT8tOI49cwGtOLICswGtOLICgT8tOI49ZTz3BQ49ZTzJOvICpTz3BTICpTzJOtwCFQG0CBwCHwL0CCQ93wL0CCQ91QG0CCYDVQGuAuYDXwLuAuYDXwLqBuYDVQGqBtwCKQQuAuQ96QQuAuQ96QQqBtwCKQQqBto8lQGqBto8nwLqBto8nwLuAto8lQGuAuQ91QGkAaQ93wLkAZwCHwLkAZwCFQGkAaQ9ywBqBuQ9ywBuAtwCCwBqBtwCCwBuAvg8jwAWALg8oQDWAJQzoQDWAJQzjwAWAKE9DwAvPiE9IQDvPiE9IQDtACE9DwAtADg8igFvPhQzigFvPhQzigFtADg8igFtACszDwAtACszIQDtACszIQDvPiszDwAvPhQzjwAGPdQzoQDGPfg8oQDGPfg8jwAGPdQzpj+tABQzpj+vPjg8pj+tADg8pj+vPjw66AFyPvV6qAFzfQB6fQIZfUE6vQIyPtZ5fQIlfYs5vQIyPuF46AFLfdA5KAFyPtZ5UwClfYs5kwCyPsB6UwCZfUE6kwCyPuf56AFgO4R5vQIoe/14vQI5PFn4aAFBfP14kwC5PER5kwCoe+g4qAFgel/4fQID+s83/QIK+4b3qAFue8830wCK+5/4UwCD+tT3KAFS+a72/QIH+iL2vQIx+vz2aAFm+2L2kwCx+u720wCH+hY1aAFMOVY1fQIHOdY1fQI9OpY1aAF4OxY1UwC9OpY1UwCHOddzqAFS+b1zvQIH+gl0PQIx+u90KAFm+0l0EwCx+v1zkwCH+gQyKAFgekxyfQID+t0y/QIK+6VzKAFue90y0wCK+4xyUwCD+sRw6AFgO6fxPQIoe+7x/QI5PFJyaAFBfO7x0wC5PGfxEwCoe/bv6AFzfSvwfQIZfVXxfQIlfYrx6AFLfdXxUwClfavwUwCZfXAvqAFyPuswPQIyPuExPQIyPtwxqAFyPuExEwCyPuswEwCyPvbv6AFwwKvwfQIKwJXxfQI+wArx6AFYwBXxUwC+wCvwUwCKwIRw6AFEAmfxPQI7we7x/QIrAVJyaAFiwS7x0wCrAWfxEwC7wcQyKAFDw4xyfQIgQx0y/QIZQmVzKAF1wd0y0wCZQkxyUwCgQxdzqAFRRH1zvQIcQ8l0PQIyQu90KAF9Qkl0EwCyQv1zkwCcQ9Y1aAFYBJY1fQIdBBY1fQInAxY1aAFsApY1UwCnAxY1UwCdBBT3KAFRRG72/QIcQ+L2vQIyQvz2aAF9QmL2kwCyQu720wCcQ+g4qAFDw5/4fQIgQw83/QIZQkb3qAF1wc830wCZQl/4UwCgQyf56AFEAkR5vQI7wf14vQIrAVn4aAFiwT14kwCrAUR5kwC7wfV6qAFwwIB6fQIKwJZ5fQI+wCF46AFYwBZ5UwC+wAB6UwCKwKIw7AEiv2Iw5AGiv2Iw5AGBvqIw7AEBvoo55AGBvoo57AEBvoo55AGiv0o57AEiv0a17AEmA0a15AGmA2W05AGmA2W07AEmA2W05AG+OmW07AE+Oka15AG+Oka17AE+OnU8pQFPPHU8nwXPPH88XwXPPH88ZQFPPFs9JQFvN1s9HwXvN1s9HwXpO9s9JQFpO/U8hQZvN388RQZvN388RQZpO/U8hQZpO9k8JQFpO9k8HwXpO9k8HwXvN1k8JQFvN388ZQFJNz88XwXJNzU8nwXJNzU8pQFJNz88fwDpO/88fwDvN3U8vwDpO/U8vwDvN2wMTwAWAKwMYQDWAIgDYQDWAIgDTwAWAJUMzwAvPhUM4QDvPhUM4QDtABUMzwAtACwMSgFvPggDSgFvPggDSgFtACwMSgFtAB8CzwAtAB8C4QDtAB8C4QDvPh8CzwAvPggDTwAGPcgDYQDGPewMYQDGPewMTwAGPcgDZj+tAAgDZj+vPiwMZj+tACwMZj+vPhAQaAFyPslQKAFzfRRPvQIZfVUP/QIyPupOvQIlfZ8O/QIyPvVOKAFLfeQOaAFyPupOkwClfZ8O0wCyPtRPkwCZfVUP0wCyPvvPKAFgO5hO/QIoe9FOPQI5PG3NqAFBfNFOEwC5PFhO0wCoe/wN6AFgenPNvQID+uMNPQIK+5rM6AFue+MNEwCK+7PNkwCD+ujMaAFS+YLMfQIH+jbL/QIx+tDL6AFm+3bL0wCx+sLMUwCH+ioKqAFMOWoKvQIHOeoKvQI9OqoKqAF4OyoKkwC9OqoKkwCHOetI6AFS+ZFJPQIH+h1JfQIx+sNJqAFm+11JUwCx+tFJEwCH+hgHaAFgemBHvQID+vEIPQIK+7lIaAFue/EIEwCK+6BHkwCD+thGKAFgO7vGfQIoe8LHfQI5PGZHqAFBfMLHUwC5PHvGUwCoe8rFaAFzfT/FvQIZfWnGvQIlfZ7HKAFLfenGkwClfb/FkwCZfUQFKAFyPv8FfQIyPvUGfQIyPvAG6AFyPvUGUwCyPv8FUwCyPsrFaAFwwL/FvQIKwKnGvQI+wB7HKAFYwCnGkwC+wD/FkwCKwJhGKAFEAnvGfQI7wcLHfQIrAWZHqAFiwQLHUwCrAXvGUwC7wdgHaAFDw6BHvQIgQzEIPQIZQnlIaAF1wfEIEwCZQmBHkwCgQytI6AFRRFFJPQIcQ91JfQIyQsNJqAF9Ql1JUwCyQtFJEwCcQ+oKqAFYBKoKvQIdBCoKvQInAyoKqAFsAqoKkwCnAyoKkwCdBCjMaAFRRELMfQIcQ/bL/QIyQtDL6AF9QnbL0wCyQsLMUwCcQ/wN6AFDw7PNvQIgQyMNPQIZQlrM6AF1weMNEwCZQnPNkwCgQzvPKAFEAlhO/QI7wdFOPQIrAW3NqAFiwRFOEwCrAVhO0wC7wclQKAFwwJRPvQIKwKpOvQI+wDVOKAFYwCpOkwC+wBRPkwCKwLYGLAEiv3YGJAGiv3YGJAGBvrYGLAEBvp4PJAGBvp4PLAEBvp4PJAGiv14PLAEiv1qLLAEmA1qLJAGmA3mKJAGmA3mKLAEmA3mKJAG+OnmKLAE+OlqLJAG+OlqLLAE+OkEDpQFPPEEDnwXPPEsDXwXPPEsDZQFPPGcD5QFvN2cD3wXvN2cD3wXpO+cD5QFpO8EDhQZvN0sDRQZvN0sDRQZpO8EDhQZpO+UC5QFpO+UC3wXpO+UC3wXvN2UC5QFvN0sDZQFJNwsDXwXJNwEDnwXJNwEDpQFJNwsDfwDpO8sDfwDvN0EDvwDpO8EDvwDvN0AAAEAAgAAAAIAAwAEAAUABgAEAAYABwAIAAkACgAIAAoACwAMAA0ADgAMAA4ADwAQABEAEgAQABIAEwAUAAMADAACAAoADQAVAA8AEAAJABEADgAWAAcAAAALAAEABgAXABMABAAIAAUAEgAVABQADAAVAAwADwADAAIADQADAA0ADAAKAAkADgAKAA4ADQARABAADwARAA8ADgAXABUAEAAXABAAEwAJAAgAEgAJABIAEQAFAAQAEwAFABMAEgAWABcABAAWAAQABwAIAAsABgAIAAYABQABAAAABwABAAcABgAUABYAAAAUAAAAAwALAAoAAgALAAIAAQAVABcAFgAVABYAFAAYABkAGgAYABoAGwAcAB0AHgAcAB4AHwAgACEAIgAgACIAIwAkACUAJgAkACYAJwAoACkAKgAoACoAKwAsABsAJAAaACIAJQAtACcAKAAhACkAJgAuAB8AGAAjABkAHgAvACsAHAAgAB0AKgAtACwAJAAtACQAJwAbABoAJQAbACUAJAAiACEAJgAiACYAJQApACgAJwApACcAJgAvAC0AKAAvACgAKwAhACAAKgAhACoAKQAdABwAKwAdACsAKgAuAC8AHAAuABwAHwAgACMAHgAgAB4AHQAZABgAHwAZAB8AHgAsAC4AGAAsABgAGwAjACIAGgAjABoAGQAtAC8ALgAtAC4ALAAwADEAMgAwADIAMwA0ADUANgA0ADYANwA4ADkAOgA4ADoAOwA8AD0APgA8AD4APwBAAEEAQgBAAEIAQwBEADMAPAAyADoAPQBFAD8AQAA5AEEAPgBGADcAMAA7ADEANgBHAEMANAA4ADUAQgBFAEQAPABFADwAPwAzADIAPQAzAD0APAA6ADkAPgA6AD4APQBBAEAAPwBBAD8APgBHAEUAQABHAEAAQwA5ADgAQgA5AEIAQQA1ADQAQwA1AEMAQgBGAEcANABGADQANwA4ADsANgA4ADYANQAxADAANwAxADcANgBEAEYAMABEADAAMwA7ADoAMgA7ADIAMQBFAEcARgBFAEYARABIAEkASgBIAEoASwBLAEoATABLAEwATQBNAEwATgBNAE4ATwBPAE4AUABPAFAAUQBRAFAAUgBRAFIAUwBTAFIASQBTAEkASABJAFQAVQBJAFUASgBKAFUAVgBKAFYATABMAFYAVwBMAFcATgBOAFcAWABOAFgAUABQAFgAWQBQAFkAUgBSAFkAVABSAFQASQBUAFoAWwBUAFsAVQBVAFsAXABVAFwAVgBWAFwAXQBWAF0AVwBXAF0AXgBXAF4AWABYAF4AXwBYAF8AWQBZAF8AWgBZAFoAVABaAGAAYQBaAGEAWwBbAGEAYgBbAGIAXABcAGIAYwBcAGMAXQBdAGMAZABdAGQAXgBeAGQAZQBeAGUAXwBfAGUAYABfAGAAWgBgAGYAZwBgAGcAYQBhAGcAaABhAGgAYgBiAGgAaQBiAGkAYwBjAGkAagBjAGoAZABkAGoAawBkAGsAZQBlAGsAZgBlAGYAYABmAGwAbQBmAG0AZwBnAG0AbgBnAG4AaABoAG4AbwBoAG8AaQBpAG8AcABpAHAAagBqAHAAcQBqAHEAawBrAHEAbABrAGwAZgBsAHIAcwBsAHMAbQBtAHMAdABtAHQAbgBuAHQAdQBuAHUAbwBvAHUAdgBvAHYAcABwAHYAdwBwAHcAcQBxAHcAcgBxAHIAbAByAHgAeQByAHkAcwBzAHkAegBzAHoAdAB0AHoAewB0AHsAdQB1AHsAfAB1AHwAdgB2AHwAfQB2AH0AdwB3AH0AeAB3AHgAcgB4AH4AfwB4AH8AeQB5AH8AgAB5AIAAegB6AIAAgQB6AIEAewB7AIEAggB7AIIAfAB8AIIAgwB8AIMAfQB9AIMAfgB9AH4AeAB+AIQAhQB+AIUAfwB/AIUAhgB/AIYAgACAAIYAhwCAAIcAgQCBAIcAiACBAIgAggCCAIgAiQCCAIkAgwCDAIkAhACDAIQAfgCEAIoAiwCEAIsAhQCFAIsAjACFAIwAhgCGAIwAjQCGAI0AhwCHAI0AjgCHAI4AiACIAI4AjwCIAI8AiQCJAI8AigCJAIoAhACKAJAAkQCKAJEAiwCLAJEAkgCLAJIAjACMAJIAkwCMAJMAjQCNAJMAlACNAJQAjgCOAJQAlQCOAJUAjwCPAJUAkACPAJAAigCQAJYAlwCQAJcAkQCRAJcAmACRAJgAkgCSAJgAmQCSAJkAkwCTAJkAmgCTAJoAlACUAJoAmwCUAJsAlQCVAJsAlgCVAJYAkACWAJwAnQCWAJ0AlwCXAJ0AngCXAJ4AmACYAJ4AnwCYAJ8AmQCZAJ8AoACZAKAAmgCaAKAAoQCaAKEAmwCbAKEAnACbAJwAlgCcAKIAowCcAKMAnQCdAKMApACdAKQAngCeAKQApQCeAKUAnwCfAKUApgCfAKYAoACgAKYApwCgAKcAoQChAKcAogChAKIAnACiAKgAqQCiAKkAowCjAKkAqgCjAKoApACkAKoAqwCkAKsApQClAKsArAClAKwApgCmAKwArQCmAK0ApwCnAK0AqACnAKgAogCoAK4ArwCoAK8AqQCpAK8AsACpALAAqgCqALAAsQCqALEAqwCrALEAsgCrALIArACsALIAswCsALMArQCtALMArgCtAK4AqACuALQAtQCuALUArwCvALUAtgCvALYAsACwALYAtwCwALcAsQCxALcAuACxALgAsgCyALgAuQCyALkAswCzALkAtACzALQArgC0ALoAuwC0ALsAtQC1ALsAvAC1ALwAtgC2ALwAvQC2AL0AtwC3AL0AvgC3AL4AuAC4AL4AvwC4AL8AuQC5AL8AugC5ALoAtAC6AEgASwC6AEsAuwC7AEsATQC7AE0AvAC8AE0ATwC8AE8AvQC9AE8AUQC9AFEAvgC+AFEAUwC+AFMAvwC/AFMASAC/AEgAugDAAMEAwgDAAMIAwwDDAMIAxADDAMQAxQDFAMQAxgDFAMYAxwDHAMYAwQDHAMEAwADDAMUAxwDDAMcAwADEAMIAwQDEAMEAxgDIAMkAygDIAMoAywDLAMoAzADLAMwAzQDNAMwAzgDNAM4AzwDPAM4AyQDPAMkAyADLAM0AzwDLAM8AyADMAMoAyQDMAMkAzgDQANEA0gDQANIA0wDUANUA1gDUANYA1wDYANkA2gDYANoA2wDcAN0A3gDcAN4A3wDgAOEA4gDgAOIA4wDkANMA3ADSANoA3QDlAN8A4ADZAOEA3gDmANcA0ADbANEA1gDnAOMA1ADYANUA4gDlAOQA3ADlANwA3wDTANIA3QDTAN0A3ADaANkA3gDaAN4A3QDhAOAA3wDhAN8A3gDnAOUA4ADnAOAA4wDZANgA4gDZAOIA4QDVANQA4wDVAOMA4gDmAOcA1ADmANQA1wDYANsA1gDYANYA1QDRANAA1wDRANcA1gDkAOYA0ADkANAA0wDbANoA0gDbANIA0QDlAOcA5gDlAOYA5ADoAOkA6gDoAOoA6wDsAO0A7gDsAO4A7wDwAPEA8gDwAPIA8wD0APUA9gD0APYA9wD4APkA+gD4APoA+wD8AOsA9ADqAPIA9QD9APcA+ADxAPkA9gD+AO8A6ADzAOkA7gD/APsA7ADwAO0A+gD9APwA9AD9APQA9wDrAOoA9QDrAPUA9ADyAPEA9gDyAPYA9QD5APgA9wD5APcA9gD/AP0A+AD/APgA+wDxAPAA+gDxAPoA+QDtAOwA+wDtAPsA+gD+AP8A7AD+AOwA7wDwAPMA7gDwAO4A7QDpAOgA7wDpAO8A7gD8AP4A6AD8AOgA6wDzAPIA6gDzAOoA6QD9AP8A/gD9AP4A/AAAAQEBAgEAAQIBAwEDAQIBBAEDAQQBBQEFAQQBBgEFAQYBBwEHAQYBCAEHAQgBCQEJAQgBCgEJAQoBCwELAQoBAQELAQEBAAEBAQwBDQEBAQ0BAgECAQ0BDgECAQ4BBAEEAQ4BDwEEAQ8BBgEGAQ8BEAEGARABCAEIARABEQEIAREBCgEKAREBDAEKAQwBAQEMARIBEwEMARMBDQENARMBFAENARQBDgEOARQBFQEOARUBDwEPARUBFgEPARYBEAEQARYBFwEQARcBEQERARcBEgERARIBDAESARgBGQESARkBEwETARkBGgETARoBFAEUARoBGwEUARsBFQEVARsBHAEVARwBFgEWARwBHQEWAR0BFwEXAR0BGAEXARgBEgEYAR4BHwEYAR8BGQEZAR8BIAEZASABGgEaASABIQEaASEBGwEbASEBIgEbASIBHAEcASIBIwEcASMBHQEdASMBHgEdAR4BGAEeASQBJQEeASUBHwEfASUBJgEfASYBIAEgASYBJwEgAScBIQEhAScBKAEhASgBIgEiASgBKQEiASkBIwEjASkBJAEjASQBHgEkASoBKwEkASsBJQElASsBLAElASwBJgEmASwBLQEmAS0BJwEnAS0BLgEnAS4BKAEoAS4BLwEoAS8BKQEpAS8BKgEpASoBJAEqATABMQEqATEBKwErATEBMgErATIBLAEsATIBMwEsATMBLQEtATMBNAEtATQBLgEuATQBNQEuATUBLwEvATUBMAEvATABKgEwATYBNwEwATcBMQExATcBOAExATgBMgEyATgBOQEyATkBMwEzATkBOgEzAToBNAE0AToBOwE0ATsBNQE1ATsBNgE1ATYBMAE2ATwBPQE2AT0BNwE3AT0BPgE3AT4BOAE4AT4BPwE4AT8BOQE5AT8BQAE5AUABOgE6AUABQQE6AUEBOwE7AUEBPAE7ATwBNgE8AUIBQwE8AUMBPQE9AUMBRAE9AUQBPgE+AUQBRQE+AUUBPwE/AUUBRgE/AUYBQAFAAUYBRwFAAUcBQQFBAUcBQgFBAUIBPAFCAUgBSQFCAUkBQwFDAUkBSgFDAUoBRAFEAUoBSwFEAUsBRQFFAUsBTAFFAUwBRgFGAUwBTQFGAU0BRwFHAU0BSAFHAUgBQgFIAU4BTwFIAU8BSQFJAU8BUAFJAVABSgFKAVABUQFKAVEBSwFLAVEBUgFLAVIBTAFMAVIBUwFMAVMBTQFNAVMBTgFNAU4BSAFOAVQBVQFOAVUBTwFPAVUBVgFPAVYBUAFQAVYBVwFQAVcBUQFRAVcBWAFRAVgBUgFSAVgBWQFSAVkBUwFTAVkBVAFTAVQBTgFUAVoBWwFUAVsBVQFVAVsBXAFVAVwBVgFWAVwBXQFWAV0BVwFXAV0BXgFXAV4BWAFYAV4BXwFYAV8BWQFZAV8BWgFZAVoBVAFaAWABYQFaAWEBWwFbAWEBYgFbAWIBXAFcAWIBYwFcAWMBXQFdAWMBZAFdAWQBXgFeAWQBZQFeAWUBXwFfAWUBYAFfAWABWgFgAWYBZwFgAWcBYQFhAWcBaAFhAWgBYgFiAWgBaQFiAWkBYwFjAWkBagFjAWoBZAFkAWoBawFkAWsBZQFlAWsBZgFlAWYBYAFmAWwBbQFmAW0BZwFnAW0BbgFnAW4BaAFoAW4BbwFoAW8BaQFpAW8BcAFpAXABagFqAXABcQFqAXEBawFrAXEBbAFrAWwBZgFsAXIBcwFsAXMBbQFtAXMBdAFtAXQBbgFuAXQBdQFuAXUBbwFvAXUBdgFvAXYBcAFwAXYBdwFwAXcBcQFxAXcBcgFxAXIBbAFyAQABAwFyAQMBcwFzAQMBBQFzAQUBdAF0AQUBBwF0AQcBdQF1AQcBCQF1AQkBdgF2AQkBCwF2AQsBdwF3AQsBAAF3AQABcgF4AXkBegF4AXoBewF7AXoBfAF7AXwBfQF9AXwBfgF9AX4BfwF/AX4BeQF/AXkBeAF7AX0BfwF7AX8BeAF8AXoBeQF8AXkBfgGAAYEBggGAAYIBgwGDAYIBhAGDAYQBhQGFAYQBhgGFAYYBhwGHAYYBgQGHAYEBgAGDAYUBhwGDAYcBgAGEAYIBgQGEAYEBhgGIAYkBigGIAYoBiwGMAY0BjgGMAY4BjwGQAZEBkgGQAZIBkwGUAZUBlgGUAZYBlwGYAZkBmgGYAZoBmwGcAYsBlAGKAZIBlQGdAZcBmAGRAZkBlgGeAY8BiAGTAYkBjgGfAZsBjAGQAY0BmgGdAZwBlAGdAZQBlwGLAYoBlQGLAZUBlAGSAZEBlgGSAZYBlQGZAZgBlwGZAZcBlgGfAZ0BmAGfAZgBmwGRAZABmgGRAZoBmQGNAYwBmwGNAZsBmgGeAZ8BjAGeAYwBjwGQAZMBjgGQAY4BjQGJAYgBjwGJAY8BjgGcAZ4BiAGcAYgBiwGTAZIBigGTAYoBiQGdAZ8BngGdAZ4BnAE=",O_="cAHoJpDoAADyI5Do5A6DG5DogxvkDpDo8iMAAJDo6CYc8ZDo8iN95JDogxsO3JDo5A4Y2ZDoAAAO3JDoHPF95JDofeQc8ZDoDtwAAJDoGNnkDpDoDtyDG5DofeTyI5DoHPFoLujqAADgKujqwhHgKujqPu7QIOjqMN/CEejqINUAAOjqmNE+7ujqINUw3+jqMN8g1ejqPu6Y0ejqAAAg1ejqwhEw3+jq0CA+7ujq4CoAAOjqaC7CEejq4CrQIOjq0CBoLhDwAADgKhDwwhHgKhDwPu7QIBDwMN/CERDwINUAABDwmNE+7hDwINUw3xDwMN8g1RDwPu6Y0RDwAAAg1RDwwhEw3xDw0CA+7hDw4CoAABDwaC7CERDw4CrQIBDw0CDoJnjxAADyI3jx5A7yI3jxHPGDG3jxfeTkDnjxDtwAAHjxGNkc8XjxDtx95HjxfeQO3HjxHPEY2XjxAAAO3Hjx5A595Hjxgxsc8Xjx8iMAAHjx6CbkDnjx8iODG3jxgxtIITj1AAC/Hjj1vAy/Hjj1RPOJFzj1d+i8DDj1QeEAADj1uN5E8zj1QeF36Dj1d+hB4Tj1RPO43jj1AABB4Tj1vAx36Dj1iRdE8zj1vx4AADj1SCG8DDj1vx6JFzj1iRcAHtgJAAC3G9gJewu3G9gJhfQ3FdgJyep7C9gJSeQAANgJAOKF9NgJSeTJ6tgJyepJ5NgJhfQA4tgJAABJ5NgJewvJ6tgJNxWF9NgJtxsAANgJAB57C9gJtxs3FdgJNxXoJqgMAADyI6gM5A7yI6gMHPGDG6gMfeTkDqgMDtwAAKgMGNkc8agMDtx95KgMfeQO3KgMHPEY2agMAAAO3KgM5A595KgMgxsc8agM8iMAAKgM6CbkDqgM8iODG6gMgxvoJgAPAADyIwAP5A7yIwAPHPGDGwAPfeTkDgAPDtwAAAAPGNkc8QAPDtx95AAPfeQO3AAPHPEY2QAPAAAO3AAP5A595AAPgxsc8QAP8iMAAAAP6CbkDgAP8iODGwAPgxvAIWgQAAAuH2gQ6gwuH2gQFvPdF2gQI+jqDGgQ0uAAAGgQQN4W82gQ0uAj6GgQI+jS4GgQFvNA3mgQAADS4GgQ6gwj6GgQ3RcW82gQLh8AAGgQwCHqDGgQLh/dF2gQ3RfAIZAVAAAuH5AV6gwuH5AVFvPdF5AVI+jqDJAV0uAAAJAVQN4W85AV0uAj6JAVI+jS4JAVFvNA3pAVAADS4JAV6gwj6JAV3RcW85AVLh8AAJAVwCHqDJAVLh/dF5AV3RcAHnAXAAC3G3AXewu3G3AXhfQ3FXAXyep7C3AXSeQAAHAXAOKF9HAXSeTJ6nAXyepJ5HAXhfQA4nAXAABJ5HAXewvJ6nAXNxWF9HAXtxsAAHAXAB57C3AXtxs3FXAXNxXsIqTywAPsIlwNwAPEHVwNwAPEHaTywAPMJKTyIP7MJFwNIP7MJFwN4AHMJKTy4AHsIjwPIP7EHTwPIP7EHTwP4AHsIjwP4AHkG6Ty4AHkG1wN4AHkG1wNIP7kG6TyIP7EHaTyQPzEHVwNQPzsIlwNQPzsIqTyQPzEHcTw4AHEHcTwIP7sIsTw4AHsIsTwIP5YG6Ty9elYG1wN9emzF1wNm+2zF6Tym+2yGKTyqOSyGFwNqORYG1wNTudYG6TyTudeFzwP++W5EzwPoOlgFjwPR+wFGjwPougMFaTym+0MFVwNm+1lElwN9OplEqTy9OplEqTyTehlElwNTegLFlwNqOQLFqTyqORgFsTwR+y5E8TwoOkFGsTwouheF8Tw++XAA6TyFN3AA1wNFN3AA1wNPOLAA6TyPOIg/qTyNNsg/lwNNNvgAVwNNNvgAaTyNNsg/jwPFN0g/jwPPOLgATwPPOLgATwPFN3gAaTyHOTgAVwNHOQg/lwNHOQg/qTyHORA/KTyPOJA/FwNPOJA/FwNFN1A/KTyFN3gAcTwPOIg/sTwPOLgAcTwFN0g/sTwFN316aTyqOT16VwNqOSb7VwNTeib7aTyTeio5KTyTueo5FwNTudO51wNqORO56TyqOT75TwPouig6TwPR+xH7DwPoOmi6DwP++Wb7aTy9Oqb7VwN9Or06lwNm+306qTym+1N6KTym+1N6FwNm+2o5FwN9emo5KTy9elH7MTwoOmg6cTwR+yi6MTw++X75cTwougU3aTyQPwU3VwNQPw84lwNQPw84qTyQPw026Ty4AE021wN4AE021wNIP4026TyIP4U3TwP4AE84jwP4AE84jwPIP4U3TwPIP4c5KTyIP4c5FwNIP4c5FwN4AEc5KTy4AE84qTywAM84lwNwAMU3VwNwAMU3aTywAM84sTwIP484sTw4AEU3cTwIP4U3cTw4AGo5KTyCxao5FwNCxZN6FwNZRJN6KTyZRJO56TyWBtO51wNWBuo5FwNshio5KTyshii6DwPBRpH7DwPYBag6TwPuRP75TwPXhf06qTyZRL06lwNZRKb7VwNDBWb7aTyDBWb7aTysxeb7VwNsxf16VwNWBv16aTyWBug6cTwuRNH7MTwYBb75cTwXhei6MTwBRpA/KTy7CJA/FwN7CJA/FwNxB1A/KTyxB3gAaTyzCTgAVwNzCQg/lwNzCQg/qTyzCTgATwP7CLgATwPxB0g/jwPxB0g/jwP7CIg/qTy5Bsg/lwN5BvgAVwN5BvgAaTy5BvAA6TyxB3AA1wNxB3AA1wN7CLAA6Ty7CIg/sTwxB3gAcTwxB0g/sTw7CLgAcTw7CILFqTyWBsLFlwNWBtlElwNsxdlEqTysxdYG6TyshhYG1wNshiyGFwNWBuyGKTyWBsFGjwPXhdgFjwPuRO5EzwPYBZeFzwPBRplEqTyDBVlElwNDBUMFVwNZRIMFaTyZRKzF6TyZRKzF1wNZRJYG1wNCxZYG6TyCxa5E8TwYBZgFsTwuRNeF8TwBRoFGsTwXhcAAAEAAgACAAMABAAEAAUABgAGAAcACAAIAAkACgAKAAsADAAMAA0ADgAOAA8AAAAAAAIABAAEAAYACAAIAAoADAAMAA4AAAAAAAQACAAIAAwAAAABAAAAEAABABAAEQAAAA8AEgAAABIAEAAPAA4AEwAPABMAEgAOAA0AFAAOABQAEwANAAwAFQANABUAFAAMAAsAFgAMABYAFQALAAoAFwALABcAFgAKAAkAGAAKABgAFwAJAAgAGQAJABkAGAAIAAcAGgAIABoAGQAHAAYAGwAHABsAGgAGAAUAHAAGABwAGwAFAAQAHQAFAB0AHAAEAAMAHgAEAB4AHQADAAIAHwADAB8AHgACAAEAEQACABEAHwARABAAIAARACAAIQAQABIAIgAQACIAIAASABMAIwASACMAIgATABQAJAATACQAIwAUABUAJQAUACUAJAAVABYAJgAVACYAJQAWABcAJwAWACcAJgAXABgAKAAXACgAJwAYABkAKQAYACkAKAAZABoAKgAZACoAKQAaABsAKwAaACsAKgAbABwALAAbACwAKwAcAB0ALQAcAC0ALAAdAB4ALgAdAC4ALQAeAB8ALwAeAC8ALgAfABEAIQAfACEALwAhACAAMAAhADAAMQAgACIAMgAgADIAMAAiACMAMwAiADMAMgAjACQANAAjADQAMwAkACUANQAkADUANAAlACYANgAlADYANQAmACcANwAmADcANgAnACgAOAAnADgANwAoACkAOQAoADkAOAApACoAOgApADoAOQAqACsAOwAqADsAOgArACwAPAArADwAOwAsAC0APQAsAD0APAAtAC4APgAtAD4APQAuAC8APwAuAD8APgAvACEAMQAvADEAPwAxADAAQAAxAEAAQQAwADIAQgAwAEIAQAAyADMAQwAyAEMAQgAzADQARAAzAEQAQwA0ADUARQA0AEUARAA1ADYARgA1AEYARQA2ADcARwA2AEcARgA3ADgASAA3AEgARwA4ADkASQA4AEkASAA5ADoASgA5AEoASQA6ADsASwA6AEsASgA7ADwATAA7AEwASwA8AD0ATQA8AE0ATAA9AD4ATgA9AE4ATQA+AD8ATwA+AE8ATgA/ADEAQQA/AEEATwBBAEAAUABBAFAAUQBAAEIAUgBAAFIAUABCAEMAUwBCAFMAUgBDAEQAVABDAFQAUwBEAEUAVQBEAFUAVABFAEYAVgBFAFYAVQBGAEcAVwBGAFcAVgBHAEgAWABHAFgAVwBIAEkAWQBIAFkAWABJAEoAWgBJAFoAWQBKAEsAWwBKAFsAWgBLAEwAXABLAFwAWwBMAE0AXQBMAF0AXABNAE4AXgBNAF4AXQBOAE8AXwBOAF8AXgBPAEEAUQBPAFEAXwBRAFAAYABRAGAAYQBQAFIAYgBQAGIAYABSAFMAYwBSAGMAYgBTAFQAZABTAGQAYwBUAFUAZQBUAGUAZABVAFYAZgBVAGYAZQBWAFcAZwBWAGcAZgBXAFgAaABXAGgAZwBYAFkAaQBYAGkAaABZAFoAagBZAGoAaQBaAFsAawBaAGsAagBbAFwAbABbAGwAawBcAF0AbQBcAG0AbABdAF4AbgBdAG4AbQBeAF8AbwBeAG8AbgBfAFEAYQBfAGEAbwBhAGAAcABhAHAAcQBgAGIAcgBgAHIAcABiAGMAcwBiAHMAcgBjAGQAdABjAHQAcwBkAGUAdQBkAHUAdABlAGYAdgBlAHYAdQBmAGcAdwBmAHcAdgBnAGgAeABnAHgAdwBoAGkAeQBoAHkAeABpAGoAegBpAHoAeQBqAGsAewBqAHsAegBrAGwAfABrAHwAewBsAG0AfQBsAH0AfABtAG4AfgBtAH4AfQBuAG8AfwBuAH8AfgBvAGEAcQBvAHEAfwBxAHAAgABxAIAAgQBwAHIAggBwAIIAgAByAHMAgwByAIMAggBzAHQAhABzAIQAgwB0AHUAhQB0AIUAhAB1AHYAhgB1AIYAhQB2AHcAhwB2AIcAhgB3AHgAiAB3AIgAhwB4AHkAiQB4AIkAiAB5AHoAigB5AIoAiQB6AHsAiwB6AIsAigB7AHwAjAB7AIwAiwB8AH0AjQB8AI0AjAB9AH4AjgB9AI4AjQB+AH8AjwB+AI8AjgB/AHEAgQB/AIEAjwCBAIAAkACBAJAAkQCAAIIAkgCAAJIAkACCAIMAkwCCAJMAkgCDAIQAlACDAJQAkwCEAIUAlQCEAJUAlACFAIYAlgCFAJYAlQCGAIcAlwCGAJcAlgCHAIgAmACHAJgAlwCIAIkAmQCIAJkAmACJAIoAmgCJAJoAmQCKAIsAmwCKAJsAmgCLAIwAnACLAJwAmwCMAI0AnQCMAJ0AnACNAI4AngCNAJ4AnQCOAI8AnwCOAJ8AngCPAIEAkQCPAJEAnwCRAJAAoACRAKAAoQCQAJIAogCQAKIAoACSAJMAowCSAKMAogCTAJQApACTAKQAowCUAJUApQCUAKUApACVAJYApgCVAKYApQCWAJcApwCWAKcApgCXAJgAqACXAKgApwCYAJkAqQCYAKkAqACZAJoAqgCZAKoAqQCaAJsAqwCaAKsAqgCbAJwArACbAKwAqwCcAJ0ArQCcAK0ArACdAJ4ArgCdAK4ArQCeAJ8ArwCeAK8ArgCfAJEAoQCfAKEArwChAKAAogCiAKMApACkAKUApgCmAKcAqACoAKkAqgCqAKsArACsAK0ArgCuAK8AoQChAKIApACkAKYAqACoAKoArACsAK4AoQChAKQAqACoAKwAoQCwALEAsgCwALIAswC0ALUAtgC0ALYAtwC4ALkAugC4ALoAuwC8AL0AvgC8AL4AvwDAAMEAwgDAAMIAwwDEALMAvACyALoAvQDFAL8AwAC5AMEAvgDGALcAsAC7ALEAtgDHAMMAtAC4ALUAwgDFAMQAvADFALwAvwCzALIAvQCzAL0AvAC6ALkAvgC6AL4AvQDBAMAAvwDBAL8AvgDHAMUAwADHAMAAwwC5ALgAwgC5AMIAwQC1ALQAwwC1AMMAwgDGAMcAtADGALQAtwC4ALsAtgC4ALYAtQCxALAAtwCxALcAtgDEAMYAsADEALAAswC7ALoAsgC7ALIAsQDFAMcAxgDFAMYAxADIAMkAygDIAMoAywDMAM0AzgDMAM4AzwDQANEA0gDQANIA0wDUANUA1gDUANYA1wDYANkA2gDYANoA2wDcAMsA1ADKANIA1QDdANcA2ADRANkA1gDeAM8AyADTAMkAzgDfANsAzADQAM0A2gDdANwA1ADdANQA1wDLAMoA1QDLANUA1ADSANEA1gDSANYA1QDZANgA1wDZANcA1gDfAN0A2ADfANgA2wDRANAA2gDRANoA2QDNAMwA2wDNANsA2gDeAN8AzADeAMwAzwDQANMAzgDQAM4AzQDJAMgAzwDJAM8AzgDcAN4AyADcAMgAywDTANIAygDTAMoAyQDdAN8A3gDdAN4A3ADgAOEA4gDgAOIA4wDkAOUA5gDkAOYA5wDoAOkA6gDoAOoA6wDsAO0A7gDsAO4A7wDwAPEA8gDwAPIA8wD0AOMA7ADiAOoA7QD1AO8A8ADpAPEA7gD2AOcA4ADrAOEA5gD3APMA5ADoAOUA8gD1APQA7AD1AOwA7wDjAOIA7QDjAO0A7ADqAOkA7gDqAO4A7QDxAPAA7wDxAO8A7gD3APUA8AD3APAA8wDpAOgA8gDpAPIA8QDlAOQA8wDlAPMA8gD2APcA5AD2AOQA5wDoAOsA5gDoAOYA5QDhAOAA5wDhAOcA5gD0APYA4AD0AOAA4wDrAOoA4gDrAOIA4QD1APcA9gD1APYA9AD4APkA+gD4APoA+wD8AP0A/gD8AP4A/wAAAQEBAgEAAQIBAwEEAQUBBgEEAQYBBwEIAQkBCgEIAQoBCwEMAfsABAH6AAIBBQENAQcBCAEBAQkBBgEOAf8A+AADAfkA/gAPAQsB/AAAAf0ACgENAQwBBAENAQQBBwH7APoABQH7AAUBBAECAQEBBgECAQYBBQEJAQgBBwEJAQcBBgEPAQ0BCAEPAQgBCwEBAQABCgEBAQoBCQH9APwACwH9AAsBCgEOAQ8B/AAOAfwA/wAAAQMB/gAAAf4A/QD5APgA/wD5AP8A/gAMAQ4B+AAMAfgA+wADAQIB+gADAfoA+QANAQ8BDgENAQ4BDAEQAREBEgEQARIBEwEUARUBFgEUARYBFwEYARkBGgEYARoBGwEcAR0BHgEcAR4BHwEgASEBIgEgASIBIwEkARMBHAESARoBHQElAR8BIAEZASEBHgEmARcBEAEbAREBFgEnASMBFAEYARUBIgElASQBHAElARwBHwETARIBHQETAR0BHAEaARkBHgEaAR4BHQEhASABHwEhAR8BHgEnASUBIAEnASABIwEZARgBIgEZASIBIQEVARQBIwEVASMBIgEmAScBFAEmARQBFwEYARsBFgEYARYBFQERARABFwERARcBFgEkASYBEAEkARABEwEbARoBEgEbARIBEQElAScBJgElASYBJAEoASkBKgEoASoBKwEsAS0BLgEsAS4BLwEwATEBMgEwATIBMwE0ATUBNgE0ATYBNwE4ATkBOgE4AToBOwE8ASsBNAEqATIBNQE9ATcBOAExATkBNgE+AS8BKAEzASkBLgE/ATsBLAEwAS0BOgE9ATwBNAE9ATQBNwErASoBNQErATUBNAEyATEBNgEyATYBNQE5ATgBNwE5ATcBNgE/AT0BOAE/ATgBOwExATABOgExAToBOQEtASwBOwEtATsBOgE+AT8BLAE+ASwBLwEwATMBLgEwAS4BLQEpASgBLwEpAS8BLgE8AT4BKAE8ASgBKwEzATIBKgEzASoBKQE9AT8BPgE9AT4BPAFAAUEBQgFAAUIBQwFEAUUBRgFEAUYBRwFIAUkBSgFIAUoBSwFMAU0BTgFMAU4BTwFQAVEBUgFQAVIBUwFUAUMBTAFCAUoBTQFVAU8BUAFJAVEBTgFWAUcBQAFLAUEBRgFXAVMBRAFIAUUBUgFVAVQBTAFVAUwBTwFDAUIBTQFDAU0BTAFKAUkBTgFKAU4BTQFRAVABTwFRAU8BTgFXAVUBUAFXAVABUwFJAUgBUgFJAVIBUQFFAUQBUwFFAVMBUgFWAVcBRAFWAUQBRwFIAUsBRgFIAUYBRQFBAUABRwFBAUcBRgFUAVYBQAFUAUABQwFLAUoBQgFLAUIBQQFVAVcBVgFVAVYBVAFYAVkBWgFYAVoBWwFcAV0BXgFcAV4BXwFgAWEBYgFgAWIBYwFkAWUBZgFkAWYBZwFoAWkBagFoAWoBawFsAVsBZAFaAWIBZQFtAWcBaAFhAWkBZgFuAV8BWAFjAVkBXgFvAWsBXAFgAV0BagFtAWwBZAFtAWQBZwFbAVoBZQFbAWUBZAFiAWEBZgFiAWYBZQFpAWgBZwFpAWcBZgFvAW0BaAFvAWgBawFhAWABagFhAWoBaQFdAVwBawFdAWsBagFuAW8BXAFuAVwBXwFgAWMBXgFgAV4BXQFZAVgBXwFZAV8BXgFsAW4BWAFsAVgBWwFjAWIBWgFjAVoBWQFtAW8BbgFtAW4BbAE=",Q_="UAFwJpDoAAAhJZDo8wlKIZDoOBMuG5DoLhs4E5DoSiHzCZDoISUAAJDocCYN9pDoISXI7JDoSiHS5JDoLhu23pDoOBPf2pDo8wmQ2ZDoAADf2pDoDfa23pDoyOzS5JDo0uTI7JDott4N9pDo39oAAJDokNnzCZDo39o4E5Dott4uG5Do0uRKIZDoyOwhJZDoDfbgLvjpAABHLfjpIgxHLfjp3vOYKPjpkOglIfjp295wF/jpaNciDPjpudIAAPjpINHe8/jpudKQ6PjpaNfb3vjp295o1/jpkOi50vjp3vMg0fjpAAC50vjpIgxo1/jpcBfb3vjpJSGQ6PjpmCje8/jpRy0AAPjp4C4iDPjpRy1wF/jpmCglIfjpJSGYKPjpcBfgLlDsAABHLVDsIgxHLVDs3vOYKFDskOglIVDs295wF1DsaNciDFDsudIAAFDsINHe81DsudKQ6FDsaNfb3lDs295o11DskOi50lDs3vMg0VDsAAC50lDsIgxo11DscBfb3lDsJSGQ6FDsmCje81DsRy0AAFDs4C4iDFDsRy1wF1DsmCglIVDsJSGYKFDscBcQLMjsAACQKsjsZwuQKsjsmfQpJsjs+OkoH8js2OAIFsjs19lnC8jscNUAAMjs8NOZ9MjscNX46cjs19nY4Mjs2ODX2cjs+Olw1cjsmfTw08jsAABw1cjsZwvX2cjsCBbY4MjsKB/46cjsKSaZ9MjskCoAAMjsECxnC8jskCoIFsjsKSYoH8jsKB8pJsjsCBYQLPAPAACQKvAPZwuQKvAPmfQpJvAP+OkoH/AP2OAIFvAP19lnC/APcNUAAPAP8NOZ9PAPcNX46fAP19nY4PAP2ODX2fAP+Olw1fAPmfTw0/APAABw1fAPZwvX2fAPCBbY4PAPKB/46fAPKSaZ9PAPkCoAAPAPECxnC/APkCoIFvAPKSYoH/APKB8pJvAPCBZoLlgRAADTLFgRAwzTLFgR/fMwKFgRzOjQIFgRMN80F1gR0NcDDFgRLdMAAFgRmNH981gRLdPM6FgR0Ncw31gRMN/Q11gRzOgt01gR/fOY0VgRAAAt01gRAwzQ11gRNBcw31gR0CDM6FgRMCj981gR0ywAAFgRaC4DDFgR0yw0F1gRMCjQIFgR0CAwKFgRNBdoLkgSAADTLEgSAwzTLEgS/fMwKEgSzOjQIEgSMN80F0gS0NcDDEgSLdMAAEgSmNH980gSLdPM6EgS0Ncw30gSMN/Q10gSzOgt00gS/fOY0UgSAAAt00gSAwzQ10gSNBcw30gS0CDM6EgSMCj980gS0ywAAEgSaC4DDEgS0yw0F0gSMCjQIEgS0CAwKEgSNBcQLDgTAACQKjgTZwuQKjgTmfQpJjgT+OkoHzgT2OAIFjgT19lnCzgTcNUAADgT8NOZ9DgTcNX46TgT19nY4DgT2ODX2TgT+Olw1TgTmfTw0zgTAABw1TgTZwvX2TgTCBbY4DgTKB/46TgTKSaZ9DgTkCoAADgTECxnCzgTkCoIFjgTKSYoHzgTKB8pJjgTCBYQLPgWAACQKvgWZwuQKvgWmfQpJvgW+OkoH/gW2OAIFvgW19lnC/gWcNUAAPgW8NOZ9PgWcNX46fgW19nY4PgW2ODX2fgW+Olw1fgWmfTw0/gWAABw1fgWZwvX2fgWCBbY4PgWKB/46fgWKSaZ9PgWkCoAAPgWECxnC/gWkCoIFvgWKSYoH/gWKB8pJvgWCBbIKHAXAABkJ3AXjgpkJ3AXcvVRI3AXnOvWHHAXKuNkFHAXr9yOCnAXnNgAAHAXONdy9XAXnNic63AXr9wq43AXKuOv3HAXnOuc2HAXcvU413AXAACc2HAXjgqv3HAXZBQq43AX1hyc63AXUSNy9XAXZCcAAHAXyCiOCnAXZCdkFHAXUSPWHHAX1hxRI3AXZBTQL4zsWALQL7QAWAJQKLQAWAJQKIzsWAL8MIzs1P78MLQA1P78MLQALAH8MIzsLAHQL+AB1P5QKOAB1P5QKOABLAHQL+ABLAEkJ4zsLAEkJ7QALAEkJ7QA1P4kJ4zs1P5QKIzsqP1QKLQAqP3QL7QAqP3QL4zsqP1QKGDrLAFQKGDr1P7QL2DrLAHQL2Dr1P5YAozsMNBYArQAMNBYArQAsNdYAozssNfU/ozsBM/U/rQABM8sAbQABM8sAYzsBM/U/uABMNDU/uABsNcsAeABsNcsAeABMNAsAYzs3NgsAbQA3NjU/rQA3NjU/ozs3Nio/YzssNeo/bQAsNeo/bQAMNCo/YzsMNAsAWDrsNfU/mDrsNcsAWDrMNDU/mDrMNAw0IzsqP0w0LQAqP2w17QAqP2w14zsqP0Ez4zsLAEEz7QALAEEz7QA1P4Ez4zs1P4w0OABLAGw1+ABLAGw1+AB1P4w0OAB1P7c2Izs1P7c2LQA1P7c2LQALAHc2IzsLAGw14zsWAKw17QAWAIw0LQAWAIw0IzsWAKw12Dr1P6w12DrLAEw0GDr1P4w0GDrLAGo/Yzs0C+o/bQA0C+o/bQAUCio/YzsUCgsAYzs/DAsAbQA/DDU/rQA/DDU/ozs/DAsAeAB0C8sAeABUCjU/uABUCjU/uAB0C/U/ozsJCfU/rQAJCcsAbQAJCcsAYzsJCdYAozsUChYArQAUChYArQA0C9YAozs0C/U/mDrUCgsAWDrUCjU/mDr0C8sAWDr0C8AAAEAAgACAAMABAAEAAUABgAGAAcACAAIAAkACgAKAAsADAAMAA0ADgAOAA8AEAAQABEAEgASABMAFAAUABUAFgAWABcAAAAAAAIABAAEAAYACAAIAAoADAAMAA4AEAAQABIAFAAUABYAAAAAAAQACAAIAAwAEAAQABQAAAAIABAAAAABAAAAGAABABgAGQAAABcAGgAAABoAGAAXABYAGwAXABsAGgAWABUAHAAWABwAGwAVABQAHQAVAB0AHAAUABMAHgAUAB4AHQATABIAHwATAB8AHgASABEAIAASACAAHwARABAAIQARACEAIAAQAA8AIgAQACIAIQAPAA4AIwAPACMAIgAOAA0AJAAOACQAIwANAAwAJQANACUAJAAMAAsAJgAMACYAJQALAAoAJwALACcAJgAKAAkAKAAKACgAJwAJAAgAKQAJACkAKAAIAAcAKgAIACoAKQAHAAYAKwAHACsAKgAGAAUALAAGACwAKwAFAAQALQAFAC0ALAAEAAMALgAEAC4ALQADAAIALwADAC8ALgACAAEAGQACABkALwAZABgAMAAZADAAMQAYABoAMgAYADIAMAAaABsAMwAaADMAMgAbABwANAAbADQAMwAcAB0ANQAcADUANAAdAB4ANgAdADYANQAeAB8ANwAeADcANgAfACAAOAAfADgANwAgACEAOQAgADkAOAAhACIAOgAhADoAOQAiACMAOwAiADsAOgAjACQAPAAjADwAOwAkACUAPQAkAD0APAAlACYAPgAlAD4APQAmACcAPwAmAD8APgAnACgAQAAnAEAAPwAoACkAQQAoAEEAQAApACoAQgApAEIAQQAqACsAQwAqAEMAQgArACwARAArAEQAQwAsAC0ARQAsAEUARAAtAC4ARgAtAEYARQAuAC8ARwAuAEcARgAvABkAMQAvADEARwAxADAASAAxAEgASQAwADIASgAwAEoASAAyADMASwAyAEsASgAzADQATAAzAEwASwA0ADUATQA0AE0ATAA1ADYATgA1AE4ATQA2ADcATwA2AE8ATgA3ADgAUAA3AFAATwA4ADkAUQA4AFEAUAA5ADoAUgA5AFIAUQA6ADsAUwA6AFMAUgA7ADwAVAA7AFQAUwA8AD0AVQA8AFUAVAA9AD4AVgA9AFYAVQA+AD8AVwA+AFcAVgA/AEAAWAA/AFgAVwBAAEEAWQBAAFkAWABBAEIAWgBBAFoAWQBCAEMAWwBCAFsAWgBDAEQAXABDAFwAWwBEAEUAXQBEAF0AXABFAEYAXgBFAF4AXQBGAEcAXwBGAF8AXgBHADEASQBHAEkAXwBJAEgAYABJAGAAYQBIAEoAYgBIAGIAYABKAEsAYwBKAGMAYgBLAEwAZABLAGQAYwBMAE0AZQBMAGUAZABNAE4AZgBNAGYAZQBOAE8AZwBOAGcAZgBPAFAAaABPAGgAZwBQAFEAaQBQAGkAaABRAFIAagBRAGoAaQBSAFMAawBSAGsAagBTAFQAbABTAGwAawBUAFUAbQBUAG0AbABVAFYAbgBVAG4AbQBWAFcAbwBWAG8AbgBXAFgAcABXAHAAbwBYAFkAcQBYAHEAcABZAFoAcgBZAHIAcQBaAFsAcwBaAHMAcgBbAFwAdABbAHQAcwBcAF0AdQBcAHUAdABdAF4AdgBdAHYAdQBeAF8AdwBeAHcAdgBfAEkAYQBfAGEAdwBhAGAAeABhAHgAeQBgAGIAegBgAHoAeABiAGMAewBiAHsAegBjAGQAfABjAHwAewBkAGUAfQBkAH0AfABlAGYAfgBlAH4AfQBmAGcAfwBmAH8AfgBnAGgAgABnAIAAfwBoAGkAgQBoAIEAgABpAGoAggBpAIIAgQBqAGsAgwBqAIMAggBrAGwAhABrAIQAgwBsAG0AhQBsAIUAhABtAG4AhgBtAIYAhQBuAG8AhwBuAIcAhgBvAHAAiABvAIgAhwBwAHEAiQBwAIkAiABxAHIAigBxAIoAiQByAHMAiwByAIsAigBzAHQAjABzAIwAiwB0AHUAjQB0AI0AjAB1AHYAjgB1AI4AjQB2AHcAjwB2AI8AjgB3AGEAeQB3AHkAjwB5AHgAkAB5AJAAkQB4AHoAkgB4AJIAkAB6AHsAkwB6AJMAkgB7AHwAlAB7AJQAkwB8AH0AlQB8AJUAlAB9AH4AlgB9AJYAlQB+AH8AlwB+AJcAlgB/AIAAmAB/AJgAlwCAAIEAmQCAAJkAmACBAIIAmgCBAJoAmQCCAIMAmwCCAJsAmgCDAIQAnACDAJwAmwCEAIUAnQCEAJ0AnACFAIYAngCFAJ4AnQCGAIcAnwCGAJ8AngCHAIgAoACHAKAAnwCIAIkAoQCIAKEAoACJAIoAogCJAKIAoQCKAIsAowCKAKMAogCLAIwApACLAKQAowCMAI0ApQCMAKUApACNAI4ApgCNAKYApQCOAI8ApwCOAKcApgCPAHkAkQCPAJEApwCRAJAAqACRAKgAqQCQAJIAqgCQAKoAqACSAJMAqwCSAKsAqgCTAJQArACTAKwAqwCUAJUArQCUAK0ArACVAJYArgCVAK4ArQCWAJcArwCWAK8ArgCXAJgAsACXALAArwCYAJkAsQCYALEAsACZAJoAsgCZALIAsQCaAJsAswCaALMAsgCbAJwAtACbALQAswCcAJ0AtQCcALUAtACdAJ4AtgCdALYAtQCeAJ8AtwCeALcAtgCfAKAAuACfALgAtwCgAKEAuQCgALkAuAChAKIAugChALoAuQCiAKMAuwCiALsAugCjAKQAvACjALwAuwCkAKUAvQCkAL0AvAClAKYAvgClAL4AvQCmAKcAvwCmAL8AvgCnAJEAqQCnAKkAvwCpAKgAwACpAMAAwQCoAKoAwgCoAMIAwACqAKsAwwCqAMMAwgCrAKwAxACrAMQAwwCsAK0AxQCsAMUAxACtAK4AxgCtAMYAxQCuAK8AxwCuAMcAxgCvALAAyACvAMgAxwCwALEAyQCwAMkAyACxALIAygCxAMoAyQCyALMAywCyAMsAygCzALQAzACzAMwAywC0ALUAzQC0AM0AzAC1ALYAzgC1AM4AzQC2ALcAzwC2AM8AzgC3ALgA0AC3ANAAzwC4ALkA0QC4ANEA0AC5ALoA0gC5ANIA0QC6ALsA0wC6ANMA0gC7ALwA1AC7ANQA0wC8AL0A1QC8ANUA1AC9AL4A1gC9ANYA1QC+AL8A1wC+ANcA1gC/AKkAwQC/AMEA1wDBAMAA2ADBANgA2QDAAMIA2gDAANoA2ADCAMMA2wDCANsA2gDDAMQA3ADDANwA2wDEAMUA3QDEAN0A3ADFAMYA3gDFAN4A3QDGAMcA3wDGAN8A3gDHAMgA4ADHAOAA3wDIAMkA4QDIAOEA4ADJAMoA4gDJAOIA4QDKAMsA4wDKAOMA4gDLAMwA5ADLAOQA4wDMAM0A5QDMAOUA5ADNAM4A5gDNAOYA5QDOAM8A5wDOAOcA5gDPANAA6ADPAOgA5wDQANEA6QDQAOkA6ADRANIA6gDRAOoA6QDSANMA6wDSAOsA6gDTANQA7ADTAOwA6wDUANUA7QDUAO0A7ADVANYA7gDVAO4A7QDWANcA7wDWAO8A7gDXAMEA2QDXANkA7wDZANgA2gDaANsA3ADcAN0A3gDeAN8A4ADgAOEA4gDiAOMA5ADkAOUA5gDmAOcA6ADoAOkA6gDqAOsA7ADsAO0A7gDuAO8A2QDZANoA3ADcAN4A4ADgAOIA5ADkAOYA6ADoAOoA7ADsAO4A2QDZANwA4ADgAOQA6ADoAOwA2QDgAOgA2QDwAPEA8gDwAPIA8wD0APUA9gD0APYA9wD4APkA+gD4APoA+wD8AP0A/gD8AP4A/wAAAQEBAgEAAQIBAwEEAfMA/ADyAPoA/QAFAf8AAAH5AAEB/gAGAfcA8AD7APEA9gAHAQMB9AD4APUAAgEFAQQB/AAFAfwA/wDzAPIA/QDzAP0A/AD6APkA/gD6AP4A/QABAQAB/wABAf8A/gAHAQUBAAEHAQABAwH5APgAAgH5AAIBAQH1APQAAwH1AAMBAgEGAQcB9AAGAfQA9wD4APsA9gD4APYA9QDxAPAA9wDxAPcA9gAEAQYB8AAEAfAA8wD7APoA8gD7APIA8QAFAQcBBgEFAQYBBAEIAQkBCgEIAQoBCwEMAQ0BDgEMAQ4BDwEQAREBEgEQARIBEwEUARUBFgEUARYBFwEYARkBGgEYARoBGwEcAQsBFAEKARIBFQEdARcBGAERARkBFgEeAQ8BCAETAQkBDgEfARsBDAEQAQ0BGgEdARwBFAEdARQBFwELAQoBFQELARUBFAESAREBFgESARYBFQEZARgBFwEZARcBFgEfAR0BGAEfARgBGwERARABGgERARoBGQENAQwBGwENARsBGgEeAR8BDAEeAQwBDwEQARMBDgEQAQ4BDQEJAQgBDwEJAQ8BDgEcAR4BCAEcAQgBCwETARIBCgETAQoBCQEdAR8BHgEdAR4BHAEgASEBIgEgASIBIwEkASUBJgEkASYBJwEoASkBKgEoASoBKwEsAS0BLgEsAS4BLwEwATEBMgEwATIBMwE0ASMBLAEiASoBLQE1AS8BMAEpATEBLgE2AScBIAErASEBJgE3ATMBJAEoASUBMgE1ATQBLAE1ASwBLwEjASIBLQEjAS0BLAEqASkBLgEqAS4BLQExATABLwExAS8BLgE3ATUBMAE3ATABMwEpASgBMgEpATIBMQElASQBMwElATMBMgE2ATcBJAE2ASQBJwEoASsBJgEoASYBJQEhASABJwEhAScBJgE0ATYBIAE0ASABIwErASoBIgErASIBIQE1ATcBNgE1ATYBNAE4ATkBOgE4AToBOwE8AT0BPgE8AT4BPwFAAUEBQgFAAUIBQwFEAUUBRgFEAUYBRwFIAUkBSgFIAUoBSwFMATsBRAE6AUIBRQFNAUcBSAFBAUkBRgFOAT8BOAFDATkBPgFPAUsBPAFAAT0BSgFNAUwBRAFNAUQBRwE7AToBRQE7AUUBRAFCAUEBRgFCAUYBRQFJAUgBRwFJAUcBRgFPAU0BSAFPAUgBSwFBAUABSgFBAUoBSQE9ATwBSwE9AUsBSgFOAU8BPAFOATwBPwFAAUMBPgFAAT4BPQE5ATgBPwE5AT8BPgFMAU4BOAFMATgBOwFDAUIBOgFDAToBOQFNAU8BTgFNAU4BTAE=",k_="GAD8EgTtcBf8EvwScBcE7fwScBcE7QTtcBdwFwTtBO1wF/wSBO1wF/wS/BJwFwTt/BL8EnAXBO0E7XAXBO0E7XAX/BL8EnAX/BKQ6ATt/BKQ6PwS/BKQ6PwSBO2Q6ATtBO0E7QTtkOgE7fwSkOj8EvwSkOj8EgTtkOgE7ZDo/BIE7ZDoBO38EpDo/BL8EpDoBO0AAAEAAgAAAAIAAwAEAAUABgAEAAYABwAIAAkACgAIAAoACwAMAA0ADgAMAA4ADwAQABEAEgAQABIAEwAUAAMADAACAAoADQAVAA8AEAAJABEADgAWAAcAAAALAAEABgAXABMABAAIAAUAEgAVABQADAAVAAwADwADAAIADQADAA0ADAAKAAkADgAKAA4ADQARABAADwARAA8ADgAXABUAEAAXABAAEwAJAAgAEgAJABIAEQAFAAQAEwAFABMAEgAWABcABAAWAAQABwAIAAsABgAIAAYABQABAAAABwABAAcABgAUABYAAAAUAAAAAwALAAoAAgALAAIAAQAVABcAFgAVABYAFAA=",H_="KgAAAMDXAACiFbvUNA0L+tHgZg/aIRTrqRTXH1PsAABO5c7UAACE95TTEeqhEL3e2vWiLAAALwwK9Kbs7B6cCcjs2BgAAAAAjCPI3eTuAAAQ4JrnfhMl3AAAyQkb9V/u1uOD4nnpAe7U6AAANuWHJc/oGeniDDzmst4kHgAAJ92gFgAAKBqY4wAA2CAk1QAATfQAAAAADOHEKgAAVPRwDb4VviLJIc8ZnhTvBRQfWA9G27MWahbH83IYmh9m7jUjvgot2mAX6+gm3YoVAACJ6hgk5/ITCk0Q9OXM9GcWC+NvCBgkMuq/Ll8XAAAdHgEXn+1nFhgkAAAAABgkAAAAAAEAAgADAAEABAAAAAIABQAAAAUABgAAAAYABwADAAQACAAJAAoACwAMAA0ADgAPABAAEQASABMAFAADAAgAFQAJAAsAFgAMAA4AFwAPABEAGAASABQAGQAaABsAHAAdAB4AHwAgACEAIgAjACQAJQAmACcAKAAoACUAKQAoACcAJQAnACMAJQAlACIAKQAlACQAIgAkACAAIgAiAB8AKQAiACEAHwAhAB0AHwAfABwAKQAfAB4AHAAeABoAHAAcACgAKQAcABsAKAAbACYAKAAZACcAJgAZABQAJwAUACMAJwAYACQAIwAYABEAJAARACAAJAAXACEAIAAXAA4AIQAOAB0AIQAWAB4AHQAWAAsAHgALABoAHgAVABsAGgAVAAgAGwAIACYAGwAUABgAIwAUABMAGAATAA8AGAARABcAIAARABAAFwAQAAwAFwAOABYAHQAOAA0AFgANAAkAFgALABUAGgALAAoAFQAKAAMAFQAIABkAJgAIAAQAGQAEABIAGQAHABMAEgAHAAYAEwAGAA8AEwAGABAADwAGAAUAEAAFAAwAEAAFAA0ADAAFAAIADQACAAkADQAEAAcAEgAEAAEABwABAAAABwACAAoACQACAAEACgABAAMACgA=",G_={portal:L_,cell:U_,drone:N_,tower:O_,booster:Q_,panel:k_,rock:H_},lh=new Map;function W_(r,e=1,t=e,n=e){const i=lh.get(r);if(i)return i.clone().scale(e,t,n);const s=atob(G_[r]),o=Uint8Array.from(s,p=>p.charCodeAt(0)),a=new DataView(o.buffer),c=a.getUint16(0,!0),l=new Float32Array(c*3);for(let p=0;p<l.length;p++)l[p]=a.getInt16(2+p*2,!0)/12e3;const A=2+6*c,h=new Uint16Array((o.length-A)/2);for(let p=0;p<h.length;p++)h[p]=a.getUint16(A+2*p,!0);const u=new ke;u.setAttribute("position",new tt(l,3)),u.setIndex(new tt(h,1));const d=F_(u,r==="rock"||r==="cell"?.12:.68);return d.name="TIGA / "+r,lh.set(r,d),d.clone().scale(e,t,n)}export{ha as $,Mc as A,Ri as B,ps as C,mn as D,jt as E,Be as F,Ut as G,ds as H,Ma as I,xn as J,ft as K,Rh as L,Fe as M,Rn as N,Da as O,xt as P,Yt as Q,bu as R,hn as S,Sa as T,ru as U,S as V,_n as W,R_ as X,uh as Y,wh as Z,cu as _,wt as a,Wd as a$,yt as a0,dr as a1,Nt as a2,ss as a3,ya as a4,pn as a5,gu as a6,nl as a7,zu as a8,Yu as a9,_d as aA,Fn as aB,Aa as aC,la as aD,z_ as aE,jo as aF,El as aG,Jn as aH,je as aI,yi as aJ,cs as aK,On as aL,Wt as aM,Vh as aN,En as aO,Di as aP,Dn as aQ,Un as aR,It as aS,gn as aT,Qt as aU,Mu as aV,$e as aW,wf as aX,nn as aY,Zu as aZ,hs as a_,du as aa,gs as ab,Wu as ac,W_ as ad,xa as ae,tt as af,Uc as ag,up as ah,zt as ai,ma as aj,ur as ak,_a as al,wa as am,Au as an,el as ao,Du as ap,Ci as aq,va as ar,xu as as,ba as at,ll as au,hr as av,Ot as aw,Tg as ax,fn as ay,Oc as az,Al as b,Mi as b0,Tu as b1,jn as c,ke as d,q as e,ed as f,pe as g,Xe as h,at as i,Fh as j,Lh as k,Uh as l,V_ as m,Oh as n,Qh as o,Nh as p,Vs as q,Ru as r,Xn as s,vh as t,yh as u,dh as v,il as w,bi as x,Ti as y,Bt as z};
