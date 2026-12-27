// The windshield: one winter street seen through ice, water and breath. Everything on the glass comes from a few numbers.
const Scene=(()=>{
const FS=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D img;uniform vec2 res;uniform float t,melt,grow,warm,lamp,wet,shake,push,speed;uniform vec4 wipe;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.3;a*=.5;}return s;}
// frost: long feathers that branch, grown along a warped field, plus grain; no two places repeat
float feather(vec2 p,float k,float sd){p*=k;vec2 w=vec2(fbm(p*.45+sd),fbm(p*.45+sd+7.));p+=1.6*(w-.5);vec2 g=floor(p);float v=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=g+vec2(x,y),r=h2(c+sd);float th=(fbm(c*.31+sd)*2.2+r.x*.9)*3.1416;vec2 d=p-c-r,ax=vec2(cos(th),sin(th));float u=dot(d,ax),n=dot(d,vec2(-ax.y,ax.x));n+=.10*sin(u*3.+r.y*6.);
  float len=.55+.8*r.y,body=smoothstep(len,.0,abs(u))*smoothstep(-len,-len*.4,u),q=abs(n),rib=abs(fract((u-q*1.15)*13.+r.x*7.)-.5);
  float sp=smoothstep(.030,.0,q),br=smoothstep(.30,.02,rib)*smoothstep(.34*(1.-abs(u)/len*.6),.0,q);v=max(v,(sp*.9+br*.62)*body);}
 return v;}
vec3 pic(vec2 p,float b){return textureLod(img,clamp(p,.002,.998),b).rgb;}
vec3 drops(vec2 u,float am){vec3 r=vec3(0);
 for(int L=0;L<2;L++){float k=L==0?9.:14.;vec2 a=vec2(k,k*.4),p=u*a+float(L)*5.3;float col=floor(p.x);p.y-=t*(.14+.16*h1(vec2(col,3.)))+h1(vec2(col,9.))*7.;vec2 id=floor(p),f=fract(p)-.5;float n=h1(id+col*.17);if(n>am*.6)continue;
  float y=.32*sin(t*1.1+n*40.+.5*sin(t+n*9.));vec2 c=vec2((n-.31)*.9+.05*sin(p.y*9.),y),d=(f-c)/a*k;float R=.11+.08*fract(n*17.),m=smoothstep(R,R*.7,length(d*vec2(1.,.86)));r.xy+=d*m;r.z=max(r.z,m);
  float tr=smoothstep(.055,.02,abs(f.x-c.x))*step(f.y,c.y)*smoothstep(-.5,.0,f.y);r.z=max(r.z,tr*.5);r.x+=(f.x-c.x)*tr*1.6;}
 for(int L=0;L<2;L++){vec2 p=u*(L==0?26.:44.)+float(L)*3.7,id=floor(p),e=h2(id);vec2 d=fract(p)-.2-.6*e;float R=.10+.16*e.x,m=smoothstep(R,R*.55,length(d))*step(e.y,am*.75);r.xy+=d*m*.7;r.z=max(r.z,m);}
 return r;}
float ang(vec2 p,vec2 c){return atan(c.y-p.y,p.x-c.x);}
void main(){vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),uv=fc/res.x,px=fc/res.x*1440.;
 // ---- where the ice still is: under the heat line it melts, on the next night it grows back from the edges
 float n1=fbm(uv*5.),n2=fbm(uv*17.+4.),line=.70-melt*.90+((n1-.47)*.20+(n2-.47)*.07)*smoothstep(0.,.10,melt),ic=1.-smoothstep(-.012,.035,uv.y-line);
 if(melt<.002)ic=1.;
 float edge=min(min(uv.x,1.-uv.x),min(uv.y*.9,.74-uv.y))*2.4,g=grow*1.75-edge-(n1-.5)*.55-(n2-.5)*.25;ic=max(ic,smoothstep(.0,.12,g)*step(.001,grow));
 float rim=ic*(1.-ic)*4.;
 // ---- water: everywhere the ice was, until the blades take it away
 vec2 P1=vec2(300,1010),P2=vec2(860,1010);float a1=ang(px,P1),a2=ang(px,P2),r1=length(px-P1),r2=length(px-P2);
 float s1=smoothstep(wipe.y+.004,wipe.y-.012,a1)*step(.02,a1)*smoothstep(806.,796.,r1)*step(150.,r1),s2=smoothstep(wipe.y+.004,wipe.y-.012,a2)*step(.02,a2)*smoothstep(806.,796.,r2)*step(150.,r2),clean=max(s1,s2);
 float b1=smoothstep(.10,.0,a1-wipe.x)*step(0.,a1-wipe.x)*smoothstep(800.,770.,r1)*smoothstep(150.,300.,r1),b2=smoothstep(.10,.0,a2-wipe.x)*step(0.,a2-wipe.x)*smoothstep(800.,770.,r2)*smoothstep(150.,300.,r2),bow=max(b1,b2)*wipe.z;
 float w=wet*(1.-ic)*(1.-clean);
 vec3 dr=w>.01?drops(uv,w):vec3(0);dr*=1.-clean;
 float film=w*(.55+.6*fbm(uv*vec2(9.,3.)-vec2(0,t*.05)));
 // ---- the street
 // the view turns on the far end of the street: driving means everything flies out of that point
 vec2 vp=mix(vec2(.699,.526),vec2(.575,.500),push),p=vec2(.734,.588)+vec2(shake*.0016*sin(t*61.),shake*.0022*sin(t*47.)+speed*.0016*sin(t*17.))+(uv-vp)*.80*pow(.44,push);
 float cr=ic>.004?.85*feather(uv,4.2,3.)+.70*feather(uv,7.4,11.)+.50*feather(uv,11.,41.)+.42*feather(uv,19.,23.):0.,th=ic*(.62+.38*fbm(uv*7.+2.));
 vec2 rf=-dr.xy*.15+vec2(fbm(uv*30.)-.5,fbm(uv*30.+5.)-.5)*.018*film+vec2(cr-.3)*.012*ic+bow*vec2(.012,.0);
 float fogE=(1.-warm)*smoothstep(.40,.02,min(min(uv.x,1.-uv.x)*1.1,min(uv.y+.05,.80-uv.y)));fogE*=.75+.4*n1;
 float b=max(film*3.7*(1.-dr.z),fogE*3.2*(1.-.75*clean));b=mix(b,4.6,smoothstep(.1,.9,ic));
 vec3 c=pic(p+rf,b);if(speed>.01){vec2 rd=(p-vec2(.734,.588))*speed*.055;float j=h1(fc+fract(t)*17.);c=vec3(0);for(int i=0;i<10;i++)c+=pic(p-rd*(float(i)+j)/10.,b);c/=10.;}float l=dot(c,vec3(.3,.59,.11));
 // cold and warm
 vec3 cold=mix(vec3(l),c,.34)*vec3(.70,.90,1.22)*.92,hot=mix(vec3(l),c,1.14)*vec3(1.14,1.02,.93)*1.08;c=mix(cold,hot,warm);
 // falling snow, brighter in the beams
 vec2 q=(p-vec2(.62,.62));float beam=lamp*(smoothstep(.52,.0,length((p-vec2(.40,.86))*vec2(.85,1.45)))+smoothstep(.50,.0,length((p-vec2(.72,.86))*vec2(.85,1.45))));beam*=smoothstep(.36,.66,p.y);
 c+=c*beam*.95*vec3(1.05,1.02,.95)+beam*vec3(.05,.05,.055);
 c*=1.-.16*lamp*(1.-beam);float hz=lamp*exp(-abs(p.y-.62)*7.)*.12;c+=hz*vec3(1.,.96,.86);
 float sn=0.;for(int i=0;i<4;i++){float k=5.+float(i)*5.5;vec2 s=uv*k+vec2(sin(t*.5+float(i))*.35+t*(.10+.05*float(i)),-t*(1.5-.18*float(i))),id=floor(s),e=h2(id+float(i)*31.);vec2 d=fract(s)-.15-.7*e;float R=.055+.05*e.x;sn+=smoothstep(R,R*.15,length(d))*step(e.y,.62)*(.85-.15*float(i));}
 if(speed>.01){float st=0.;vec2 q2=(uv-vp)*vec2(1.,1.25);float R=length(q2)+1e-4,an=atan(q2.y,q2.x);for(int i=0;i<3;i++){float N=70.+float(i)*46.,ca=floor(an/6.2832*N+float(i)*.37),e=h1(vec2(ca,float(i)+3.)),fa=fract(an/6.2832*N+float(i)*.37)-.5,u=fract(log(R)*(.55+.25*e)-t*(1.05+.6*e)+e*9.);
  st+=smoothstep(.30,.0,abs(fa+.35*(e-.5)))*smoothstep(.80,.96,u)*smoothstep(1.,.97,u)*smoothstep(.05,.42,R)*step(e,.42)*(.9-.2*float(i));}
  sn=mix(sn,st*1.05,speed);}
 c+=sn*(1.-smoothstep(.0,.5,ic))*(1.-film*.6)*mix(vec3(.42,.50,.62),vec3(.95,.92,.84),min(1.,beam+.25*lamp+.15*warm));
 // breath on the glass
 c=mix(c,mix(vec3(.34,.43,.55),c,.35)+.05,clamp(fogE*.95*(1.-.7*clean),0.,.9)*(1.-ic));
 // water
 c+=dr.z*(.05+.16*smoothstep(.0,-.35,dr.y*5.))*vec3(.8,.9,1.)*mix(1.,1.2,warm);c=mix(c,c*.78+vec3(.075,.095,.125),clamp(film*.95,0.,.9)*(1.-dr.z*.8));
 c+=bow*vec3(.42,.47,.55)*(.55+.6*n2);
 // ice
 vec3 glow=pic(p,5.6);float gl=dot(glow,vec3(.3,.59,.11));vec3 ice=mix(vec3(gl),glow,.62)*vec3(.88,.98,1.12)*.88+vec3(.075,.095,.125);float mk=fbm(uv*vec2(6.,5.)+8.),gr=fbm(uv*70.);ice*=.72+.36*mk+.22*gr;ice+=cr*vec3(.30,.35,.41)*(.45+1.0*gl)*(.55+.7*mk);ice+=pow(max(0.,ns(uv*330.)-.72)*3.4,3.)*.32*step(.4,h1(floor(uv*90.)+floor(t*2.)));
 c=mix(c,ice,clamp(th*1.25,0.,.97)*smoothstep(0.,.45,ic));
 c+=rim*vec3(.55,.66,.78)*(.35+.5*n2);
 // the heat line itself
 float hl=exp(-abs(uv.y-line)*46.)*smoothstep(0.,.03,melt)*smoothstep(.98,.85,melt);c+=hl*vec3(1.,.48,.16)*.34;
 vec2 v=fc/res-vec2(.5,.42);c*=1.-dot(v,v)*.62;c*=1.-.42*smoothstep(.62,.0,uv.x)*smoothstep(.42,.0,uv.y);
 c+=(h1(fc+fract(t)*61.)-.5)*.012;o=vec4(clamp(c,0.,1.),1);}`;
let gl,U={},ok=false;
function init(cv){gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl)return Promise.resolve(false);
 const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();
 gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 for(const n of['img','res','t','melt','grow','warm','lamp','wet','shake','push','speed','wipe'])U[n]=gl.getUniformLocation(P,n);
 const photo=location.protocol!='file:'?Promise.resolve('assets/street.jpg'):new Promise((r,j)=>{const s=document.createElement('script');s.src='assets/street.js';s.onload=()=>r(window.STREET);s.onerror=j;document.head.append(s)});
 return photo.then(src=>new Promise((r,j)=>{const m=new Image;m.onerror=j;m.onload=()=>{try{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);ok=true;r(true)}catch(e){j(e)}};m.src=src}))}
function draw(s){if(!ok)return;const c=gl.canvas;gl.viewport(0,0,c.width,c.height);gl.uniform2f(U.res,c.width,c.height);for(const n of['t','melt','grow','warm','lamp','wet','shake','push','speed'])gl.uniform1f(U[n],s[n]);gl.uniform4f(U.wipe,...s.wipe);gl.drawArrays(gl.TRIANGLES,0,3)}
return{init,draw}})();
