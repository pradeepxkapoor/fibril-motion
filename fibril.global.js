/*! Fibril Motion v0.1.0
MIT License

Copyright (c) 2026 Fibril contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
"use strict";var Fibril=(()=>{var yt=Object.defineProperty;var lr=Object.getOwnPropertyDescriptor;var pr=Object.getOwnPropertyNames;var dr=Object.prototype.hasOwnProperty;var mr=(e,r)=>{for(var t in r)yt(e,t,{get:r[t],enumerable:!0})},fr=(e,r,t,i)=>{if(r&&typeof r=="object"||typeof r=="function")for(let o of pr(r))!dr.call(e,o)&&o!==t&&yt(e,o,{get:()=>r[o],enumerable:!(i=lr(r,o))||i.enumerable});return e};var hr=e=>fr(yt({},"__esModule",{value:!0}),e);var Kr={};mr(Kr,{Membrane:()=>Le,RippleTrack:()=>pt,camera:()=>_e,createFibril:()=>Lt,defaults:()=>be,morph:()=>ir,outline:()=>nr,palettes:()=>Rt,point:()=>Y,presets:()=>st,project:()=>Xe,renderClip:()=>sr,resolveMaterial:()=>je,sculptures:()=>ct,unproject:()=>Ne});var te=2*Math.PI,Ze=Math.PI/180;function V(e,r=0,t=1){return e<r?r:e>t?t:e}function h(e,r,t){let i=V((t-e)/(r-e));return i*i*(3-2*i)}function Je(e){return Math.exp(-e*e)}function J(e,r,t){return e+(r-e)*t}function Dt(e){let r=e|0;return()=>{r=r+1831565813|0;let t=Math.imul(r^r>>>15,1|r);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var{sin:ne,cos:de,sqrt:vt,abs:$e,max:br,min:yr}=Math;function vr(e,r,t){let i=e.x*t.scale,o=e.y*t.scale,n=vt(i*i+o*o+1e-4),c=t.turbulence,s=.52*ne(6.4*i+3.3*o-2.1*r)*de(5.7*o-i+1.34*r)+.3*ne(10.2*o-8.7*i+3.74*r)+.18*ne(19.8*i+15.4*o-5.34*r),l=c*(s+.55*(e.random-.5)),p=0,a=0,u=0,d=0,v=1;switch(t.pattern){case"swell":{let m=i+.32*ne(2.8*o-r*1.55)+.22*ne(3.7*i+o+r),x=(o+.38*ne(2.65*m+r*1.34)-.58*r+.06*l)*2.22,f=(i+.35*ne(2.5*o-1.8*r)+.46*r+.12*s)*1.82+1.3,y=1/(1+8.8*ne(x)**2),g=1/(1+13*ne(f)**2),k=.6+.4*de(2.72*i-r*2.8+o),b=y*(.62+.38*k),w=g*(.94-.64*k);p=.68*(b+w-.68*b*w)*(1+.4*l),a=.24*de(2.65*m+r*1.34)*b-.24*w-.115*ne(2*f)*vt(g),u=.24*b-.14*ne(2*x)*vt(y)-.14*w*de(2.5*o-1.8*r),d=(b+w*.85)**1.45;break}case"burst":{let m=n+c*(.12*s+.06*ne(4*i+2.2*o+1.6*r)),x=(r+.09-m/1.91)*te/1.12,f=Math.atan2(ne(x),de(x))*(1.91*1.12/te),y=1/(1+(f/.205)**6),g=1/(1+(f/.38)**4),k=h(.035,.37,n+f),b=f*y+(-.055+.325*k)*y;p=(.42*y+.2*g)*(1-.43*h(.24,1.85,n))*(1+.26*l),a=b*i/n,u=b*o/n,d=y*y*(.64+k*.45)+.035*g;break}case"vortex":{let x=Math.atan2(o,i)*3+n*7.8-3.64*r+c*s*.8,f=.5+.5*de(x),y=f**4*Je((n-.78)/.75),g=(.13+.4*y)*ne(1.62*n+.45*ne(r*1.4));p=(.46*y+.09*f)*(1+.35*l),a=(-g*o-.19*y*i)/n,u=(g*i-.19*y*o)/n,d=.97*y+.08*f,v=h(.04,.38,n)*h(2,1.4,n);break}case"veil":{let m=o*4+1.53*ne(2.35*i-r*1.5)+r*2+.12*l,x=.5+.5*de(m),f=.5+.5*de(i*3.5-o+r);p=(.1+.51*x**2+.07*f)*(1+.14*l),a=.29*x*de(2.35*i-r*1.5),u=.32*ne(m),d=.76*x**4*(.45+.55*f);break}case"halo":{let m=Math.atan2(o,i)+r*2.83,x=.5+.5*de(m),f=.68+.07*ne(4*m-4.2*r)+.026*l,y=Je((n-f)/.16);p=.45*y*(.3+.7*x)*(1+.32*l);let g=.185*y;a=-g*o/n,u=g*i/n,d=y*(.24+x**6*1.3),v=h(.29,.55,n)*h(1.12,.82,n);break}case"ribbon":{let m=i*3.6-r*3,x=ne(m)*.21+.075*ne(2.77*m+r*4),f=Je((o-x)/.35),y=.5+.5*de(2.2*m+3.45*r);p=(.12+(.15+.53*t.value)*y)*f*(1+l*.36),a=.14*f*ne(m),u=.235*f*de(m),d=f*(.33+y*.98),v=h(.69,.23,$e(o-x));break}}(t.pattern==="burst"||t.pattern==="swell")&&(a*=.31,u*=.31,p*=.48,v*=(t.pattern==="burst"?.98:.32)*(.32+.68*h(.45,.12,d)),d*=.19),e.lift=p,e.bendX=a,e.bendY=u,e.energy=d,e.opacity=v*t.web}var Ie=12,Ve=384;function et(e){let r=Ve*4;return new Float32Array(r*Math.ceil(e.count*Ie/r))}function xt(e,r,t,i,o,n,c){if(t.web===0){r.fill(0);return}let s={x:0,y:0,random:0,baseX:0,baseY:0,baseZ:0,lift:0,bendX:0,bendY:0,energy:0,opacity:1},l=e.spacing,p=e.width,a=e.displacement;for(let u=0;u<e.count;u++){let d=u*Ie,v=s.x=e.x[u],m=s.y=e.y[u],x=s.random=e.random[u],f=h(3.32,2.18,br($e(v),$e(m))),y=a[u],g=e.active?(a[u-1]||0)-(a[u+1]||0):0,k=e.active?(a[u-p]||0)-(a[u+p]||0):0;s.baseX=s.baseY=s.baseZ=0,n?(s.lift=s.bendX=s.bendY=s.energy=0,s.opacity=t.web,n.field(s)):vr(s,i,t),c&&c(s,i,t.value);let b=V(s.energy+$e(y)*2.6,0,4),w=V(s.lift*t.amplitude+y,-.65,2.6),E=l*(.36+.14*x),M=t.turbulence*t.fray*(.016+.036*b);r[d]=v+s.baseX*t.amplitude*t.sweep/t.scale,r[d+1]=m+s.baseY*t.amplitude*t.sweep/t.scale,r[d+2]=s.baseZ*t.amplitude+.011*Math.sin(7.5*v+m+o*1.1)+.01*Math.cos(5*m-o),r[d+3]=x,r[d+4]=s.bendX*t.amplitude*t.sweep/t.scale+g*.51+M*ne(x*39+o*4.5),r[d+5]=s.bendY*t.amplitude*t.sweep/t.scale+k*.51+M*de(x*58+o*3.7),r[d+6]=E+w,r[d+7]=yr(3.5,b*(1+.18*(x-.5))),r[d+8]=V(s.opacity,0,3)*f,r[d+9]=l}}var me=6,{exp:wt,abs:xr,sqrt:Bt,sin:ue,cos:ke,max:rt}=Math,St=[[0,1,.714,.216,0,0,.025,82],[1.079,1.139,.707,.339,-.056,.042,-.076,72],[2.004,1.023,.674,.296,-.128,.097,-.359,70],[3.081,.838,.718,.218,.039,-.115,.242,66],[4.41,1.026,.62,.347,-.063,-.058,.373,78],[5.288,1,.661,.457,.124,.007,.061,76]],gt=St.length;function wr(e,r){let[t,i,o,n,c,s,l,p]=St[e],a=r-t+.052/i,u=(a-me*Math.floor(a/me))*i-.052,d=h(-.052,.042,u)*h(1.67,1.241,u),v=h(.17,.58,u),m=o*h(-.135,.163,u)-.066*h(.57,.96,u),x=.271*h(.11,.33,u)*h(.58,.416,u),f=3.23-.78*n,y=rt(0,u-.137),g=.016+1.078*y**1.12+n*h(.348,.91,u),k=.006+f*y*y/(y+.21),b=s*ue(Math.PI*h(-.052,1.67,u));return{age:u,radius:g,lip:k,weight:d,amp:m,roll:x,bank:c,tilt:b,spin:l,teeth:p,open:v,throwOut:n,scale:f}}function tt(e,r,t,i){e[0]=r*ke(t),e[1]=r*ue(t),e[2]=i}function Ct(e,r,t){let i=r%me,o=te*i/me,n=[];for(let a=0;a<gt;a++){let u=wr(a,i);(t||u.weight>0)&&n.push(u)}let c=e.coupling,s=.4+3.5*e.turbulence;function l(a){let u=a.x*e.scale,d=a.y*e.scale,v=Bt(u*u+d*d+2e-5),m=u/v,x=d/v,f=Math.atan2(d,u),y=1,g=0,k=0,b=0,w=0,E=0,M=0;for(let z of n){let{radius:A,open:I,weight:R,amp:N,age:P,lip:Q}=z;if(R<=0)continue;let q=z.tilt*m,D=v-A+1.24*q+.014*s*ke(5*u+6*d+2*o),G=R*wt(-Bt(D*D+25e-6)*4.1),ee=R/(1+(D/.355)**2),X=h(.068,-.293,D)*R,Z=R*wt(-D*D/.016),T=h(.18,-.267,D)*R*I,U=R*wt(-((D-.53)**2)/.143),B=8.11*v-14.31*P+.22*ue(4*f+o),C=c*R*h(-.26,.31,D)*h(2.44,.53,D)*h(-.01,.22,P);b+=N*(.262*ee+.192*Z+.108*T-.172*U)+.042*C*ue(B)-.57*q*ee;let H=h(.52,.727,P)*h(1.534,.862,P)*c;b+=H*(.068*T+.067*ee+.014*Z)-.032*U,g+=c*(-.463*D*ee-.124*G-.049*U+.033*X)+.057*C*ke(B),k+=.37*z.spin*v*ee*I*c,M+=-.069*G+.027*ee*(Q-A),y*=1-.39*h(.044,.201,D)*h(1.45,.71,D)*R+.252*U+.274*X,y*=1-.34*Z-.156*ee-.543*h(.182,.456,P)*h(.976,.789,P)*h(.81,.138,D),y*=1+H*(.213*Z+.232*T),w+=.051*ee+.036*Z,E+=.049*G+.052*U}let F=g*h(.01,.185,v)+.018*c*s*ue(3*f-5*o+3*v);a.baseX=F*m-k*x,a.baseY=F*x+k*m,a.baseZ=b+.039*s*ue(7*v-6*o+.7*ue(5*f))+.003,a.lift=.021+.192*E+.027*(a.random-.5),a.energy=.012+w+.019*a.random,a.bendX=M*m,a.bendY=M*x,a.opacity*=y*(1.118-.556*h(-.28,.58,d))}function p(a,u,d,v,m){let x=n[m];if(!x.weight){a.opacity=0;return}let{amp:f,weight:y,roll:g,age:k,teeth:b,open:w}=x,E=te*u,M=ke(E),F=ue(E),z=b*E+1.81*ue(4*E+k)+.7*ke(6*E-1.64*k),A=.5+.5*ke(z),I=E-(.74-.29*w)*ue(z)/b,R=x.tilt*M,N=rt(0,k-R-.137),P=x.radius-1.24*R,Q=.006+x.scale*N*N/(N+.21),q=.022*A+.009*ue(9*E+k)+.014*w*ue(41*E+k*2.8)+.008*w*ue(57*E+k*3.9),D=f-Q*(g*F-x.bank*M)+s*q-.84*R,G=rt(.009,P-.065*w),ee=P+c*(.678-.726*h(.29,.585,k)),X=c*h(.46,.747,k)*h(1.626,1.086,k);tt(a.root,ee,E,.058+.196*w+.206*X),tt(a.knee,G+.009+.144*X,E,f*(.239+.264*w)+.202*X),tt(a.neck,G+.374*X,I+.26*x.spin*w,D*(.81-.184*w)+.212*X),tt(a.tip,Q+.023*A+.014*w*ke(31*E+k),I+x.spin*w,D);let Z=h(-.18,.07,F),T=h(.54,.336,k),U=.5+.5*ke(37*E+.991*ue(5*E+.83*k)),B=h(.65,.997,xr(M)),C=h(.401,.234,k),H=y*(.6+.4*A)*(.75+.25*h(-.2,.16,F))*(1+.52*T+.404*C);a.opacity=H<.84?H:1-rt(0,1.16-H)**2/.64,a.opacity*=1-.58*T*(.13+.87*Z),a.intensity=(92e-5+.095*h(.102,.261,k)+1.487*h(.291,.465,k))*(.618+.85*A),a.intensity*=(1-.95*h(.48,.699,k)*h(-.06,.32,F)+.433*w)*(1+.26*T)*(1-.43*C*(1-B)),a.shaft=(.246+1.84*h(.272,.624,k))*(1-.82*h(.55,.78,k)*h(.03,.61,F)),a.shaft*=.54+.53*Z+.38*w+.53*T*(1-Z)*U,a.shaft+=C*(.163+1.176*B),a.shaft*=1-.804*T*(1-Z),a.shaft+=.33*T*Z;let $=h(.21,.45,x.throwOut)*w;a.shaft*=1+$*(2.91-3.48*Z)+1.231*X*(1-Z),a.intensity*=1+$*(.135-.57*Z)+.121*X,a.spread=.089+.852*w}return{field:l,trace:p,paths:n.length}}var{abs:at,cos:L,exp:Xt,max:oe,sin:_,sqrt:Ge}=Math,ge=(e,r,t,i)=>{e[0]=r,e[1]=t,e[2]=i},De={undertow:8,surge:7,breaker:4,spring:6,plume:gt,gyre:4,rain:8};function kt(e){return Object.prototype.hasOwnProperty.call(De,e)}function ze(e,r){if(e==="spring"||e==="plume")r=r%me*12/me;else if(e!=="undertow")return r;let t=r%12*te/12;return 1.23*_(t)+.68*_(2*t)+.21*_(5*t)}function Tt(e,r,t,i){return{kind:"stream",age:e,id:r,mask:t*h(1.97,1.24,at(e)),choppiness:i}}var Et=()=>({x:0,y:0,roll:0,face:0,height:0,slope:0,spill:0,foam:0});function it(e,r,t,i,o){let n=2.32*r-2.97*t+2.19*i,c=3.59*r+1.67*t+.69*i,s=.91*r+3.16*t-.94*i,l=L(n),p=L(c);e.y=-2.37*t+o*(.526*_(n)+.203*_(c)+.105*_(s)),e.slope=o*(1.22*l+.73*p+.096*L(s)),e.x=o*(.272*l+.162*p+.12*L(3.34*r-4.03*t-.59*i)),e.roll=.5+.5*L(3.58*r-3.61*t+2.13*i),e.face=.5+.5*_(2.24*r-3.54*t+.67*i),e.height=.262+.276*e.roll+.163*e.face+.092*o*_(4.81*r+3.11*t+.77*i),e.spill=.5+.5*L(s*.9+.38*r),e.foam=1+.37*_(3.31*r-3.62*t+2.44*i)}function gr(e,r,t,i,o,n,c){let s=(r-.5)*7.2,{age:l,id:p,choppiness:a}=t;if(e.opacity=t.mask*h(3.54,2.64,at(s)),!e.opacity)return;it(i,s,l,p,a),it(o,s,l-.144,p,a),it(n,s,l-.36,p,a);let u=53*s+3.3*L(3*s-2*l)+1.4*_(7*s+.2*p),d=.5+.5*L(u),v=s+i.x+a*.253*_(2.06*s-3.93*l+.47*p)-.0185*_(u),m=i.y-.13-.276*i.spill+.117*a*_(5.2*s-2.4*l+p)-.031*L(u),x=i.height+a*(.064*_(9*s+3*l+.24*p)+.054*L(12*s-4*l)+.012*L(23*s+2*l)+.06*(d-.5)),f=c*(.28+.65*i.spill);ge(e.root,s+n.x-.42*i.x+.23*f*n.slope,n.y-.18+.19*f,-.095+.124*c),ge(e.knee,s+.45*n.x-.39*i.x-.26*f*i.slope,i.y+.089*i.roll+.24*f,.035-.137*f),ge(e.neck,s+.79*o.x-.17*i.x-.12*f,o.y-.31-.18*f,x*(1.22-.73*i.spill+.45*f)),ge(e.tip,v,m,x),e.opacity*=.43+.57*h(.14,.39,x),e.intensity=i.foam*(.96+.96*i.face)*(.43+.77*d+.45*i.roll),e.shaft=1.08+.9*i.roll-.78*i.face,e.spread=.29+.37*(1-d)}function nt(e,r,t,i){let o=h(.29,.54,e)*h(1.24,.56,e),n=h(.26,.74,e),c=oe(0,e-.125),s=oe(0,e-.548),l=.043+2.5*s*s/(.2+s),p=.516+1*c+.32*h(.02,.83,e),a=h(-.19,.397,e)*(.546+.155*o-.024*n),u=.248+.11*_(r*.7)+.48*o-.32*n,d=-.08-.317*_(3.64*e+.15*r),v=t*h(-.16,.151,e)*h(2.08,1.55,e),m=.5+.5*L(r*3.09),x=.016+.387*m-.206*o*m+.269*n+.085*i*_(3.4*e+.86*r),f=.02+.62*l,y=.02+.666*p;return{kind:"breaker",age:e,id:r,q:o,growth:n,width:l,depth:p,height:a,shear:u,twist:d,mask:v,baseX:f,baseY:y,bend:m,ratio:(y+.19)/(f+.19),radius:Ge(f*y),chop:i,c:L(x),s:_(x)}}function ot(e,r,t,i,o){ge(e,t*r.c+i*r.s,i*r.c-t*r.s,o)}function Tr(e,r,t,i){let{age:o,id:n,q:c,growth:s,width:l,depth:p,height:a,shear:u,twist:d,chop:v}=t,m=te*r+.21*_(n*.81),x=97*m+6.9*_(3*m+2*o)+4.1*L(5*m-2*o+n),f=.5+.5*L(x),y=m-(.009+.0016*L(m*6))*_(x)+d,g=L(y),k=_(y),b=v*(.22*_(3*y+2.8*o+.71*n)+.13*L(5*y-2*o-.81*n)),w=v*(.075*L(7*y+o*5)+.044*L(12*y+o*3.21)),E=.47*L(4.64*o-.43*n),M=u*(1.09*k+.21*_(3*k)),F=t.baseX*g*(1+b)+M*t.baseY,z=t.baseY*k*(1+b),A=.65-.9*h(.41,1.34,o),I=1+.8*b+.54*w,R=v*(.73*c*_(y+.81)+.75*s*L(3*y+3.34*o+n)),N=t.mask*v*(.09*_(4*y+6*o+n)+.054*L(8*y+3.7*o)+.033*L(19*y+2*o)+.079*(f-.52)),P=h(.68+.14*k,1.182+.19*k,o)*h(1.72,1.13,o),Q=h(.41,.74,o)*h(1.16,.84,o),q=.18*k*k*(1-s)+.376*P*(.92-.62*g)-.126*Q*_(2*y-3.5*o+n*.19),D=a*(1+.32*b-.166*c*g+.08*R)+N-.061*s*k-.14*(1-s)*at(k)-i*(q*(.51+.49*t.bend)+.057*s-.105*c*L(5*k-7*o+.44*n)+.079*k),G=l*g*I+p*M+v*.09*_(4*y+3.21*o+n)+.129*R+.12*E,ee=p*k*I+.54*s*R+.32*E+.31*P*i,X=i*(.34+.66*c);ot(e.root,t,F+(A+.28*X)*g-.25*R,z+(A+.15*X)*k,-.066+.126*X),ot(e.knee,t,F-.07*R+.17*X*g,z+.04*b,.052-.098*X),ot(e.neck,t,F-.21*R-.165*X*g,z+.16*R,D*(1.12-.43*s+.19*X)),ot(e.tip,t,G,ee,D),e.opacity=t.mask,e.intensity=oe(0,(1.095+1.231*s)*(.66+.74*f+.35*R)*(1-.55*c)*(1-.24*P)),e.shaft=(.485+.874*s)*(1-.32*i*Q),e.spread=.31+.42*(1-f)}function Fe(e,r,t,i,o="train"){let n=(r.roughness??.073)*i,c=.201+.086*n,s=oe(0,e-c),l=r.height??1,p=r.radius??1,a=o==="bloom"?h(.53,.795,e):h(.23,.63,e),u=o==="bloom",d=oe(0,e-.557),v=u?.026+.294*h(-.02,.44,e)+3.87*d*d/(d+.106):.015+2.97*s*s/(s+.169),m=o==="train"||o==="spring",x=u?.012+.251*h(.01,.26,e)+1.47*oe(0,e-.523):.016+1.31*s**1.32*(m?1/(1+(o==="spring"?.28:.15)*s**4):1),f=l*h(-.047,.238,e)*(.656+.041*_(e*4.8)-.106*h(.72,1.16,e)),y=t*h(-.08,.133,e)*(m?h(1.73,1.279,e):h(1.27,.825,e)),g=o==="wave"&&(r.skew??0)<0?.31*h(.26,.62,e):(.319*h(.13,.31,e)*h(.59,.39,e)-.035*h(.68,.9,e))*(1-.59*n)*(m?1:.22),k=(r.skew??0)*_(Math.PI*h(-.08,m?1.73:1.27,e)),b=.197+.74*h(.057,.224,n)+.56*h(1,1.204,r.rate??1);return{kind:"jet",age:e,skew:k,recoil:b,spec:r,weight:t,chop:i,flare:a,lip:v,radius:x,height:f,mask:y,tilt:g,scale:p,rough:n,style:o,cx:r.x??0,cy:r.y??0,spin:(r.spin??0)*a,teeth:r.teeth??76}}function Er(e,r,t,i){let o=te*r,n=t.skew*L(o);n&&(t=Fe(t.age-n,t.spec,t.weight,t.chop,t.style));let{age:c,height:s,radius:l,flare:p,cx:a,cy:u,scale:d,spin:v,rough:m,teeth:x,style:f}=t,y=x*o+2.8*_(4*o+.63*c)+1.72*L(9*o-1.62*c),g=.5+.5*L(y),k=o-(.91-.41*p)*_(y)/x,b=L(k+v),w=_(k+v),E=m*(.16*_(4*o+3.64*c)+.082*L(7*o-4.15*c)+.061*_(12*o+c*4.8)),M=m*(.043*L(21*o+c*6)+.04*_(35*o-4.3*c)),F=f==="bloom"?i*h(.755,.576,c):0,z=1-F*(.256+.131*_(41*o+1.4*c)+.2*L(17*o-2.1*c)),A=oe(.006,t.lip*z+.014*g+.009*L(3*o+c)+.007*_(13*o+c)+(E+M)*h(.021,.38,c)*(1-.56*F)),I=l+.65-.93*h(.23,.59,c)+F*.85+i*(.2+.066*p),R=oe(.03,l-.027-.026*p+.32*E),N=s-.76*n+F*(.07*g-.102)-.012*(1-g)+.009*L(12*o+.7*c)-t.tilt*A*w+((.54-.33*F)*E+M+.083*m*(g-.5))*h(.08,.32,c),P=L(k+v*.34),Q=_(k+v*.34),q=.037+.183*p+i*(.085+.121*p)+.083*F,D=R+.21*F+.04*i;ge(e.root,a+d*L(o)*I,u+d*_(o)*I,q),ge(e.knee,a+d*L(k)*D,u+d*_(k)*D,s*(.277+.36*p-.36*F+.135*i*p)),ge(e.neck,a+d*P*R,u+d*Q*R,N*(.9-.16*p-.095*F)),ge(e.tip,a+d*b*A,u+d*w*A,N),e.opacity=t.mask*(.46+.22*p+(.54-.22*p)*g),e.intensity=(.078+1.17*p+.54*h(.25,.52,c)+.38*m)*(.42+.97*g+.11*m),e.shaft=.088+2.15*h(.436,.848,c)+.29*m+i*.5*h(.09,.31,c)*h(.58,.37,c),f==="wave"&&(e.shaft*=.68),f==="train"&&(e.intensity*=1.23,e.shaft*=1-.49*h(.92,1.26,c)),f==="bloom"&&(e.intensity*=1.31*(1-.932*F),e.shaft+=4.51*F),e.spread=.074+.256*p+.38*m+.24*F}var kr=[{at:2.135,roughness:1.04,teeth:89,rate:.927,spin:.15},{at:7.154,x:.031,y:.06,roughness:.09,spin:-.48,rate:1.045,skew:.208,height:1},{at:7.895,x:.205,y:.036,roughness:.158,rate:1.146,spin:.17,skew:-.107,height:.78},{at:8.61,roughness:.042,rate:.995,teeth:54,height:1.062},{at:9.735,roughness:.07,rate:1.163,teeth:64,height:1.085}],Mr=[{at:0,x:-.63,y:.18,height:.45,radius:.53,rate:1.24},{at:.51,x:.57,y:-.26,height:.54,radius:.74,rate:1.19},{at:1.08,x:-.23,y:-.45,height:.39,radius:.6,rate:1.44},{at:1.61,x:.67,y:.47,height:.48,radius:.54,rate:1.19},{at:2.16,x:-.14,y:.25,height:.63,radius:.88,rate:1.1},{at:2.84,x:-.94,y:-.5,height:.34,radius:.47,rate:1.53},{at:3.06,x:.88,y:-.34,height:.29,radius:.48,rate:1.57},{at:3.57,x:-.13,y:-.31,height:.47,radius:.66,rate:1.45}],Me=(e,r)=>e-Math.floor(e/r)*r;function Rr(e,r,t,i,o){let n=[],c=e==="rain"&&o?o.events.length:De[e],s=i?new Array(c):void 0,l=(a,u)=>{a.mask<=0||(n.push(a),s&&(s[u]=a))};switch(e){case"undertow":{let a=Me(r,12),u=a<6?a:a-12,d=h(-1.66,-1.02,u)*h(2.099,1.65,u);if(d){let m=nt((u+1.42)*.601,3,d*.73*h(.79,-.19,u),t*.91),x=nt((u+.131)*.376,9,d*.811,t*.82),f=.44-.182*x.growth;x.bend=.73,x.c=L(f),x.s=_(f),l(m,2),l(x,3),l(Tt((u+.27)*.395,4,d*.33,t*.872),4),l(Tt((u-.58)*.326,6,d*.21,t*1.043),5)}a>1.32&&a<2.68&&l(Fe((a-1.345)*1.039,{roughness:.46,height:.72,radius:1.191,spin:.344},h(1.57,2.02,a),t,"wave"),7);let v=h(2.87,3.4,a)*h(7.83,7.05,a);if(v)for(let m=0;m<3;m++)l(nt(a-3.169-m*34/24,m,v,t),m+2);for(let[m,x]of kr.entries()){let f=(a-x.at)*x.rate;f>-.08&&f<1.73&&l(Fe(f,x,1,t,x.at<3?"bloom":x.at<8?"wave":"train"),6+m%2)}break}case"surge":{let a=Math.round(r*24/17);for(let u=a-3;u<=a+3;u++)l(Tt(r-u*17/24,u,1,t),Me(u+3,7));break}case"breaker":{let a=Math.floor(r*24/34);for(let u=a-2;u<=a+1;u++)l(nt(r-u*34/24,u,1,t),Me(u+2,4));break}case"spring":{let a=Me(r,me);for(let u=0;u<De.spring;u++){let d=Me((a-u)*1.03+.08,me*1.03)-.08,v={roughness:.114+.068*L(u*.91),spin:.071*_(u*1.72)};d<1.73&&l(Fe(d,v,1,t,"spring"),u)}break}case"gyre":{let u=Math.floor((r+.08)/.778);for(let d=u-2;d<=u;d++){let v={x:.18*_(1.3*d),y:.16*L(1.73*d),roughness:.94,spin:1.51,teeth:53};l(Fe(r-d*.778,v,1,t),Me(d+1,De[e]))}break}case"rain":if(o)for(let[a,u]of o.events.entries()){let d=r-(u.at??0);o.period&&(d=Me(d,o.period));let v=d*(u.rate??1)-.08;v>-.08&&v<1.73&&l(Fe(v,u,1,t),a)}else for(let[a,u]of Mr.entries()){let d=Me((r-u.at)*u.rate+.08,4.22*u.rate)-.08;l(Fe(d,u,1,t),a)}break}let p=e==="spring"?me:e==="rain"&&o?.period||12;return{fronts:n,slots:s,phase:r%p*te/p}}function Ar({fronts:e,slots:r,phase:t},i,o,n,c){let s=Et(),l=Et(),p=Et(),a=0,u=0;for(let b of e)b.kind==="stream"&&(a=oe(a,b.mask)),b.kind==="breaker"&&(u=oe(u,b.mask));let d=oe(a,u),v=c*n,m=.064+.158*d-.197*a,x={x:0,y:0,z:0};function f(b,w){let E=3.13*b+t*5,M=3.13*w-t*7,F=5.73*b-3.47*w-t*10,z=2.15*b+4.36*w+t*4,A=.32*_(F);x.x=m*(_(E)*L(M)+.61*A-.49*L(z)),x.y=m*(A-L(E)*_(M)+.24*L(z)),x.z=(.04+.065*d-.127*a)*(L(F)*_(z)+.63*_(M-E))}function y(b,w){f(b[0],b[1]),b[0]+=x.x*v*w,b[1]+=x.y*v*w,b[2]+=x.z*v*w}function g(b){let w=b.x*o,E=b.y*o,M=0,F=0,z=0,A=0,I=0,R=0,N=1,P=0,Q=0,q=0,D=1,G=0;for(let T of e)if(T.kind==="stream"){if(at(E+2.37*T.age)>2.9+n)continue;it(s,w,T.age,T.id,T.choppiness);let U=(E-s.y)/Ge(1+.55*s.slope*s.slope),B=T.mask/(1+(U/.42)**2),C=T.mask/(1+(U/.224)**4);M+=(.41*s.x+.29*s.slope*U)*B,F+=(-.73*U-.11*s.spill)*B,z+=s.height*(.41*B+.24*C)-.073*B;let H=T.mask/(1+((U+.45)/.35)**2),$=T.mask/(1+((U-.39)/.41)**2);P+=.27*(B-.62*H-.82*$)*s.height+.045*(s.face-.53)*C,Q+=.19*s.x*B+.099*s.slope*(H-$),q+=.105*($-H)-.055*s.spill*C,D*=1-.74*H,G=oe(G,.078*B),I=oe(I,.162*C),R=oe(R,B)}else if(T.kind==="breaker"){let U=E*T.c+w*T.s,B=w*T.c-E*T.s-T.shear*U-.048*_(4.1*U+T.id),C=Ge(B*B*T.ratio+U*U/T.ratio)-T.radius,H=T.mask/(1+(C/.313)**2),$=T.mask/(1+(C/.2)**4),O=Ge(B*B+U*U+.001);M-=(B*T.c+U*T.s)/O*C*.65*H,F-=(U*T.c-B*T.s)/O*C*.47*H,z=oe(z,T.height*(.42*H+.13*$));let ve=T.mask/(1+((C-.41)/.36)**2);P+=T.height*(.123*H-.385*ve-.252*$),b.bendX-=.064*$*T.c,b.bendY+=.067*$*T.s,Q-=(B*T.c+U*T.s)/O*(.064*H+.161*ve),q-=(U*T.c-B*T.s)/O*(.057*H+.149*ve),G=oe(G,.09*H),D*=1-.552*ve-.39*$,I=oe(I,.094*$),R=oe(R,H)}else{let U=(w-T.cx)/T.scale,B=(E-T.cy)/T.scale,C=Ge(U*U+B*B+2e-4),H=T.skew*U/C,$=H*(1.31*1.32*oe(.001,T.age-.201)**.32),O=C-T.radius+$+.032*n*L(8*U+10*B),ve=T.style==="spring",he=T.mask/(1+(O/(ve?.177:.181))**4),le=T.mask/(1+(O/.34)**2),Ke=T.mask*Xt(-O*O/.018),S=-O*(.57*he+.18*le)+.033*he*_(11*U+6*B),K=T.spin*he*.12;M+=T.scale*(U/C*S-B*K),F+=T.scale*(B/C*S+U*K),N*=1-(.91-.14*c)*T.mask*h(-.03+.13*c,.096+.17*c,O)*h(oe(T.lip+.04,T.radius+.17),T.radius+.09,C)*h(.23,.63,T.age);let se=T.scale*(-.23*O+.044*(T.lip-T.radius))*he;b.bendX+=U/C*se,b.bendY+=B/C*se,z+=T.height*(.413*le+.093*he)*(1-.38*T.flare),A+=T.height*(ve?.049*le+.047*he:.039*le+.038*he);let re=T.mask*h(.15,-.34,O)*T.flare,pe=T.mask/(1+((O-.51)/.37)**2),Ae=T.style==="bloom"?T.mask*h(.68,.487,T.age):0,Oe=T.recoil*T.mask*h(-.46,.19,O)*h(2.56,.36,O)*h(-.04,.22,T.age),Qe=6.71*C-12.04*T.age+.21*n*_(4*U-3*B),cr=.091*Oe*L(Qe),Ut=T.scale*((.048+.019*T.flare)*le+.096*re+cr)*h(0,.19,C),It=T.scale*(.32*O*le-.084*pe);Q+=(U*(It+Ut)-B*.23*K)*(1/C),q+=(B*(It+Ut)+U*.23*K)*(1/C);let ur=T.height*((.023+.054*T.flare)*le+.185*re-.106*pe)-.59*H*le;if(P+=ur+.082*Oe*_(Qe),G=oe(G,.026*le+.009*re),D*=1-.52*pe+.265*le+.867*re,D*=1-.92*Ae*h(1.16,.82,C),D*=1-.836*T.mask*(1-h(.16,.38,O))*(1-T.flare),Ae){let bt=Ae*Xt(-((C-1.12)**2)/.122);D+=1.71*bt,P+=.169*bt,I+=.48*bt}I+=Ke*.121+.063*he}let ee=.33+.69*d;b.baseX=M+(.018+.036*d)*n*_(3.6*E+2.9*w+.7*i)+.023*(b.random-.5),b.baseY=F+(.022+.014*d)*n*L(4*w-1.5*E+.33*i),b.baseZ=z-.082*d+ee*.082*n*_(4.9*w+1.2*i+3*E)*L(3.24*E-1.5*i+w),b.lift=.062+A+.056*R+.036*(b.random-.5),f(w+M,E+F);let X=t*12+3.9*E-1.54*w,Z=.095*d*(1-a)*v;b.baseX+=c*Q+x.x*v+.52*Z*_(X),b.baseY-=Z*_(X),b.baseZ+=Z*L(X),b.baseY+=c*q+x.y*v,b.baseZ+=c*P+x.z*v,b.lift+=c*G,b.energy=(.031+.047*b.random+I)*(1-.47*c),b.opacity*=J(1,D*(.871+.42*R-.779*a),c),b.opacity*=N*J(.789,.674-.25*R,d)}function k(b,w,E,M,F){let z=(r??e)[F];if(!z){b.opacity=0;return}if(z.kind==="jet"?Er(b,w,z,c):z.kind==="breaker"?Tr(b,w,z,c):gr(b,w,z,s,l,p,c),v&&b.opacity){let A=z.kind==="jet"?z.style==="train"?.081:.24:z.kind==="stream"?.68:.41;y(b.root,.88*A),y(b.knee,.89*A),y(b.neck,1.21*A),y(b.tip,1.12*A)}}return{field:g,trace:k,paths:r?.length??e.length}}function Mt(e,r,t=!1,i){if(!kt(e.pattern))return;if(e.pattern==="plume")return Ct(e,r,t);let o=.53+.99*e.turbulence,n=e.pattern==="rain"&&i?.period?ze("undertow",r%i.period*12/i.period):ze(e.pattern,r);return Ar(Rr(e.pattern,r,o,t,i),n,e.scale,o,e.coupling)}var Rt={ice:["#516373","#3ad9ed","#93ffff"],nacre:["#70568e","#ffa979","#fff9d5"],ultraviolet:["#4f4688","#8d80ff","#fea7ff"],copper:["#844332","#ff6724","#fff793"],kelp:["#164747","#29e3a3","#e6ff91"],pearl:["#696877","#e1e4fb","#ffffff"]},At={...De,swell:7,burst:3,vortex:3,veil:5,halo:3,ribbon:3,still:0,knot:1,medusa:2,twist:2,shell:1,crown:2,aurora:3},be={pattern:"swell",palette:"ice",background:"#000000",amplitude:1,speed:1,scale:1,tension:.55,sweep:1,fray:.45,turbulence:.65,web:1,crest:1,silk:1,glint:1,beading:0,coupling:0,backlight:0,bloom:.4,aperture:1,focus:0,elevation:23,roll:13,orbit:0,zoom:1,drift:.7,target:.245,damping:3,propagation:1.7,density:1,seed:42,value:.5},Ye={...be,drift:0,web:0,target:.35,density:1.56,fray:.64,aperture:.66,glint:1.26,silk:1.25,bloom:.61},Be={...be,density:.695,tension:.48,fray:.312,turbulence:.427,aperture:1.29,silk:1.48,glint:1.42,beading:.78,coupling:1,bloom:.43,elevation:21,roll:17,target:.286,drift:.18,zoom:1.125,focus:-.11,palette:["#606875","#30cbe2","#87faff"]},st={tide:{...be,scale:.93,fray:.68,aperture:1.17,elevation:21,turbulence:.88,speed:.88},corona:{...be,pattern:"burst",elevation:24,roll:15,turbulence:.37,fray:.54,drift:.38,zoom:1.025,density:.8,aperture:1.19},spiral:{...be,pattern:"vortex",palette:"ultraviolet",elevation:57,sweep:1.15,zoom:.83,roll:-20,speed:.73,web:.7,focus:-.11,aperture:.75,fray:.62},satin:{...be,pattern:"veil",palette:"nacre",elevation:24,tension:.79,sweep:.87,speed:.62,roll:-18,web:.25,aperture:.88,fray:.26,turbulence:.2},orbit:{...be,pattern:"halo",palette:"kelp",elevation:82,roll:0,target:.16,aperture:.39,drift:0,density:1.1,web:.52,zoom:.76,fray:.37},signal:{...be,pattern:"ribbon",palette:"copper",elevation:32,roll:0,drift:0,aperture:.48,density:1.2,web:.64,fray:.87,bloom:.55},knot:{...Ye,pattern:"knot",palette:"pearl",elevation:69,roll:26,zoom:.63,speed:.71},medusa:{...Ye,pattern:"medusa",palette:["#2e225d","#fe5785","#ffeab4"],elevation:21,roll:-14,target:.51,zoom:1.07,tension:.83,speed:.83},twist:{...Ye,pattern:"twist",palette:"ice",elevation:38,roll:-23,zoom:1.09},shell:{...be,pattern:"shell",web:0,target:.35,density:1.34,speed:.62,palette:["#303284","#5177ff","#e2f9ff"],roll:-18,elevation:58,drift:.64,fray:.66,tension:.35,bloom:.84,glint:1.21,silk:1.39,aperture:.78,zoom:1.07},crown:{...Ye,pattern:"crown",palette:["#422656","#fe6e3b","#fff5a0"],roll:-13,elevation:68,fray:.31,speed:.64,zoom:.77,glint:1.61},aurora:{...Ye,pattern:"aurora",palette:["#6827be","#25d4bc","#beff8e"],elevation:8,roll:9,zoom:1.22,target:.53,speed:.56,fray:.86,tension:.66,silk:2.1,aperture:.84,glint:.96,bloom:.92},undertow:{...Be,pattern:"undertow"},surge:{...Be,pattern:"surge",speed:.71,drift:.43,aperture:1.21,fray:.48,zoom:1.16},breaker:{...Be,pattern:"breaker",speed:.86,zoom:1.21,target:.325,drift:.38,palette:["#5d556f","#ed839f","#ffe6c1"]},spring:{...Be,pattern:"spring",speed:.75,roll:19,elevation:23,zoom:1.03,target:.235,density:.735,fray:.247,glint:1.35,silk:1.26,beading:.89,turbulence:.47,aperture:1.11,coupling:0},gyre:{...Be,pattern:"gyre",speed:.59,drift:.67,elevation:54,roll:12,zoom:.91,fray:.71,aperture:.77,beading:.64,palette:["#362d66","#7779fb","#fed0ff"]},rain:{...Be,pattern:"rain",speed:.69,zoom:.76,target:.14,aperture:.57,elevation:49,roll:-13,glint:1.22,silk:1.28,density:1.08,fray:.57,palette:["#344d58","#2acead","#d3ffbf"]}},Nt={amplitude:[0,2.5],speed:[0,4],scale:[.25,4],tension:[0,1],sweep:[-2,2],fray:[0,2],turbulence:[0,2],web:[0,3],crest:[0,3],silk:[0,4],glint:[0,4],beading:[0,1],coupling:[0,1],backlight:[0,1],bloom:[0,3],aperture:[0,3],focus:[-3,3],elevation:[5,90],roll:[-360,360],orbit:[-360,360],zoom:[.5,4],drift:[0,2],target:[-1,2],damping:[.1,16],propagation:[.05,4],density:[.4,2],seed:[-2147483648,2147483647],value:[0,1]};function xe(e){if(typeof e!="string"||!/^#[0-9a-fA-F]{6}$/.test(e))throw new TypeError("Expected a #rrggbb color");let r=parseInt(e.slice(1),16);return[(r>>16)/255,(r>>8&255)/255,(r&255)/255]}function Re(e){let r=typeof e=="string"?Rt[e]:e;if(!Array.isArray(r)||r.length!==3)throw new TypeError("Expected a palette name or three colors");return r}function je(e={},r=be){let{preset:t,...i}=e;if(t!==void 0&&(typeof t!="string"||!Object.prototype.hasOwnProperty.call(st,t)))throw new TypeError("Unknown preset");let o={...t?st[t]:r};for(let n of Object.keys(Nt)){let c=i[n];if(c!==void 0){if(!Number.isFinite(c))throw new TypeError("Expected a finite number for "+n);o[n]=V(c,...Nt[n])}}if(o.seed=Math.trunc(o.seed),i.pattern!==void 0){if(typeof i.pattern!="string"||!Object.prototype.hasOwnProperty.call(At,i.pattern))throw new TypeError("Unknown pattern");o.pattern=i.pattern}return i.palette!==void 0&&(Re(i.palette).forEach(xe),o.palette=i.palette),typeof o.palette!="string"&&(o.palette=[...o.palette]),i.background!==void 0&&(i.background!==null&&xe(i.background),o.background=i.background),o}var{sin:j,cos:ie}=Math,Ot=Math.PI;function ye(e,r,t,i){e[0]=ie(r)*t,e[1]=j(r)*t,e[2]=i}var Fr=(e,r,t)=>{let i=te*r,o=i*2+t*.53,n=3*i-1.26*t,c=.809+.303*ie(n),s=.37+.39*j(n),l=.24+.44*ie(6*i+t*3.1),p=.03*j(21*i-3*t);ye(e.root,o-.45,c-.21,s-.14+.09*ie(3*i+t)),ye(e.knee,o-.35,c-.28+.31*l,s-.17),ye(e.neck,o-.09,c+p+.11,s+l*.18),ye(e.tip,o,c+p,s),e.intensity=.59+.67*(.5+.5*j(6*i-2.77*t))**5,e.spread=.58+.37*ie(24*i+t),e.opacity=.92},zr=(e,r,t,i,o)=>{let n=te*r+.24*t,c=o?1:-1,s=t*3.6+.2*j(5*n+t),l=.14*j(6*n+1.4*t)+.028*j(26*n-5*t)+.06*ie(9*n+t),p=.64+.198*j(s)+l-.128*o,a=.22+.12*ie(s)+.052*j(11*n+2*t);ye(e.root,n-c*.66,.091,.86+.09*ie(s)),ye(e.knee,n-c*.56,.29+.05*j(4*n),1.04+.22*ie(s)),ye(e.neck,n+c*.43,p+.416,a+.28),ye(e.tip,n,p,a),e.intensity=.47+.41*(1+j(8*n+t*3.5)),e.opacity=.9-.35*o,e.spread=.67+.56*ie(8*n+t)},Pr=(e,r,t,i,o)=>{let n=5.4*(r-.5),c=n*4.13+Ot*o+t*3.46,s=.39+.14*j(n*1.58-t*2.32),l=.039*j(25*n+4*t),p=(a,u,d,v,m)=>{a[0]=n+u,a[1]=d*ie(c+v),a[2]=m+d*j(c+v)};p(e.root,-.46,.03,-.4,.21),p(e.knee,-.29,.174,-.146,.22),p(e.neck,.04,s+l,.56,.25),p(e.tip,0,s+l,0,.25),e.intensity=.75+.58*ie(c+2*n)**2,e.spread=.71+.43*j(8*n+t*2),e.opacity=.94*Math.min(1,r*8,(1-r)*8)},_r=(e,r,t,i)=>{let{pow:o}=Math,n=r*Ot*2,c=n+t*.43,s=j(5*n+t*1.74+.52*j(3*n+t*.4)),l=j(11*n-2.8*t+.16*ie(8*c)),p=o(.5+.5*ie(4*n+t*2.5),2.5),a=(i-.5)*.13,u=.67+.18*s+.086*l+.023*j(24*n+3*t)+a,d=.43+.26*ie(c*3-t*2.15)+.15*s+.08*l+a*p,v=.84+.21*s+.28*ie(3*c),m=(x,f,y,g)=>{x[0]=ie(f)*y,x[1]=j(f)*y,x[2]=g};m(e.root,n-v*1.54,.061+.051*j(5*n+t),.05),m(e.knee,n-v,.29+.084*j(4*n+2.9*t),.13+d*.35),m(e.neck,n-v*.32,u+.069,d+.12*j(7*n-t)),m(e.tip,n,u,d),e.spread=.82+.41*p,e.opacity=.83+.17*j(3*n+t),e.intensity=.53+.7*p+.14*l},Lr=(e,r,t,i,o)=>{let n=te*r+t*.34,c=te*14*r+t*1.1,s=.5+.5*j(c),l=.56+.16*s+.12*ie(3*n+t*.5)+o*.22,p=.17+.32*s+.11*ie(4*n+t),a=.12+.2*i;ye(e.root,n-.57,.19+o*.15,.107),ye(e.knee,n-.19,.29+o*.12,.38*s),ye(e.neck,n+a,l-.18,p+.26),ye(e.tip,n,l,p),e.intensity=.28+1.38*s**3,e.opacity=o?.66:.92,e.spread=.28+.35*s},Ur=(e,r,t,i,o)=>{let n=(r-.5)*5.1,c=3.2*n+t*1.02+1.8*o,s=.27+.133*j(c)+.19*ie(2*n-t*.82-o),l=.34*j(c)+.15*ie(8*n-t)+.36*(o-1),p=.5+.5*j(2*c+1.8*t),a=s+.11*j(6*c+2*t)*j(n*4-t)*i;e.root[0]=n-.38,e.root[1]=l-1.18,e.root[2]=1.45+a,e.knee[0]=n+.15,e.knee[1]=l-.7,e.knee[2]=.92+a,e.neck[0]=n+.21,e.neck[1]=l-.13,e.neck[2]=.32+a,e.tip[0]=n,e.tip[1]=l,e.tip[2]=a+.21*i,e.intensity=.11+.93*p,e.opacity=(.64+.31*j(c*.5+t))*Math.min(1,r*8,(1-r)*8),e.spread=.72+.18*j(30*n+t)},ct={knot:Fr,medusa:zr,twist:Pr,shell:_r,crown:Lr,aurora:Ur};function Y(e,r,t,i){e[0]=r,e[1]=t,e[2]=i}var{sin:W,cos:ce,sqrt:Ir,max:ut,abs:Se}=Math;function Dr(e,r,t,i,o){let n=r*te+.085*W(2.4*t),c=ce(n),s=W(n),l=(t+.1)%1.12+(o-1)*1.12,p=ut(.003,1.91*l),a=h(.04,.3,l),u=h(-.115,.047,l),d=.133*W(4*n+3.34*t)+.068*W(8*n-5.53*t)+.033*W(13*n+5.3*t),v=i.turbulence*(d+.013*W(25*n+t*7.3)),m=ut(.018,p+v),f=(.645-.29*h(.17,.91,l))*u*(1+v*1.2),y=ut(.067,m+J(.61,-.56,h(.06,.41,l))),g=ut(.01,m-.18*a),k=m+(-.044+.32*a),b=W(5*n+t*3.2)*i.turbulence*.05;Y(e.root,c*y,s*y,-.012),Y(e.knee,c*g-s*b,s*g+c*b,.038),Y(e.neck,c*g-s*b,s*g+c*b,f*(.96+d*.2)),Y(e.tip,c*k,s*k,f),e.intensity=.5+.52*a+v,e.opacity=u*h(1.26,.73,l),e.spread=1}function Br(e,r,t,i,o){let n=o-3,c=(r-.5)*6.8,s=t*.77,l=n*1.17+((s+.585)%1.17-.585),p=2.69*c+t*2.37+1.93*l-t*1.66,a=4.23*c-t*1.74-2.55*l,u=W(12*c+t*4.12+l)*ce(7*c+l-t*3.78),d=l+.42*W(p)+.18*ce(a)+.062*i.turbulence*u,v=-.56*ce(p)+.19*W(a),m=.5+.5*ce(3.45*c+.48*p+t*2.74+3.48*l),x=.09+.26*W(2.21*c-1.93*t+l),f=.31*W(3.71*c+1.8*t-l),y=.5+.5*ce(1.64*c+t*2.3-2.61*l),g=.19+.43*m+.14*W(a)+.058*y+i.turbulence*(.14*u+.042*ce(32*c-6*t+l));Y(e.root,c-.86*v+f*.45,d-.67-.7*y,.014),Y(e.knee,c-.21*v+f,d-.21+y*.28,.013),Y(e.neck,c-.26*v+f,d-.08-y*.25,g*(1.21-.63*y)),Y(e.tip,c+v*x,d+x,g),e.intensity=.5+.97*m+.24*W(a),e.opacity=(.26+.74*h(.08,.38,g))*h(3.21,2.38,Se(l))*h(3.37,2.68,Se(c)),e.spread=1.26+.8*u}function Sr(e,r,t,i,o){let n=t*1.21+o*te/3-r*4.35,c=ce(n),s=W(n),l=i.turbulence*(.068*W(6.1*n+2.7*t)+.029*W(16*n-5*t)),p=.1+1.38*r+l,a=.5+.5*W(3*n-t*6.57),u=.31+a*.34+l,d=.13+.27*a;Y(e.root,(p-.18)*c+.47*s,(p-.18)*s-.47*c,.018),Y(e.knee,(p-.3)*c+.23*s,(p-.3)*s-.23*c,.09),Y(e.neck,(p-.06)*c-d*s,(p-.06)*s+d*c,u*.59),Y(e.tip,p*c-.15*s,p*s+.15*c,u),e.intensity=.63+.69*a,e.opacity=h(0,.21,r)*h(1,.65,r),e.spread=1.1}function Cr(e,r,t,i,o){let n=(r-.5)*6.6,c=o-2,s=2.7*n-t*1.53+1.31*c,l=c*.82+.53*W(s)+.43*W(2.1*n+1.71*t),p=.25+.18*W(4.5*n+2.65*t-c)+.21*ce(s)+.18*i.turbulence*W(9.7*n-t*4),a=.36*ce(s);Y(e.root,n-1,l-.45,p*.04),Y(e.knee,n-.84+a,l+.35,p-.43),Y(e.neck,n-.16,l-.51,p+.48),Y(e.tip,n+a,l+.21,p+.11),e.intensity=.35+.83*(.5+.5*W(s+2*t)),e.opacity=h(3.22,2.21,Se(n)),e.spread=.73}function Xr(e,r,t,i,o){let n=te*r,c=n+t*2.83,s=(.5+.5*ce(c))**4,l=W(c*4-4.2*t+1.42*o),p=.5+.5*W(3*n-t*1.38+o*1.8),a=.65+.056*l+.114*(o-1)*p+i.turbulence*.021*W(n*11-t*3),u=ce(n),d=W(n),v=.32+.13*ce(3*c+o),m=.09+.08*l+s*.28;Y(e.root,u*.47+d*v,d*.47-u*v,.04),Y(e.knee,u*(a-.09)+d*.4,d*(a-.09)-u*.4,m),Y(e.neck,u*(a+.14*s)+d*.15,d*(a+.14*s)-u*.15,m+.22*p),Y(e.tip,u*a,d*a,m+.12),e.intensity=.22+1.21*s+.18*p,e.opacity=(.38+s*.62)*(o===1?1:.52),e.spread=.35+.73*s}function Nr(e,r,t,i,o){let n=(r-.5)*6,c=o-1,s=n*3.6-t*3,l=W(s)*.21+.075*W(2.77*s+t*4),p=.5+.5*ce(2.2*s+3.45*t+c*.92),a=i.turbulence*(.048*W(35*n+1.3*t)+.034*W(67*n+t*4.7)),u=(.11+(.14+.63*i.value)*p+a)*(1-.37*Se(c)),d=l+.15*c;Y(e.root,n-.3,d-.32,-.11),Y(e.knee,n+.12,d-.36,u*.16),Y(e.neck,n-.16,d+.08,u*.7),Y(e.tip,n+.03*W(s),d+.11*ce(s),u),e.intensity=.32+1.4*p,e.opacity=(o===1?.89:.42)*h(2.89,2.1,Se(n)),e.spread=1.25}function Or(e,r,t,i,o){switch(i.pattern){case"burst":Dr(e,r,t,i,o);break;case"swell":Br(e,r,t,i,o);break;case"vortex":Sr(e,r,t,i,o);break;case"halo":Xr(e,r,t,i,o);break;case"veil":Cr(e,r,t,i,o);break;case"ribbon":Nr(e,r,t,i,o);break;case"still":break;default:kt(i.pattern)||ct[i.pattern](e,r,t,i.value,o)}}var We=256,Te=16;function Vr(e,r,t){if(!e.active)return 0;let i=e.spacing,o=e.width,n=e.height,c=r/i+(o-1)/2,s=t/(i*Ir(.75))+(n-1)/2,l=Math.floor(c),p=Math.floor(s);if(l<0||p<0||l>=o-1||p>=n-1)return 0;let a=e.displacement,u=p*o+l;return J(J(a[u],a[u+1],c-l),J(a[u+o],a[u+o+1],c-l),s-p)}var Ce=class{constructor(){this.data=new Float32Array(0);this.paths=0;this.samples=0;this.fiber={root:[0,0,0],knee:[0,0,0],neck:[0,0,0],tip:[0,0,0],intensity:1,opacity:1,spread:1}}allocate(r,t){this.paths=r,this.samples=t;let i=We*4,o=Math.ceil((t+1)*r*Te/i)*i;this.data.length!==o&&(this.data=new Float32Array(o))}update(r,t,i,o,n,c=1){let s=r.crest===0?0:n?c:o?.paths??At[r.pattern],l=n??o?.trace;this.fiber.shaft=1;let p=Math.max(64,Math.round(384*r.density));if(this.allocate(s,p),!s)return;let a=this.fiber,u=this.data,d=1/r.scale;for(let v=0;v<this.paths;v++)for(let m=0;m<=p;m++){let x=m/p,f=(v*(p+1)+m)*Te;l?(a.opacity=a.intensity=a.spread=a.shaft=1,Y(a.root,0,0,0),Y(a.knee,0,0,0),Y(a.neck,0,0,0),Y(a.tip,0,0,0),l(a,x,i,r.value,v)):Or(a,x,i,r,v);let y=Vr(t,J(a.neck[0],a.tip[0],r.sweep)*d,J(a.neck[1],a.tip[1],r.sweep)*d);u[f]=a.root[0]*d,u[f+1]=a.root[1]*d,u[f+2]=a.root[2],u[f+3]=V(a.opacity)*r.crest,u[f+4]=a.knee[0]*d,u[f+5]=a.knee[1]*d,u[f+6]=a.knee[2]*r.amplitude+y*.26,u[f+7]=V(a.intensity+Se(y)*1.3,0,5),u[f+8]=a.neck[0]*d,u[f+9]=a.neck[1]*d,u[f+10]=a.neck[2]*r.amplitude+y*.86,u[f+11]=a.spread,u[f+12]=J(a.neck[0],a.tip[0],r.sweep)*d,u[f+13]=J(a.neck[1],a.tip[1],r.sweep)*d,u[f+14]=a.tip[2]*r.amplitude+y,u[f+15]=V(a.shaft??1,0,5)}}};var lt=`#version 300 es
precision highp float;
precision highp int;

uniform highp sampler2D uMesh;
uniform vec4 uLens;       // world size x,y, camera distance, target
uniform vec4 uPose;       // orbit and elevation (cos, sin)
uniform vec4 uTilt;       // roll (cos, sin), focus, aperture
uniform vec4 uScreen;     // pixels, scale, exposure
uniform float uBeads;
uniform float uCarry;
uniform float uBacklight;
uniform vec4 uWeave;      // tension, fray, silk, glint
uniform vec4 uDetail;     // strands/edge, steps, tips/knot, time

struct Knot { vec3 p; float seed; vec3 d; float e; float mask; float gap; };
Knot knot(int id) {
  ivec2 tc = ivec2(3 * (id % 128), id / 128);
  vec4 a = texelFetch(uMesh, tc, 0);
  vec4 b = texelFetch(uMesh, tc + ivec2(1,0), 0);
  vec2 c = texelFetch(uMesh, tc + ivec2(2,0), 0).xy;
  return Knot(a.xyz, a.a, b.xyz, b.a, c.x, c.y);
}
vec2 rot(vec2 p, vec2 cs) {
  return vec2(cs.x*p.x - cs.y*p.y, cs.y*p.x + cs.x*p.y);
}
vec3 eye(vec3 p) {
  vec2 q = rot(p.xy, uPose.xy);
  vec2 yz = rot(vec2(q.y, p.z - uLens.w), vec2(uPose.w,-uPose.z));
  return vec3(rot(vec2(q.x, yz.x), uTilt.xy), -yz.y);
}
vec4 project(vec3 v) {
  float w = max(.04, 1. + v.z / uLens.z);
  return vec4(2. * v.xy / uLens.xy, v.z * .125, w);
}
float coc(vec3 p) {
  float d = abs(p.z - uTilt.z) / max(.35, 1. + p.z / uLens.z);
  return uTilt.w * uScreen.z * min(15. - 3.*uBeads, max(0., d - .165 - .025*uBeads - .09*uCarry) * (8.1 - 1.6*uBeads - 1.08*uCarry));
}
vec3 rand3(float n) {
  vec3 a = fract(n * vec3(.1031, .11369, .13787));
  a += dot(a, a.yzx+19.19);
  return fract((a.xxy+a.yzz)*a.zyx) - .5;
}
`,Vt=lt+`
void main() {
  Knot k = knot(gl_VertexID);
  vec3 p = k.p + vec3(.2, .2, .16) * k.d;
  p.z -= .082;
  gl_Position = project(eye(p));
  if (k.mask < .05) gl_Position.z = gl_Position.w;
}
`,Gt=`#version 300 es
precision highp float;
out vec4 color;
void main() { color = vec4(gl_FragCoord.z,1.,0.,0.); }
`,Yt=lt+`
layout(location = 0) in uvec2 edge;
out vec4 vLight;
out vec4 vLine;

void main() {
  Knot a = knot(int(edge.x)), b = knot(int(edge.y));
  float t = float(gl_VertexID / 2) / uDetail.y;
  float s = 1. - t;
  float side = float((gl_VertexID % 2) * 2 - 1);
  float id = float(gl_InstanceID) + 7.;
  vec3 f = rand3(id);
  vec3 g = rand3(id + 370.72);
  // Under strain wet fibers cling together in two or three finer cords.
  // Keep the individual variation within a cord much smaller than the gap.
  float cord = float(gl_InstanceID % 3);
  float group = float(gl_InstanceID / int(uDetail.x))*13.7 + cord*37.19;
  float wet = .847*uCarry;
  f = mix(f, rand3(group)*1.16, wet);
  g = mix(g, rand3(group+517.33)*1.16, wet);
  float tension = uWeave.x;
  float fray = uWeave.y;
  float p = 6.4 - 3.85 * tension + f.z * (1.1 + fray * 2.);
  float lift = .08 + .52 * tension;
  float spread = (.028 + fray * .62) * a.gap;
  vec3 da = a.d + f * spread * (.16 + a.e);
  vec3 db = b.d + g * spread * (.16 + b.e);
  vec3 mid = (da + db) * vec3(.16, .16, .77) * lift;
  mid.xy += spread * (f.xy - g.yz) * .73;
  mid.z += a.gap * (.14 + fray * .32) * g.z;
  mid.z += uCarry * a.gap * (cord - 1.) * .063;
  vec3 power = max(vec3(1.25), p * vec3(2.8, 2.8, .92));
  vec3 A = (da - mid) * pow(vec3(s),power - 1.);
  vec3 B = (db - mid) * pow(vec3(t),power - 1.);
  vec3 pos = mix(a.p, b.p, t) + mid + s * A + t * B;
  vec3 diff = b.p - a.p + power * (B - A);

  vec3 v = eye(pos);
  vec3 dv = eye(pos + diff) - v;
  vec2 slope = dv.xy - v.xy * (dv.z / max(.1, uLens.z + v.z));
  vec2 normal = normalize(vec2(-slope.y, slope.x) + vec2(.00001));
  gl_Position = project(v);
  float blur = coc(v);
  float width = .88 + uScreen.z * .23 + blur;
  gl_Position.xy += 2. * normal * width * side * gl_Position.w / uScreen.xy;

  float brightness = .74 + f.y * .75;
  float tip = max(pow(s, 9.),pow(t, 9.));
  float e = mix(a.e,b.e,t);
  float density = a.gap / .115;
  float exposure = uScreen.w * density * uScreen.z;
  float shade = (.42 + .58 * max(0., dot(normal,vec2(.36,.93)))) * .72 + .28;
  float base = (.45 + 1.83 * exp(-6. * e)) * brightness * shade;
  float edgeLuma = (.74 + e * (.32 + 2.74 * tip * tip));
  float energy = edgeLuma * base * exposure / uDetail.x * uWeave.z;
  energy *= mix(a.mask, b.mask, t);
  vLight = vec4(energy, energy * (.045 + e * 2. * tip * tip + .24 * exp(-8.*e) + uCarry*.122), 0., 0.);
  vLine = vec4(side, width, f.x + .5, t);
  if (a.mask + b.mask < .001) gl_Position = vec4(2.,2.,2.,1.);
}
`,jt=`
uniform highp sampler2D uScreenDepth;
uniform bool uWalls;
uniform vec2 uInvSize;
float transmission(float width) {
  if (!uWalls) return 1.;
  vec2 uv = gl_FragCoord.xy * uInvSize;
  vec2 d = textureLod(uScreenDepth,uv,log2(max(1.6,width*.9))).rg;
  float depth = d.r / max(.002,d.g);
  float hide = smoothstep(.0025,.0135,gl_FragCoord.z-depth);
  return 1. - .988 * d.g * hide;
}
`,Ft=`#version 300 es
precision highp float;
in vec4 vLight;
in vec4 vLine;
uniform float uBeads;
out vec4 color;
${jt}
void main() {
  float q = max(0.,1. - vLine.x * vLine.x);
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00583)) + vLine.z));
  float profile = q*q * mix(.57 + grain * .86, 1., smoothstep(1., 3.8, vLine.y));
  // The grain is tied to arc position. Shallow focus hides individual beads.
  float phase = vLine.w * (42. + 49. * vLine.z) + 171. * vLine.z;
  float speck = fract(sin(floor(phase) * .9137 + vLine.z*61.91) * 112.13);
  float drop = smoothstep(.04, .39, min(fract(phase), 1. - fract(phase)));
  float gather = .11 + drop * (speck * speck) * 4.88;
  profile *= mix(1., gather, uBeads*(1.-smoothstep(1.6,5.8,vLine.y)));
  color = vLight * (profile / max(vLine.y, .7)) * transmission(vLine.y);
}
`,Wt=lt+`
out vec2 vTip;
void main() {
  Knot k = knot(gl_InstanceID);
  vec3 rnd = rand3(float(gl_VertexID) * 7.129 + float(gl_InstanceID) * 32.51);
  vec3 jitter = rnd * (.145 + .6 * uWeave.y) * k.gap * (.18 + k.e);
  vec3 p = eye(k.p + k.d + jitter);
  gl_Position = project(p);
  float blur = coc(p);
  float s = uScreen.z / gl_Position.w;
  float hot = k.e * (1.34 + rnd.z) * (1.-.64*uCarry);
  float size = (1. + .4 * rnd.y + hot * .91) * s;
  float radius = sqrt(.52 + size * size + blur * blur);
  gl_PointSize = 2. * radius;
  float density = k.gap / .115;
  float e = (.094 + hot * 3.4) * k.mask * size * size * density * density;
  e *= uScreen.w * uWeave.w / (radius * radius * uDetail.z);
  vTip = vec2(e, blur / radius);
  if (k.mask <= .001) gl_Position = vec4(2.,2.,2.,1.);
}
`,zt=`#version 300 es
precision highp float;
in vec2 vTip;
out vec4 color;
${jt}
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float r = dot(p,p);
  float q = max(0.,1.-r);
  float profile = mix(3. * q*q, 1.19 * (1.-smoothstep(.55,1.,r)), vTip.y);
  float emission = profile * vTip.x * transmission(1.6+vTip.y*6.);
  color = vec4(0., emission, 0., 0.);
}
`,Pt=lt+`
uniform highp sampler2D uTrace;
uniform vec4 uBundle; // samples per path, fibers per sample, seed, turbulence

void loadFiber(int id, out vec4 a, out vec4 b, out vec4 c, out vec4 d) {
  ivec2 tc = ivec2(4*(id % 64), id / 64);
  a = texelFetch(uTrace,tc,0);
  b = texelFetch(uTrace,tc+ivec2(1,0),0);
  c = texelFetch(uTrace,tc+ivec2(2,0),0);
  d = texelFetch(uTrace,tc+ivec2(3,0),0);
}
void spine(int id, float index, out vec4 a, out vec4 b, out vec4 c, out vec4 d, out vec3 rnd, out float along, out vec3 across) {
  int n = int(uBundle.x);
  int j = id + id/n;
  vec4 a1,b1,c1,d1;
  loadFiber(j,a,b,c,d);
  loadFiber(j+1,a1,b1,c1,d1);
  across = mix(c1.xyz-c.xyz,d1.xyz-d.xyz,.33);
  float k = float(id % n);
  float p = k + uBundle.z * .18;
  rnd = rand3(p * 141.563 + 2.3 * index);
  float u = (index + .5 + .13 * rnd.x) / uBundle.y;
  float v = u + .26 * sin(u * 3.14159) * cos((k + u) * 2.0944);
  a = mix(a,a1,u);
  b = mix(b,b1,u);
  c = mix(c,c1,v);
  d = mix(d,d1,v);
  along = (k + v) / uBundle.x;
  float t = uDetail.w;
  float bundle = p + u;
  float corrugation = .5 + .5 * sin(1.72 * bundle + 1.2 * sin(.163*bundle + t*2.3));
  float noise = sin(.81 * bundle + 2.11*t) * sin(2.3*bundle - 1.7*t);
  float scatter = uWeave.y * c.w;
  float teeth = uBundle.w * (.038 * noise + .032 * corrugation) * (1. - uCarry*.38);
  vec3 offset = vec3(.36*teeth,.62*teeth,teeth) + rnd * (.006 + scatter * .029);
  d.xyz += offset;
  c.xyz += .67 * offset + scatter * rnd.zxy * .024;
  b.xyz += scatter * rnd.xzy * .032;
  b.w *= .56 + .84 * corrugation * corrugation;
}

// A neck under strain opens small gaps that let the far fibers shine
// through. The surface closes again once the lip has unfurled.
float stretch(vec4 a, vec4 b, vec4 d) {
  float reach = length(d.xy - b.xy);
  return uCarry * smoothstep(.36,.56,d.z-a.z) *
    smoothstep(.017,.124,reach) * (1.-smoothstep(.28,.64,reach)) *
    (1.-smoothstep(1.4,2.5,d.w));
}
`,qt=Pt+`
out float weight;
void main() {
  int n = int(uBundle.x);
  int knotID = gl_InstanceID + gl_InstanceID / n + (gl_VertexID % 2);
  vec4 a,b,c,d;
  loadFiber(knotID,a,b,c,d);
  float t = float(gl_VertexID/2)/uDetail.y;
  float s = 1.-t;
  vec3 ab = mix(a.xyz,b.xyz,t), bc = mix(b.xyz,c.xyz,t), cd = mix(c.xyz,d.xyz,t);
  vec3 pos = mix(mix(ab,bc,t),mix(bc,cd,t),t);
  pos.z += (uWeave.x-.5) * t*s * d.z;
  gl_Position = project(eye(pos));
  weight = smoothstep(.0,.17,t) * (1.-smoothstep(.84,1.,t)) * min(1.,a.w) * (1.-.356*stretch(a,b,d));
  if (uBacklight > 0.) {
    float u = float(knotID % (n + 1)) / float(n);
    float open = smoothstep(.12,.32,d.z-a.z)*smoothstep(.039,.173,length(d.xy-b.xy))*(1.-smoothstep(.37,.71,length(d.xy-b.xy)));
    float bars = smoothstep(.13,.34,.5+.5*sin(6.283185*42.*u+.97*cos(19.*u)));
    weight *= 1. - uBacklight*open*(.96*bars)*smoothstep(.338,.726,t);
  }
}
`,Ht=`#version 300 es
precision highp float;
in float weight;
out vec4 color;
void main() {
  if (weight < .02) discard;
  color = vec4(weight * gl_FragCoord.z, weight,0.,0.);
}
`,Kt=Pt+`
out vec4 vLight;
out vec4 vLine;
void main() {
  float t = float(gl_VertexID/2) / uDetail.y;
  float s = 1.-t;
  float side = float((gl_VertexID%2)*2-1);
  vec4 a,b,c,d; vec3 rnd, across; float along;
  int threads = int(uBundle.y);
  spine(gl_InstanceID/threads, float(gl_InstanceID%threads),a,b,c,d,rnd,along,across);
  vec3 ab = mix(a.xyz,b.xyz,t), bc = mix(b.xyz,c.xyz,t), cd = mix(c.xyz,d.xyz,t);
  float taut = uWeave.x - .5;
  vec3 left = mix(ab,bc,t), right = mix(bc,cd,t);
  vec3 pos = mix(left,right,t);
  pos.z += taut * t*s * d.z;
  vec3 v = eye(pos);
  vec3 dv = eye(pos + right - left + vec3(0.,0.,taut*(s-t)*d.z/3.)) - v;
  vec2 slope = dv.xy - v.xy * (dv.z / max(.1, uLens.z + v.z));
  vec2 normal = normalize(vec2(-slope.y,slope.x) + vec2(.00001));
  gl_Position = project(v);
  float width = .88 + uScreen.z * .23 + coc(v);
  gl_Position.xy += 2. * normal * width * side * gl_Position.w / uScreen.xy;
  float power = a.w * (.9 + rnd.y) * uScreen.z * uScreen.w * (384. / uBundle.x) / uBundle.y;
  float over = pow(t,8.+19.*uBeads);
  float ribs = pow(.5+.5*sin(along*6.283185*99. + 1.14*sin(37.*along + uDetail.w)),2.);
  float shaft = smoothstep(.12,.8,t) * (.33 + .48 * over) * (.52 + b.w) * (.095 + 1.21 * ribs);
  float rim = over * (.38 - .11*uBeads + (2.37 - .40*uBeads) * over) * (.51 + .88*ribs);
  float shade = .19 + .77 * abs(normal.x*.51+normal.y*.86);
  float fleck = clamp(.56+1.25*rnd.z,0.,1.);
  shaft *= (.59 + .61*fleck) * d.w;
  rim *= .5 + .98*fleck;
  // Colored light arrives through the inside of the lip. The front
  // remains nearly dark, so the near threads silhouette against it.
  float back = smoothstep(-.083,.146,eye(d.xyz).z-eye(b.xyz).z);
  float bud = uCarry*smoothstep(2.7,3.9,d.w)*(1.-smoothstep(.19,.51,b.w));
  float grazing = smoothstep(.16,.72,t) * (1.-.71*over);
  float forward = uCarry*back*grazing*(.012+.115*b.w)*(.42+.58*fleck)*(1.-bud);
  float stretchLight = stretch(a,b,d);
  forward += stretchLight * .085 * back * grazing;
  shaft *= 1.-uCarry*(.66-.68*back);
  shaft *= 1.-.64*stretchLight;
  shaft += bud*.39*smoothstep(.005,.28,t)*(1.-smoothstep(.24,.68,t))*(.48+.51*ribs);
  rim *= (1.-.29*uCarry)*(1.-.92*bud);
  if (uBacklight > 0.) {
    vec3 n = cross(across,right-left);
    vec3 ne = (eye(pos+n)-v) / max(1e-6,length(n));
    vec3 view = normalize(vec3(v.xy,uLens.z+v.z));
    float facing = clamp(dot(ne,view),-1.,1.);
    float through = smoothstep(-.11,.45,facing);
    float rimLight = pow(1.-abs(facing),6.);
    float strain = smoothstep(.19,.42,d.z-a.z)*(1.-smoothstep(.42,.79,length(d.xy-b.xy)));
    float falloff = smoothstep(.072,.8,t)*(1.-over*.82);
    float spread = smoothstep(.178,.426,length(d.xy-b.xy))*(1.-smoothstep(.267,.438,d.z-a.z));
    float lit = .118 + .64*through - .114*strain + spread*(.857+1.73*(1.-through));
    shaft *= mix(1.,lit,uBacklight);
    forward *= mix(1.,.016+.76*through+.12*spread,uBacklight);
    forward += uBacklight * spread * smoothstep(.05,.415,t) * (.138+.288*b.w) * (.98-.56*through) * (.347+1.072*ribs);
    forward += uBacklight*falloff*((.0008+.229*b.w)*strain*through*smoothstep(.41,.896,t) + .066*rimLight*(.59+.71*strain))*(.64+.36*fleck);
  }
  vLight = vec4(uWeave.z * shaft * shade, uWeave.w * (rim * b.w + forward),0.,0.) * power * 3.86;
  vLine = vec4(side,width,rnd.y+.5,t);
  if (a.w < .0001) gl_Position = vec4(2.,2.,2.,1.);
}
`,Qt=Pt+`
out vec2 vTip;
void main() {
  vec4 a,b,c,d; vec3 rnd, across; float along;
  spine(gl_InstanceID,float(gl_VertexID),a,b,c,d,rnd,along,across);
  vec3 p = eye(d.xyz + rnd.zxy * (.01 + .043*uWeave.y) * c.w);
  gl_Position = project(p);
  float blur = coc(p);
  float s = uScreen.z / gl_Position.w;
  float size = (.68 + .91 * rnd.z + b.w * .39) * (1. + .17*uBeads - .124*uCarry) * s;
  blur *= 1.-.459*uBacklight;
  float radius = sqrt(.52 + size * size + blur * blur);
  gl_PointSize = 2. * radius;
  float bud = uCarry*smoothstep(2.7,3.9,d.w)*(1.-smoothstep(.19,.51,b.w));
  float e = (14.2 + 22.*bud) * a.w * b.w * size * size * (384. / uBundle.x);
  e *= uScreen.w * uWeave.w / (radius * radius * uBundle.y);
  vTip = vec2(e, blur / radius);
  if (a.w < .0001) gl_Position = vec4(2.,2.,2.,1.);
}
`,Zt=`#version 300 es
precision highp float;
out vec2 uv;
void main() {
  uv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(2.*uv-1.,0.,1.);
}
`,Jt=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uLight;
uniform vec3 uBase;
uniform vec3 uTint;
uniform vec3 uPeak;
uniform vec4 uGround;
uniform vec4 uPost;
out vec4 color;

// Approximate a smooth Gaussian with a cubic B-spline on each mip level.
// Four hardware-filtered reads cover 16 neighboring texels. Blending whole
// levels keeps the scattering radius continuous across resizes and zooms.
vec2 halo(float level) {
  vec2 dim = vec2(textureSize(uLight, int(level)));
  vec2 pos = uv * dim - .5;
  vec2 base = floor(pos);
  vec2 a = pos - base, b = 1. - a;
  vec2 v0 = b*b*b/6.;
  vec2 v1 = (4. - 6.*a*a + 3.*a*a*a)/6.;
  vec2 v2 = (4. - 6.*b*b + 3.*b*b*b)/6.;
  vec2 v3 = a*a*a/6.;
  vec2 left = v0 + v1, right = v2 + v3;
  vec2 lo = (base - .5 + v1 / left) / dim;
  vec2 hi = (base + 1.5 + v3 / right) / dim;
  vec2 a0 = mix(textureLod(uLight,lo,level).rg,textureLod(uLight,vec2(hi.x,lo.y),level).rg,right.x);
  vec2 a1 = mix(textureLod(uLight,vec2(lo.x,hi.y),level).rg,textureLod(uLight,hi,level).rg,right.x);
  return mix(a0,a1,right.y);
}

void main() {
  vec2 f = textureLod(uLight, uv, 0.).rg;
  vec2 spread = vec2(0.);
  if (uPost.x > 0.) {
    float end = floor(log2(float(max(textureSize(uLight,0).x,textureSize(uLight,0).y))));
    float level = clamp(1.94+log2(uPost.z),0.,end);
    float k = min(end,floor(level));
    float t = fract(level);
    vec2 a = halo(k);
    vec2 b = halo(min(k+1.,end));
    vec2 c = halo(min(k+2.,end));
    vec2 d = halo(min(k+3.,end));
    spread = mix(.31*a+.21*b+.33*c, .31*b+.21*c+.33*d,t);
  }
  vec2 l = (f + spread * uPost.x) * uPost.y;
  float silk = 1. - exp(-max(0.,l.x-.03));
  float light = 1. - exp(-l.y*l.y/(l.y+.012));
  float peak = 1. - exp(-.136 * l.y);
  vec3 c = mix(silk * uBase, mix(uTint, uPeak, peak), light);
  float alpha = mix(silk, 1., light);
  float lens = 1. - .29 * dot(uv-.5,uv-.5);
  c *= lens;
  alpha *= lens;
  color = vec4(c + (1.-alpha)*uGround.rgb, alpha + (1.-alpha)*uGround.a);
}
`;var Yr={draft:[1,12,3],balanced:[3,16,7],high:[6,22,14],ultra:[12,28,26]};function Pe(e,r,t){let i=e.createProgram();try{for(let[n,c]of[[e.VERTEX_SHADER,r],[e.FRAGMENT_SHADER,t]]){let s=e.createShader(n);if(e.shaderSource(s,c),e.compileShader(s),e.attachShader(i,s),e.deleteShader(s),!e.getShaderParameter(s,e.COMPILE_STATUS))throw new Error("Fibril shader: "+e.getShaderInfoLog(s))}if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw new Error("Fibril link: "+e.getProgramInfoLog(i));let o={};for(let n=0;n<e.getProgramParameter(i,e.ACTIVE_UNIFORMS);n++){let c=e.getActiveUniform(i,n).name;o[c]=e.getUniformLocation(i,c)}return{program:i,uniforms:o}}catch(o){throw e.deleteProgram(i),o}}function _t(e){let r=!!e.getExtension("EXT_color_buffer_float")||!!e.getExtension("EXT_color_buffer_half_float"),t=Pe(e,Vt,Gt),i=Pe(e,Yt,Ft),o=Pe(e,Wt,zt),n=Pe(e,Kt,Ft),c=Pe(e,Qt,zt),s=e.createTexture(),l=0,p=Pe(e,Zt,Jt),a=Pe(e,qt,Ht),u=e.createTexture(),d=e.createTexture(),v=e.createTexture(),m=e.createBuffer(),x=e.createBuffer(),f=e.createFramebuffer(),y=e.createRenderbuffer(),g=e.createVertexArray(),k=0,b=0,w,E=r?1:.15;e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,u),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,v),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,d),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.bindVertexArray(g),e.bindBuffer(e.ARRAY_BUFFER,m),e.enableVertexAttribArray(0),e.vertexAttribIPointer(0,2,e.UNSIGNED_INT,0,0),e.bindVertexArray(null),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,x);function M(A,I){if(e.bindRenderbuffer(e.RENDERBUFFER,y),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,A,I),e.activeTexture(e.TEXTURE3),e.texImage2D(e.TEXTURE_2D,0,r?e.RG16F:e.RGBA8,A,I,0,r?e.RG:e.RGBA,r?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.activeTexture(e.TEXTURE1),e.texImage2D(e.TEXTURE_2D,0,r?e.RGBA16F:e.RGBA8,A,I,0,e.RGBA,r?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,d,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,y),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw new Error("Fibril framebuffer unavailable");e.viewport(0,0,A,I),k=A,b=I}function F(A,I,R,N,P,Q,q){let D=e.drawingBufferWidth,G=e.drawingBufferHeight;if(!(D&&G)||e.isContextLost())return;e.bindFramebuffer(e.FRAMEBUFFER,f),(D!==k||G!==b)&&M(D,G),e.activeTexture(e.TEXTURE0);let ee=I.length/(Ve*4);if(A!==w?(e.bindBuffer(e.ARRAY_BUFFER,m),e.bufferData(e.ARRAY_BUFFER,A.edges,e.STATIC_DRAW),e.bufferData(e.ELEMENT_ARRAY_BUFFER,A.faces,e.STATIC_DRAW),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,Ve,ee,0,e.RGBA,e.FLOAT,I),w=A):e.texSubImage2D(e.TEXTURE_2D,0,0,0,Ve,ee,e.RGBA,e.FLOAT,I),R.paths){e.activeTexture(e.TEXTURE2);let $=R.data.length/(We*4);$!==l?(e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,We,$,0,e.RGBA,e.FLOAT,R.data),l=$):e.texSubImage2D(e.TEXTURE_2D,0,0,0,We,$,e.RGBA,e.FLOAT,R.data)}let[X,Z,T]=Yr[q],U=G/N.height/306;function B($){e.useProgram($.program);let O=$.uniforms;e.uniform1i(O.uMesh,0),e.uniform1i(O.uTrace,2),e.uniform1i(O.uWalls,R.paths||P.web>0?1:0),e.uniform1i(O.uScreenDepth,3),e.uniform2f(O.uInvSize,1/D,1/G),e.uniform4f(O.uBundle,R.samples,X*2,P.seed%8192,P.turbulence),e.uniform4f(O.uLens,N.width,N.height,N.distance,N.target),e.uniform4f(O.uPose,N.orbitX,N.orbitY,N.cos,N.sin),e.uniform4f(O.uTilt,N.rollX,N.rollY,N.focus,P.aperture),e.uniform4f(O.uScreen,D,G,U,E),e.uniform4f(O.uWeave,P.tension,P.fray,P.silk,P.glint),e.uniform1f(O.uBeads,P.beading),e.uniform1f(O.uCarry,P.coupling),e.uniform1f(O.uBacklight,P.backlight),e.uniform4f(O.uDetail,X,Z,T,Q)}e.clearColor(0,0,0,0),e.depthMask(!0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.disable(e.BLEND),(R.paths||P.web>0)&&(e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,u,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),P.web>0&&(B(t),e.drawElements(e.TRIANGLES,A.faces.length,e.UNSIGNED_INT,0)),R.paths&&(B(a),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,2*(Z+1),R.paths*R.samples)),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,d,0),e.activeTexture(e.TEXTURE3),e.generateMipmap(e.TEXTURE_2D)),e.disable(e.DEPTH_TEST),e.depthMask(!1),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),P.web>0&&(B(i),e.bindVertexArray(g),e.vertexAttribDivisor(0,X),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,2*(Z+1),A.edges.length/2*X),e.bindVertexArray(null),B(o),e.drawArraysInstanced(e.POINTS,0,T,A.count)),R.paths&&(B(n),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,2*(Z+1),R.samples*R.paths*X*2),B(c),e.drawArraysInstanced(e.POINTS,0,X*2,R.samples*R.paths)),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.bindFramebuffer(e.FRAMEBUFFER,null),e.activeTexture(e.TEXTURE1),e.generateMipmap(e.TEXTURE_2D),e.useProgram(p.program);let C=p.uniforms,H=Re(P.palette);e.uniform1i(C.uLight,1),e.uniform3fv(C.uBase,xe(H[0])),e.uniform3fv(C.uTint,xe(H[1])),e.uniform3fv(C.uPeak,xe(H[2])),P.background?e.uniform4f(C.uGround,...xe(P.background),1):e.uniform4f(C.uGround,0,0,0,0),e.uniform4f(C.uPost,P.bloom,1/E,U,0),e.drawArrays(e.TRIANGLES,0,3)}function z(){for(let A of[t,i,o,p,n,c,a])e.deleteProgram(A.program);e.deleteVertexArray(g),e.deleteBuffer(m),e.deleteBuffer(x),e.deleteTexture(d),e.deleteTexture(s),e.deleteTexture(u),e.deleteTexture(v),e.deleteFramebuffer(f),e.deleteRenderbuffer(y)}return{draw:F,dispose:z}}function _e(e,r,t){let i=e.drift;(e.pattern==="spring"||e.pattern==="plume")&&(t=1.41*Math.sin(te*(t%me)/me));let o=e.pattern==="undertow",n=o?t%12:0,c=n*te/12,s=o?Math.max(h(2.41,1.45,n),h(10.55,11.59,n)):0,l=o?h(1.85,2.44,n)*h(3.54,2.66,n):0,p=o?h(1.85,2.4,n)*h(3.74,3.07,n)+h(6.98,7.75,n)*h(11.08,10.34,n):0,a=o?h(3.06,3.92,n)*h(7.87,7.09,n):0,u=o?h(8.46,8.96,n)*h(9.835,9.242,n)+h(9.845,10.145,n)*h(10.798,10.33,n):0,d=o?h(8.31,8.79,n)*h(10.821,10.43,n):0,v=o?Math.min(1,i/.18):0;o&&(t=3.1*Math.sin(c)+.61*Math.sin(3*c));let m=(e.elevation+v*(2*p-a+3.6*(d-u)-.92*u))*Ze+i*.067*Math.sin(.77*t),x=e.roll*Ze+i*.13*Math.sin(.43*t),f=e.orbit*Ze+i*(.36*Math.sin(.35*t)+.12*Math.sin(.86*t)),g=1.78/(e.zoom*(1+v*(-.033*a-.071*p+e.coupling*(.096*u-.023*s)))*(1+i*.082*Math.sin(.91*t)))/Math.min(1.18,Math.max(.59,r/1.53));return{cos:Math.cos(m),sin:Math.sin(m),rollX:Math.cos(x),rollY:Math.sin(x),orbitX:Math.cos(f),orbitY:Math.sin(f),width:g*r,height:g,distance:4.75,target:e.target+v*((.045+e.coupling*.093)*a-.052*p+(.178*l+.091*s+.115*d-.112*u)*e.coupling),focus:e.focus+i*.19*Math.sin(1.38*t)}}function Xe(e,r,t,i){let o=e.orbitX*r-e.orbitY*t,n=e.orbitY*r+e.orbitX*t,c=i-e.target,s=n*e.sin+c*e.cos,l=n*e.cos-c*e.sin,p=e.distance/Math.max(.1,e.distance+l);return{x:.5+(o*e.rollX-s*e.rollY)*p/e.width,y:.5-(o*e.rollY+s*e.rollX)*p/e.height,depth:l}}function Ne(e,r,t,i=0){let o=(r-.5)*e.width,n=(.5-t)*e.height,c=o*e.rollX+n*e.rollY,s=-o*e.rollY+n*e.rollX,l=i-e.target,p=(s*(1-l*e.sin/e.distance)-l*e.cos)/Math.max(.01,e.sin-s*e.cos/e.distance),a=c*(1+(p*e.cos-l*e.sin)/e.distance);return{x:a*e.orbitX+p*e.orbitY,y:p*e.orbitX-a*e.orbitY}}function $t(e){return{draw(r,t,i,o,n,c,s){let l=e.canvas.width,p=e.canvas.height,a=p/o.height/306,[u,d,v]=Re(n.palette),m=s==="draft"?2:1;if(e.save(),e.clearRect(0,0,l,p),n.background&&(e.fillStyle=n.background,e.fillRect(0,0,l,p)),e.lineCap="round",e.globalCompositeOperation="lighter",n.web>0){let y=[];for(let g=0;g<r.count;g++){let k=Ie*g,b=Xe(o,t[k]+t[k+4],t[k+1]+t[k+5],t[k+2]+t[k+6]);y.push({x:b.x*l,y:b.y*p,alpha:t[k+8],e:t[k+7]})}e.strokeStyle=u,e.fillStyle=d;for(let g=0;g<r.edges.length;g+=2*m){let k=r.edges[g],b=r.edges[g+1],w=y[k],E=y[b];if(w.alpha+E.alpha<.01||Math.min(w.x,E.x)>l||Math.max(w.x,E.x)<0||Math.min(w.y,E.y)>p||Math.max(w.y,E.y)<0)continue;let M=k*Ie,F=b*Ie,z=Xe(o,(t[M]+t[F])/2,(t[M+1]+t[F+1])/2,(t[M+2]+t[F+2])/2+.24*n.tension*(t[M+6]+t[F+6])),A=(w.e+E.e)*.5;e.globalAlpha=V((.19+.19*A)*(w.alpha+E.alpha)*n.silk),e.lineWidth=Math.max(.42,a*(.83+A)),e.beginPath(),e.moveTo(w.x,w.y),e.quadraticCurveTo(z.x*l,z.y*p,E.x,E.y),e.stroke(),w.e>.04&&(e.globalAlpha=V(w.e*n.glint*w.alpha*.54),e.beginPath(),e.arc(w.x,w.y,Math.max(.47,1.65*a),0,Math.PI*2),e.fill())}}let x=i.data,f=y=>Xe(o,x[y],x[y+1],x[y+2]);for(let y=i.paths*(i.samples+1)-1;y>=0;y-=m){let g=y*Te,k=x[g+3];if(k<.002)continue;let b=f(g),w=f(g+4),E=f(g+8),M=f(g+12),F=x[g+7],z=n.aperture*Math.min(10,Math.max(0,Math.abs(M.depth-o.focus)-.12)*6)*a,A=Math.max(.55,.94*a+z),I=k*(.63+F*.42)*m*a/(A*n.density);e.beginPath(),e.moveTo((b.x*.512+w.x*.384+E.x*.096+M.x*.008)*l,(b.y*.512+w.y*.384+E.y*.096+M.y*.008)*p),e.bezierCurveTo((w.x*.64+E.x*.32+M.x*.04)*l,(w.y*.64+E.y*.32+M.y*.04)*p,(E.x*.8+M.x*.2)*l,(E.y*.8+M.y*.2)*p,M.x*l,M.y*p),e.lineWidth=A,e.strokeStyle=u,e.globalAlpha=V(I*n.silk*.43*x[g+15]),e.stroke(),e.strokeStyle=d,e.beginPath(),e.moveTo((.44*E.x+.56*M.x)*l,(.44*E.y+.56*M.y)*p),e.lineTo(M.x*l,M.y*p),e.lineWidth=A*1.35,e.globalAlpha=V(I*F*n.glint*.39),e.stroke();for(let R=0;R<2;R++)e.globalAlpha=V(I*F*n.glint*(R?.78:.09*n.bloom)),e.fillStyle=R?v:d,e.beginPath(),e.arc(M.x*l,M.y*p,A+(R?.75:6)*a,0,Math.PI*2),e.fill()}e.restore()},dispose(){}}}var er={x:[-8,8],y:[-8,8],at:[0,Number.MAX_SAFE_INTEGER],radius:[.04,4],height:[0,3],roughness:[0,2],spin:[-12,12],teeth:[8,144],rate:[.125,8],skew:[-.3,.3]},pt=class{constructor(r=[],t){this.cues=Object.freeze([]);if(t!==void 0&&(!Number.isFinite(t)||t<=0))throw new RangeError("Use a positive period in seconds");this.period=t;for(let i of r)this.add(i)}get events(){return this.cues}check(r){let t={};for(let i of Object.keys(er)){let o=r[i];if(o===void 0)continue;let[n,c]=er[i];if(!Number.isFinite(o)||o<n||o>c||i==="teeth"&&!Number.isInteger(o))throw new RangeError("Ripple "+i+" must be between "+n+" and "+c);t[i]=o}if(this.period!==void 0){if(this.period*(t.rate??1)<1.81)throw new RangeError("A ripple needs 1.81 pattern seconds at rate 1 to clear before repeating");t.at=(t.at??0)%this.period}return Object.freeze(t)}add(r){if(this.cues.length>=32)throw new RangeError("Use up to 32 ripple cues");let t=this.check(r);return this.cues=Object.freeze([...this.cues,t]),t}tap(r,t,i,o={}){if(![t,i].every(Number.isFinite))throw new TypeError("Expected finite tap coordinates");let{canvas:n,material:c,time:s}=r,l=n.width/Math.max(1,n.height),p=_e(c,l,qe(c.pattern,s,this)),a=Ne(p,V(t),V(i),0),u=this.check({...o,x:V(a.x*c.scale,-8,8),y:V(a.y*c.scale,-8,8),at:s});return this.cues=Object.freeze([...this.cues.slice(-31),u]),u}remove(r){if(!Number.isInteger(r)||r<0||r>=this.cues.length)throw new RangeError("No ripple at this index");this.cues=Object.freeze(this.cues.filter((t,i)=>i!==r))}clear(){this.cues=Object.freeze([])}};function qe(e,r,t){return e==="rain"&&t?.period?ze("undertow",r%t.period*12/t.period):r}var dt=1/120,Le=class{constructor(r=1,t=42){this.accumulator=0;this.moving=!1;if(!Number.isFinite(r)||!Number.isFinite(t))throw new TypeError("Expected finite density and seed");let i=this.spacing=.115/V(r,.4,2),o=this.width=2*Math.ceil(3.35/i)+1,n=this.height=2*Math.ceil(3.5/(i*Math.sqrt(.75)))+1,c=this.count=o*n;this.x=new Float32Array(c),this.y=new Float32Array(c),this.displacement=new Float32Array(c),this.velocity=new Float32Array(c),this.random=new Float32Array(c),this.absorption=new Float32Array(c);let s=Dt(t),l=[],p=[];for(let a=0;a<n;a++)for(let u=0;u<o;u++){let d=a*o+u,v=i*(u-(o-1)/2+(a&1?.25:-.25)),m=i*(a-(n-1)/2)*Math.sqrt(.75);this.x[d]=v+.026*Math.sin(3.9*m+v)+.14*i*(s()-.5),this.y[d]=m+.022*Math.sin(5.1*v-m)+.14*i*(s()-.5),this.random[d]=s();let x=Math.min(u,a,o-u-1,n-a-1);if(this.absorption[d]=16*h(6,0,x),u+1<o&&l.push(d,d+1),a+1===n)continue;let f=d+o;l.push(d,f),u+1!==o&&(a&1?(l.push(d,f+1),p.push(d,d+1,f+1,d,f+1,f)):(l.push(d+1,f),p.push(d,d+1,f,d+1,f+1,f)))}this.edges=new Uint32Array(l),this.faces=new Uint32Array(p)}get active(){return this.moving}disturb(r,t,i=1,o=.17){if(![r,t,i,o].every(Number.isFinite)||o<=0)throw new RangeError("Expected finite coordinates and a positive radius");let n=Math.max(this.spacing*.55,o),c=V(i,-4,4)*8;for(let s=0;s<this.count;s++){let l=this.x[s]-r,p=this.y[s]-t,a=(l*l+p*p)/(n*n);a<6&&(this.velocity[s]=V(this.velocity[s]+c*Math.exp(-a),-24,24))}this.moving=!0}reset(){this.velocity.fill(0),this.displacement.fill(0),this.accumulator=0,this.moving=!1}advance(r,t=3,i=1.7){if(!Number.isFinite(r)||r<0||r>60||!Number.isFinite(t)||!Number.isFinite(i))throw new RangeError("Use finite parameters and advance 0 to 60 seconds at a time");if(!this.moving)return;let o=2/3*(V(i,.05,4)/this.spacing)**2,n=V(t,.1,16),c=this.displacement,s=this.velocity,l=this.width,p=this.height;for(this.accumulator+=r;this.accumulator+1e-10>=dt;){this.accumulator-=dt;for(let u=1;u<p-1;u++){let d=(u+1)*l-1,v=u&1?1:-1;for(let m=u*l+1;m<d;m++){let x=c[m-1]+c[m+1]+c[m-l]+c[m+l]+c[m-l+v]+c[m+l+v]-6*c[m];s[m]+=dt*(o*x-46*c[m]-(n+this.absorption[m])*s[m])}}let a=0;for(let u=l+1;u<this.count-l-1;u++)u%l===0||u%l===l-1||(c[u]=V(c[u]+dt*s[u],-1.8,1.8),a=Math.max(a,Math.abs(c[u])+.05*Math.abs(s[u])));if(a<1e-4){this.reset();break}}}};function mt(e,r,t){let i=xe(e),o=xe(r);return"#"+i.map((n,c)=>Math.round(J(n,o[c],t)*255).toString(16).padStart(2,"0")).join("")}function tr(e,r,t){let i={...r},o=Object.keys(r);for(let s of o)s==="pattern"||s==="palette"||s==="background"||s==="density"||s==="seed"||(i[s]=J(e[s],r[s],t));let n=Re(e.palette),c=Re(r.palette);return i.palette=[mt(n[0],c[0],t),mt(n[1],c[1],t),mt(n[2],c[2],t)],e.background&&r.background&&(i.background=mt(e.background,r.background,t)),i}function rr(e,r,t,i,o){if(o<0||o>=r)return-1;let n=c=>e.pattern==="swell"?(c*.77+.585)/1.17:e.pattern==="burst"?(c+.1)/1.12:0;return(o+Math.floor(n(i))-Math.floor(n(t)))%r}function jr(e,r,t,i,o){let n=r.source,c=r.target,s=Math.max(n.paths,c.paths);e.allocate(s,c.samples);for(let l=0;l<s;l++){let p=rr(r.from,n.paths,r.start,i,l-Math.floor((s-n.paths)/2)),a=rr(t,c.paths,r.start,i,l-Math.floor((s-c.paths)/2));for(let u=0;u<=e.samples;u++){let d=(l*(e.samples+1)+u)*Te,v=(p*(n.samples+1)+u)*Te,m=(a*(c.samples+1)+u)*Te,x=p<0?0:n.data[v+3]*(1-o),f=a<0?0:c.data[m+3]*o,y=f/Math.max(1e-6,x+f);for(let g=0;g<Te;g++)e.data[d+g]=p<0?c.data[m+g]:a<0?n.data[v+g]:J(n.data[v+g],c.data[m+g],y);e.data[d+3]=x+f}}}var ft=class{constructor(r={}){this.traces=new Ce;this.time=0;let{field:t,trace:i,paths:o=1,ripples:n}=r;if(!Number.isInteger(o)||o<1||o>32)throw new RangeError("Use 1 to 32 paths");this.geometry={field:t,trace:i,paths:o,ripples:n},this.goal=this.material=je(n&&!r.preset&&!r.pattern?{...r,preset:"rain",speed:r.speed??1}:r),this.mesh=new Le(this.material.density,this.material.seed),this.data=et(this.mesh)}set(r,t=0){if(!Number.isFinite(t)||t<0)throw new RangeError("Use a non-negative duration in seconds");let i=this.material,o=this.goal=je(r,i);(o.density!==i.density||o.seed!==i.seed)&&(this.mesh=new Le(o.density,o.seed),this.data=et(this.mesh)),t>0?(this.tween={from:i,duration:t,age:0,start:this.time,source:new Ce,target:new Ce,field:et(this.mesh)},this.material=tr(i,o,0)):(this.tween=void 0,this.material=o)}get transitioning(){return!!this.tween}seek(r){if(!Number.isFinite(r)||r<0)throw new RangeError("Use a non-negative time in seconds");this.mesh.reset(),this.tween=void 0,this.material=this.goal,this.time=r}advance(r){this.mesh.advance(r,this.material.damping,this.material.propagation);let t=this.tween;if(t){let i=l=>l*l*l*(1-.5*l),o=Math.min(r,t.duration-t.age),n=t.age/t.duration,c=(t.age+o)/t.duration,s=t.duration*(i(c)-i(n));this.time+=t.from.speed*(o-s)+this.goal.speed*(r-o+s),t.age+=r,t.age>=t.duration-1e-9?(this.material=this.goal,this.tween=void 0):this.material=tr(t.from,this.goal,h(0,t.duration,t.age))}else this.time+=r*this.material.speed}disturb(r,t,i,o,n){let c=_e(this.material,r,qe(this.material.pattern,this.time,this.geometry.ripples)),s=Ne(c,V(t),V(i),this.material.target);this.mesh.disturb(V(s.x,-3,3),V(s.y,-3,3),o,n)}draw(r,t,i){let o=this.material,n=this.tween,{trace:c,paths:s,field:l,ripples:p}=this.geometry,a=qe(o.pattern,this.time,p),u=ze(o.pattern,a),d=!!n&&n.from.pattern!==o.pattern&&!c,v=Mt(o,this.time,d,p);if(xt(this.mesh,this.data,o,this.time,u,v,l),n&&n.from.pattern!==o.pattern){let m={...o,pattern:n.from.pattern},x=h(0,n.duration,n.age),f=Mt(m,this.time,d,p),y=ze(m.pattern,qe(m.pattern,this.time,p));xt(this.mesh,n.field,m,this.time,y,f,l);for(let g=0;g<this.data.length;g++)this.data[g]=J(n.field[g],this.data[g],x);c||(n.source.update(m,this.mesh,this.time,f),n.target.update(o,this.mesh,this.time,v),jr(this.traces,n,o,this.time,x))}d||this.traces.update(o,this.mesh,this.time,v,c,s),r.draw(this.mesh,this.data,this.traces,_e(o,t,a),o,u,i)}};function Wr(e){let r;if(typeof e=="string"){if(typeof document>"u")throw new Error("SVG sampling needs a DOM. Pass an array of points in Node.");r=document.createElementNS("http://www.w3.org/2000/svg","path"),r.setAttribute("d",e)}else r=e;let t=r.getTotalLength();if(!(t>0))throw new RangeError("Expected a path with nonzero length");return Array.from({length:1025},(i,o)=>{let n=r.getPointAtLength(t*o/1024);return[n.x,n.y]})}function nr(e,r={}){let{size:t=1.32,width:i=.13,curl:o=.18,progress:n=!1,flutter:c=.62,closed:s=!1}=r;if(![t,i,o,c].every(Number.isFinite)||t<=0||i<0)throw new RangeError("Use a positive size, non-negative width and finite outline parameters");let l=Array.isArray(e)?e.slice():Wr(e);if(l.length<2)throw new RangeError("An outline needs two or more distinct points");s&&l.push(l[0]);let p=1/0,a=1/0,u=-1/0,d=-1/0,v=0,m=new Float64Array(l.length);for(let b=0;b<l.length;b++){let[w,E]=l[b];if(!Number.isFinite(w)||!Number.isFinite(E))throw new TypeError("Expected finite outline coordinates");p=Math.min(p,w),a=Math.min(a,E),u=Math.max(u,w),d=Math.max(d,E),b&&(v+=Math.hypot(w-l[b-1][0],E-l[b-1][1])),m[b]=v}if(!Number.isFinite(v)||v===0)throw new RangeError("Expected a path with nonzero length");let x=t/Math.max(u-p,d-a),f=1024,y=new Float32Array(f+1),g=new Float32Array(f+1);for(let b=0,w=1;b<=f;b++){let E=b/f*v;for(;w<l.length-1&&m[w]<E;)w++;let M=(E-m[w-1])/(m[w]-m[w-1]||1);y[b]=x*(J(l[w-1][0],l[w][0],M)-(p+u)*.5),g[b]=x*((a+d)*.5-J(l[w-1][1],l[w][1],M))}let k=s||Math.hypot(y[f]-y[0],g[f]-g[0])<t*1e-4;return(b,w,E,M)=>{let F=k&&w===1?0:f*w,z=Math.min(f-1,Math.floor(F)),A=J(y[z],y[z+1],F-z),I=J(g[z],g[z+1],F-z),R=k?(z+f-3)%f:Math.max(0,z-3),N=k?(z+4)%f:Math.min(f,z+4),P=y[N]-y[R],Q=g[N]-g[R],q=Math.hypot(P,Q)||1;P/=q,Q/=q;let D=te*w,G=Math.sin(5*D-3*E)+.46*Math.cos(11*D+1.7*E),ee=i*(.86+c*.32*G),X=o*(1+c*.46*Math.sin(3*D+E*2)),Z=(.5+.5*Math.cos(D-2.9*E))**4,T=-Q*ee,U=P*ee;Y(b.root,A-P*X-T,I-Q*X-U,.032),Y(b.knee,A-P*X*.82-T*.6,I-Q*X*.82-U*.6,.12),Y(b.neck,A-P*X*.34+T*.88,I-Q*X*.34+U*.88,.22),Y(b.tip,A+T*.1*c*G,I+U*.1*c*G,.19+.045*c*G);let B=n?Math.exp(-((M-w)**2)*1200):Z;b.intensity=.42+1.35*B,b.opacity=n?V(M*120)*h(M+.005,M-.008,w):.64+.36*Z,b.spread=.36+c*.29}}var or=["root","knee","neck","tip"];function ir(e,r,t=(i,o,n)=>n){if(typeof e!="function"||typeof r!="function")throw new TypeError("Expected two traces");if(typeof t!="function"&&!Number.isFinite(t))throw new TypeError("Expected a finite morph amount or function");let i={root:[0,0,0],knee:[0,0,0],neck:[0,0,0],tip:[0,0,0],intensity:1,opacity:1,spread:1};return(o,n,c,s,l)=>{let p=V(typeof t=="number"?t:t(n,c,s,l));if(p<=0)return e(o,n,c,s,l);if(p>=1)return r(o,n,c,s,l);e(o,n,c,s,l);for(let a of or)i[a].fill(0);i.intensity=i.opacity=i.spread=i.shaft=1,r(i,n,c,s,l);for(let a of or)for(let u=0;u<3;u++)o[a][u]=J(o[a][u],i[a][u],p);o.intensity=J(o.intensity,i.intensity,p),o.opacity=J(o.opacity,i.opacity,p),o.spread=J(o.spread,i.spread,p),o.shaft=J(o.shaft??1,i.shaft??1,p)}}function ht(e,r){if(!Number.isFinite(e)||e<=0)throw new RangeError("Expected a positive "+r);return e}function Lt(e,r={}){if(!e||typeof e.getContext!="function")throw new TypeError("Pass an HTML canvas");let t=e.ownerDocument,i=t.defaultView;if(!i)throw new Error("A browser window is required");let o=i,n=new ft(r);n.seek(r.time??0);let c=r.renderer??"auto",s=r.quality??"auto";if(!["webgl2","canvas2d","auto"].includes(c))throw new TypeError("Unknown renderer");if(!["auto","draft","balanced","high","ultra"].includes(s))throw new TypeError("Unknown quality");r.pixelRatio!==void 0&&ht(r.pixelRatio,"pixelRatio");let l=ht(r.maxPixels??28e5,"maxPixels"),p=c==="canvas2d"?null:e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1,powerPreference:"default"});if(c==="webgl2"&&!p)throw new Error("WebGL 2 is unavailable on this canvas");let a=p?null:e.getContext("2d");if(!a&&!p)throw new Error("This canvas has no compatible rendering context");let u=p?_t(p):$t(a),d=p?"webgl2":"canvas2d",v=o.matchMedia("(prefers-reduced-motion: reduce)"),m=r.reducedMotion!=="ignore",x=r.interactive===!0?e:r.interactive||null,f=r.resize!==!1,y=m&&v.matches,g=!1,k=r.autoplay!==!1,b=!0,w=!1,E=!1,M,F,z=s==="auto"?p?"balanced":"draft":s,A=0,I=0;function R(){return k&&(!y||g)&&!E}function N(){return R()&&!w&&b&&!t.hidden}function P(){if(E)throw new Error("Fibril has been destroyed")}function Q(){return e.width/Math.max(1,e.height)}function q(){!w&&!E&&e.width&&e.height&&n.draw(u,Q(),z)}function D(S,K){if(P(),S===void 0&&K===void 0){let se=e.clientWidth,re=e.clientHeight;if(!se||!re)return;let pe=Math.min(r.pixelRatio??Math.min(1.75,o.devicePixelRatio||1),Math.sqrt(l/(se*re)));S=Math.max(1,Math.round(se*pe)),K=Math.max(1,Math.round(re*pe)),(S!==e.width||K!==e.height)&&(e.width=S,e.height=K,!e.style.width&&e.clientWidth===S&&se!==S&&(e.style.width=se+"px"),!e.style.height&&e.clientHeight===K&&re!==K&&(e.style.height=re+"px"))}else{let se=Math.max(1,Math.round(ht(S,"width"))),re=Math.max(1,Math.round(ht(K,"height")));e.width!==se&&(e.width=se),e.height!==re&&(e.height=re)}q()}function G(){M===void 0&&N()&&(M=o.requestAnimationFrame(Z))}function ee(){M!==void 0&&o.cancelAnimationFrame(M),M=F=void 0}function X(){N()?G():ee()}function Z(S){if(M=void 0,!N())return;let K=F===void 0?0:Math.max(0,(S-F)/1e3);F=S,s==="auto"&&p&&K>0&&(A=K>.027?A+1:Math.max(0,A-1),I=K<.02?I+1:Math.max(0,I-4),A>12&&(z="draft",A=I=0),I>150&&z==="draft"&&(z="balanced",A=I=0)),n.advance(Math.min(.065,K)),q(),n.material.speed||n.mesh.active||n.transitioning?G():F=void 0}function T(){y=m&&v.matches,g=!1,X()}function U(S){S.preventDefault(),w=!0,ee()}function B(){p&&w&&!E&&(u=_t(p),w=!1,q(),G())}let C=0,H=0,$=-1/0;function O(S){if(!R()||!x||!S.isPrimary)return;let K=S.type==="pointerdown",se=S.timeStamp-$;if(!K&&se<16)return;let re=x.getBoundingClientRect();if(!re.width||!re.height)return;let pe=(S.clientX-re.left)/re.width,Ae=(S.clientY-re.top)/re.height,Oe=Math.hypot(pe-C,Ae-H);if(!K&&Oe<.003)return;$=S.timeStamp,C=pe,H=Ae;let Qe=K?1.15:Math.min(.23,Oe*4)*(S.buttons?1.45:.75);n.disturb(Q(),pe,Ae,Qe,K?.22:.155),G()}let ve="IntersectionObserver"in o?new IntersectionObserver(S=>{b=S[S.length-1].isIntersecting,X()}):void 0,he=()=>{E||D()},le=f&&"ResizeObserver"in o?new ResizeObserver(he):void 0;f?D():q(),t.addEventListener("visibilitychange",X),m&&v.addEventListener("change",T),f&&o.addEventListener("resize",he),e.addEventListener("webglcontextlost",U),e.addEventListener("webglcontextrestored",B),x?.addEventListener("pointerdown",O,{passive:!0}),x?.addEventListener("pointermove",O,{passive:!0}),le?.observe(e),ve?.observe(e),G();function Ke(S,K){P(),n.set(S,y&&!g?0:K),N()||q(),G()}return{canvas:e,renderer:d,get material(){let S=n.material;return{...S,palette:typeof S.palette=="string"?S.palette:[...S.palette]}},get time(){return n.time},get playing(){return R()},get reducedMotion(){return y},get transitioning(){return n.transitioning},get quality(){return z},set(S){Ke(S,0)},transition(S,K=.65){Ke(S,K)},disturb(S=.5,K=.5,se=1,re=.19){P(),n.disturb(Q(),S,K,se,re),G()},play(){P(),g=!0,k=!0,G()},pause(){k=!1,ee()},seek(S){P(),n.seek(S),q()},advance(S){P(),n.advance(S),q()},render(){P(),q()},resize:D,snapshot(S="image/png",K=.95){return new Promise((se,re)=>{if(P(),w||!e.width||!e.height)throw new Error("No frame available");q(),e.toBlob(pe=>pe?se(pe):re(new Error("Image encoding failed")),S,K)})},destroy(){E||(E=!0,ee(),le?.disconnect(),ve?.disconnect(),t.removeEventListener("visibilitychange",X),v.removeEventListener("change",T),o.removeEventListener("resize",he),e.removeEventListener("webglcontextlost",U),e.removeEventListener("webglcontextrestored",B),x?.removeEventListener("pointerdown",O),x?.removeEventListener("pointermove",O),w||u.dispose())}}}var He=(...e)=>Uint8Array.from(e),Ee=e=>He(e>>8,e),ae=(...e)=>He(...e.flatMap(r=>[r>>>24,r>>>16,r>>>8,r])),Ue=e=>He(...Array.from(e,r=>r.charCodeAt(0)));function qr(...e){let r=new Uint8Array(e.reduce((i,o)=>i+o.length,0)),t=0;for(let i of e)r.set(i,t),t+=i.length;return r}function fe(e,...r){return qr(ae(8+r.reduce((t,i)=>t+i.length,0)),Ue(e),...r)}var we=(e,...r)=>fe(e,ae(0),...r);function ar(e,r,t,i,o){let n=o.length,c=t*1e3,s=n*1e3,l=fe("ftyp",Ue("isom"),ae(512),Ue("isomiso2avc1mp41")),p=ae(65536,0,0,0,65536,0,0,0,1073741824),a=we("mvhd",ae(0,0,c,s,65536),Ee(256),new Uint8Array(10),p,new Uint8Array(24),ae(2)),u=fe("tkhd",ae(7,0,0,1,0,s),new Uint8Array(16),p,ae(e*65536,r*65536)),d=we("mdhd",ae(0,0,c,s),Ee(21956),Ee(0)),v=we("hdlr",ae(0),Ue("vide"),new Uint8Array(12),Ue("Fibril"),He(0)),m=fe("vmhd",ae(1,0,0)),x=fe("dinf",we("dref",ae(1),fe("url ",ae(1)))),f=fe("avc1",new Uint8Array(6),Ee(1),new Uint8Array(16),Ee(e),Ee(r),ae(72*65536,72*65536,0),Ee(1),He(6),Ue("Fibril"),new Uint8Array(25),Ee(24),Ee(65535),fe("avcC",i)),y=we("stsd",ae(1),f),g=we("stts",ae(1,n,1e3)),k=we("stsc",ae(1,1,n,1)),b=new Uint8Array(n*4),w=new DataView(b.buffer),E=[],M=0;if(o.forEach((R,N)=>{if(Math.abs(R.time-Math.round(N*1e6/t))>1)throw new Error("This encoder does not return frames in presentation order");R.key&&E.push(N+1),w.setUint32(N*4,R.bytes.length),M+=R.bytes.length}),!M||E[0]!==1||M>4294967287)throw new Error("Invalid or oversized video track");let F=we("stsz",ae(0,n),b),z=we("stss",ae(E.length,...E));function A(R){let N=we("stco",ae(1,R)),P=fe("stbl",y,g,z,k,F,N),Q=fe("minf",m,x,P),q=fe("mdia",d,v,Q);return fe("moov",a,fe("trak",u,q))}let I=A(l.length+A(0).length+8);return new Blob([l,I,ae(8+M),Ue("mdat"),...o.map(R=>R.bytes)],{type:"video/mp4"})}function Hr(e){let r=ArrayBuffer.isView(e)?new Uint8Array(e.buffer,e.byteOffset,e.byteLength):new Uint8Array(e);return new Uint8Array(r)}async function sr(e={},r={}){let{width:t=1920,height:i=1080,seconds:o=4,fps:n=60,onProgress:c,update:s,signal:l}=r;if(![t,i].every(g=>Number.isInteger(g)&&g>0&&g<=8192&&g%2===0))throw new RangeError("Use even dimensions from 2 to 8192 pixels");let p=Math.round(o*n);if(!Number.isInteger(n)||n<1||n>120||!Number.isFinite(p)||p<1||p>36e3)throw new RangeError("Use an integer frame rate from 1 to 120 and 1 to 36000 frames");let a=r.bitrate??Math.round(Math.max(2e6,Math.min(16e7,t*i*n*.27)));if(!Number.isFinite(a)||a<1)throw new RangeError("Use a positive bitrate");if(l?.throwIfAborted(),typeof document>"u"||typeof VideoEncoder>"u"||typeof VideoFrame>"u")throw new Error("MP4 export needs WebCodecs in a secure browser context");let u={codec:t*i>21e5||n>60||Math.max(t,i)>2048?"avc1.640034":"avc1.64002A",width:t,height:i,bitrate:a,framerate:n,latencyMode:"realtime",hardwareAcceleration:"prefer-software",avc:{format:"avc"}};if(!(await VideoEncoder.isConfigSupported(u)).supported&&(u.hardwareAcceleration="no-preference",!(await VideoEncoder.isConfigSupported(u)).supported))throw new Error("This browser cannot encode the chosen H.264 size and frame rate");let d=document.createElement("canvas");d.width=t,d.height=i;let v=Lt(d,{...e,quality:e.quality??"high",autoplay:!1,resize:!1,interactive:!1,reducedMotion:"ignore"}),m=[],x,f,y;try{y=new VideoEncoder({output(b,w){let E=w?.decoderConfig?.description;E&&(x=Hr(E));let M=new Uint8Array(b.byteLength);b.copyTo(M),m.push({time:b.timestamp,key:b.type==="key",bytes:M})},error(b){f=b}}),y.configure(u);let g=b=>Math.round(b*1e6/n);for(let b=0;b<p;b++){if(l?.throwIfAborted(),f)throw f;b&&v.advance(1/n),s&&(s(v,b/n,b),v.render());let w=new VideoFrame(d,{timestamp:g(b),duration:g(b+1)-g(b),alpha:"discard"});try{y.encode(w,{keyFrame:b%(n*2)===0})}finally{w.close()}y.encodeQueueSize>=6&&await y.flush(),b%8===7&&(c?.((b+1)/(p+1)),await new Promise(E=>setTimeout(E,0)))}if(await y.flush(),l?.throwIfAborted(),f)throw f;if(m.length!==p||!x)throw new Error("Incomplete H.264 stream");let k=ar(t,i,n,x,m);return c?.(1),k}finally{y&&y.state!=="closed"&&y.close(),v.destroy(),v.renderer==="webgl2"&&d.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext(),d.width=d.height=1}}return hr(Kr);})();
