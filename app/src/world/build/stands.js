// Grandstand, flags, billboards and tyre barriers around a circuit.
import { capBeg, capEnd, animTag } from './capture.js';
export function buildStands(X){
  const {T,TG,main,mFR,mDH,rnd,at,yawOf,onRoad,clearRect,hw,n,dirt:DS}=X;
 // grandstand
 if(!TG){// first spot near the start that is clear of every part of the track (tight or crossing layouts can wrap back past it)
  let i0=-1,side=1;const b0=Math.floor(n*0.015)+12;
  for(let k=0;k<Math.min(n-30,400)&&i0<0;k+=3)for(const sd of [1,-1]){const i=T.open?b0+k:(b0+k)%n;if(T.open&&i>n-30)break;
   if(clearRect(i,70-84,70+84,sd>0?hw+105:-(hw+175),sd>0?hw+175:-(hw+105),12)){i0=i;side=sd;break;}}
  if(i0>=0){X.gs=[i0,side];
  for(let tier=0;tier<3;tier++){
   const across=side*(hw+120+tier*16),y=7+tier*9;
   const c=at(i0,70,across);
   main.box(c[0],y/2,c[1],160,y,15,[.45,.47,.52],0,yawOf(i0));
   for(let s=-76;s<=76;s+=4.2){if(rnd()<0.18)continue;
    const q=at(i0,70+s,across-(side)*1+side*(-0.5));
    const hue=[[.85,.1,.12],[.1,.3,.85],[.95,.95,.95],[.95,.75,.1],[.15,.15,.18]][(rnd()*5)|0];
    const a0=main.a.length;main.box(q[0],y+1.4,q[1],2.6,2.8,2.6,hue,0,yawOf(i0));main.box(q[0],y+3.5,q[1],1.7,1.5,1.7,[.85,.66,.5],0,yawOf(i0));animTag(main,a0,1,rnd());}
   X.crowd.push([c[0],c[1]]);
  }
  const c=at(i0,70,side*(hw+152));
  main.box(c[0],43,c[1],164,2,40,[.9,.9,.93],0,yawOf(i0));
  [-78,78].forEach(s=>{const q=at(i0,70+s,side*(hw+152));main.box(q[0],21,q[1],3,42,3,[.3,.3,.35],0,yawOf(i0));});
 }}
 // feather flags (Ford Racing logo) + billboards (Dark Horse SC logo)
 let acc=0,flagI=0,bbI=0,bbAcc=500;
 for(let i=0;i<(TG?0:n);i++){
  const d=Math.hypot(T.pts[(i+1)%n][0]-T.pts[i][0],T.pts[(i+1)%n][1]-T.pts[i][1]);acc+=d;bbAcc+=d;
  if(acc>330&&i>40&&i<n-30){acc=0;flagI++;
   const side=(flagI%2)?1:-1,p=at(i,0,side*(hw+130)),t=T.tan[i],nn=T.nrm[i];if(onRoad(p[0],p[1],30))continue;
   const cs=capBeg(X);main.cyl(p[0],0,p[1],0.9,52,6,[.8,.8,.82],10);
   // v4.1: the cloth hangs off one side of the pole (its texture-left edge at the pole) instead of being skewered through the middle, so the logo is clear from both directions
   const e0=side>0?-19.2:1.2,e1=side>0?-1.2:19.2,A=[p[0]+t[0]*e0,26,p[1]+t[1]*e0],B=[p[0]+t[0]*e1,26,p[1]+t[1]*e1],C=[B[0],52,B[2]],D=[A[0],52,A[2]];
   {const uv=side>0?[1,0,0,1]:[0,0,1,1],N=8,L=(P,Q,f)=>[P[0]+(Q[0]-P[0])*f,P[1]+(Q[1]-P[1])*f,P[2]+(Q[2]-P[2])*f],f0=mFR.a.length;
    for(let k=0;k<N;k++){const f=k/N,g=(k+1)/N;mFR.quad(L(A,B,f),L(A,B,g),L(D,C,g),L(D,C,f),[1,1,1],5,[nn[0]*side,0,nn[1]*side],[uv[0]+(uv[2]-uv[0])*f,uv[1],uv[0]+(uv[2]-uv[0])*g,uv[3]]);}
    for(let q=f0;q<mFR.a.length;q+=12)mFR.a[q+11]+=60;}
   capEnd(X,cs,p[0],p[1],'flag',0,yawOf(i));
  }
  if(bbAcc>1050&&i>60&&i<n-60){bbAcc=0;bbI++;
   const side=(bbI%2)?-1:1,p=at(i,0,side*(hw+175)),t=T.tan[i],nn=T.nrm[i];if(onRoad(p[0],p[1],60))continue;
   const cs=capBeg(X);[-30,30].forEach(s=>main.box(p[0]+t[0]*s,15,p[1]+t[1]*s,2.4,30,2.4,[.25,.27,.32],0,yawOf(i)));
   const A=[p[0]-t[0]*38,26,p[1]-t[1]*38],B=[p[0]+t[0]*38,26,p[1]+t[1]*38],C=[p[0]+t[0]*38,80,p[1]+t[1]*38],D=[p[0]-t[0]*38,80,p[1]-t[1]*38];
   mDH.quad(A,B,C,D,[1,1,1],5,[nn[0]*side,0,nn[1]*side],side>0?[1,0,0,1]:[0,0,1,1]);
   main.box(p[0],26,p[1],1.6,1.6,80,[.1,.1,.12],0,yawOf(i));capEnd(X,cs,p[0],p[1],'bill',yawOf(i));
  }
 }
 // tyre barriers on the outside of corners
 if(!TG){let accT=0;
  for(let i=0;i<n;i++){
   const k=T.kap[i];accT+=10;
   if(Math.abs(k)>1/620&&accT>26){accT=0;
    const outer=k>0?-1:1,p=at(i,0,outer*(hw+78));if(T.open&&(i<8||i>n-8))continue;if(onRoad(p[0],p[1],12))continue;
    if(DS){const cs=capBeg(X);main.box(p[0],3.5,p[1],15,7,9,[.84,.72,.38],0,yawOf(i));main.box(p[0],10.5,p[1],15,7,9,[.8,.68,.34],0,yawOf(i));capEnd(X,cs,p[0],p[1],'hay',yawOf(i));continue;}
    const cs=capBeg(X);for(let l=0;l<3;l++)main.cyl(p[0],l*4.2,p[1],6.2,4.2,9,(l%2)?[.9,.9,.92]:[.07,.07,.08],0);capEnd(X,cs,p[0],p[1],'tyres',0);
   }
  }}
}
