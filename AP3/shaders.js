export function createProgram(gl,vs,fs){function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}const p=gl.createProgram(),v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.deleteShader(v);gl.deleteShader(f);return p;}
export const vertexShader=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;layout(location=1) in vec3 aNormal;layout(location=2) in vec2 aUV;
uniform mat4 uModel,uView,uProjection,uLightVP;uniform float uOutline;
out vec3 vPosition,vNormal;out vec2 vUV;out vec4 vLight;
void main(){vec4 p=uModel*vec4(aPosition,1.);vPosition=p.xyz;vNormal=mat3(transpose(inverse(uModel)))*aNormal;vUV=aUV;vLight=uLightVP*p;gl_Position=uProjection*uView*vec4(p.xyz+normalize(vNormal)*uOutline,1.);}`;
export const fragmentShader=`#version 300 es
precision highp float;
in vec3 vPosition,vNormal;in vec2 vUV;in vec4 vLight;out vec4 fragColor;
uniform vec3 uColor,uCamera,uLightDir,uPointPos,uSunColor; uniform float uTime;uniform float uSunPower,uSkyPower,uLampPower,uExposure,uSoftness,uLeaf,uLamp;uniform vec2 uRepeat;
uniform float uAmbient,uDiffuse,uSpecular,uShininess,uReflection,uAlpha,uBias,uOutline;
uniform bool uSelected;uniform bool uAmbientOn,uDiffuseOn,uSpecularOn,uDirectionalOn,uPointOn,uTextureOn,uReflectionOn,uShadowOn,uBlinn;
uniform sampler2D uTexture,uShadow,uMirror;uniform mat4 uMirrorVP;uniform bool uWater,uMirrorPass,uRelief;uniform samplerCube uCube;
float visibility(vec3 N,vec3 L){if(!uShadowOn)return 1.;vec3 q=vLight.xyz/vLight.w*.5+.5;if(any(lessThan(q,vec3(0)))||any(greaterThan(q,vec3(1))))return 1.;float bias=max(uBias*(1.-max(dot(N,L),0.)),uBias*.18);vec2 texel=1./vec2(textureSize(uShadow,0));float lit=0.,weight=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 o=vec2(float(x),float(y));float w=exp(-dot(o,o)*.25);lit+=w*step(q.z-bias,texture(uShadow,q.xy+o*texel*uSoftness).r);weight+=w;}return lit/weight;}
vec3 linearRGB(vec3 c){return pow(max(c,vec3(0)),vec3(2.2));}
vec3 displayRGB(vec3 c){c=max(c*uExposure,vec3(0));return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));}
vec3 light(vec3 N,vec3 L,vec3 V,vec3 C,vec3 base){float d=max(dot(N,L),0.);float s=0.;if(d>0.){vec3 R=reflect(-L,N),H=normalize(L+V);s=uBlinn?pow(max(dot(N,H),0.),uShininess):pow(max(dot(R,V),0.),uShininess);}return C*((uDiffuseOn?uDiffuse*d*base:vec3(0))+(uSpecularOn?vec3(uSpecular*s*(.35+.65*pow(1.-max(dot(N,V),0.),5.))):vec3(0)));}
void main(){if(uMirrorPass && vPosition.y < .216)discard;if(uOutline>0.){fragColor=vec4(1.,.79,.12,1.);return;}vec3 N=normalize(vNormal),V=normalize(uCamera-vPosition);vec3 base=linearRGB(uColor)*(uTextureOn?linearRGB(texture(uTexture,vUV*uRepeat).rgb):vec3(1));if(uTextureOn && uRelief){vec2 uv=vUV*uRepeat;vec2 e=1./vec2(textureSize(uTexture,0));float h=dot(texture(uTexture,uv).rgb,vec3(.299,.587,.114));float hu=dot(texture(uTexture,uv+vec2(e.x,0)).rgb,vec3(.299,.587,.114))-h;float hv=dot(texture(uTexture,uv+vec2(0,e.y)).rgb,vec3(.299,.587,.114))-h;vec3 dp1=dFdx(vPosition),dp2=dFdy(vPosition);vec2 du1=dFdx(uv),du2=dFdy(uv);vec3 T=dp1*du2.y-dp2*du1.y;vec3 B=dp2*du1.x-dp1*du2.x;float det=du1.x*du2.y-du1.y*du2.x;if(abs(det)>1e-9 && length(T)>1e-8 && length(B)>1e-8)N=normalize(N-1.5*sign(det)*(normalize(T)*hu+normalize(B)*hv));}if(uLeaf>.5){float vein=1.-smoothstep(.015,.09,abs(vUV.x-.5));base*=mix(.78,1.16,smoothstep(0.,1.,vUV.y))*(1.+.11*vein);}if(uWater){float x=vPosition.x,z=vPosition.z,t=uTime;float a=x*5.1+z*3.2+t*.65,b=z*8.3-x*2.1-t*.42;N=normalize(N+vec3(.014*cos(a)+.007*sin(b),0.,.012*cos(a)-.011*sin(b)));base=mix(vec3(.024,.115,.105),vec3(.064,.20,.19),.5+.5*sin(x*.65+z*.47));}
vec3 sky=mix(vec3(.27,.23,.17),vec3(.57,.73,1.),smoothstep(-.35,1.,N.y));
float ao=1.-.28*exp(-max(vPosition.y,0.)*4.)*(1.-max(N.y,0.));
vec3 c=uAmbientOn?base*uAmbient*uSkyPower*sky*ao:vec3(0);vec3 L=normalize(uLightDir);if(uDirectionalOn){float vis=visibility(N,L);c+=light(N,L,V,uSunColor*uSunPower,base)*vis;if(uDiffuseOn&&uLeaf>.5)c+=base*uSunColor*uSunPower*.16*max(dot(-N,L),0.)*vis;}
if(uPointOn){vec3 delta=uPointPos-vPosition;float dist=length(delta);c+=light(N,normalize(delta),V,vec3(1.,.65,.34)*uLampPower,base)/(1.+.20*dist+.18*dist*dist);for(int k=0;k<7;k++){vec3 pos=vec3(-5.7+float(k)*1.9,3.50,-4.5);vec3 dl=pos-vPosition;float r=length(dl);float cone=smoothstep(.35,.85,dl.y/max(r,.001));c+=light(N,normalize(dl),V,vec3(1.,.58,.28)*uLampPower*.48,base)*cone/(1.+r*r*1.7);}if(uLamp>.5&&uAmbientOn)c+=vec3(1.,.59,.22)*uLampPower*.55;}
if(uReflectionOn){vec3 env=linearRGB(texture(uCube,reflect(-V,N)).rgb)*(.3+.7*uSkyPower);if(uWater && !uMirrorPass){vec4 rp=uMirrorVP*vec4(vPosition,1.);vec2 uv=rp.xy/rp.w*.5+.5;uv+=vec2(sin(vPosition.z*5.3+vPosition.x*3.7+uTime*.55),cos(vPosition.x*6.1-vPosition.z*3.2-uTime*.42))*.0022;float fres=.02+.78*pow(1.-max(dot(N,V),0.),5.);if(all(greaterThan(uv,vec2(0)))&&all(lessThan(uv,vec2(1))))env=linearRGB(texture(uMirror,uv).rgb)*.65;c=mix(c,env,clamp(uReflection*.55+fres*.75,0.,.68));}else {float fres=pow(1.-max(dot(N,V),0.),5.);c=mix(c,env,clamp(uReflection*(.65+.35*fres),0.,1.));}}if(uSelected)c=mix(c,vec3(1.,.76,.12),.20);fragColor=vec4(displayRGB(c),uAlpha);}`;
export const depthVS=`#version 300 es
layout(location=0) in vec3 aPosition;uniform mat4 uModel,uLightVP;void main(){gl_Position=uLightVP*uModel*vec4(aPosition,1.);}`;
export const depthFS=`#version 300 es
precision highp float;void main(){}`;
export const pickVS=`#version 300 es
layout(location=0) in vec3 aPosition;uniform mat4 uModel,uView,uProjection;void main(){gl_Position=uProjection*uView*uModel*vec4(aPosition,1.);}`;
export const pickFS=`#version 300 es
precision highp float;uniform vec3 uId;out vec4 color;void main(){color=vec4(uId,1.);}`;
