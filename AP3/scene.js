import {modelMatrix} from './math.js';
function cube(){const d=[];const faces=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]],[[0,-1,0],[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]]],[[0,0,1],[[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,1]]],[[0,0,-1],[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]]]];const uv=[[0,0],[0,1],[1,1],[1,0]];for(const [n,v] of faces)for(const i of [0,1,2,0,2,3])d.push(...v[i],...n,...uv[i]);return d;}
function sphere(rows=48,cols=64){const d=[];function v(i,j){const t=Math.PI*i/rows,p=2*Math.PI*j/cols,x=Math.sin(t)*Math.cos(p),y=Math.cos(t),z=Math.sin(t)*Math.sin(p);return [x,y,z,x,y,z,j/cols,1-i/rows];}for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=v(i,j),b=v(i+1,j),c=v(i+1,j+1),e=v(i,j+1);d.push(...a,...c,...b,...a,...e,...c);}return d;}
function cylinder(n=64){const d=[];function v(i,y){const t=i*2*Math.PI/n,x=Math.cos(t),z=Math.sin(t);return [x,y,z,x,0,z,i/n,(y+1)/2];}for(let i=0;i<n;i++){const a=v(i,-1),b=v(i+1,-1),c=v(i+1,1),e=v(i,1);d.push(...a,...c,...b,...a,...e,...c);for(const y of [-1,1]){const q=k=>{const t=k*2*Math.PI/n,x=Math.cos(t),z=Math.sin(t);return [x,y,z,0,y,0,(x+1)/2,(z+1)/2];};d.push(0,y,0,0,y,0,.5,.5,...q(y>0?i+1:i),...q(y>0?i:i+1));}}return d;}
function rounded(){const d=sphere(24,40);for(let i=0;i<d.length;i+=8){for(let j=0;j<3;j++)d[i+j]=Math.sign(d[i+j])*Math.pow(Math.abs(d[i+j]),.28);const n=d.slice(i,i+3).map(q=>Math.sign(q)*Math.pow(Math.abs(q),6.14));const l=Math.hypot(...n)||1;for(let j=0;j<3;j++)d[i+3+j]=n[j]/l;}return d;}
// Curved, pointed leaves with a raised central vein and irregular orientations.
function leaves(seed=1,count=1000){const d=[];const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<count;i++){const t=rnd()*6.283,y=rnd()*2-1,r=Math.sqrt(1-y*y)*Math.pow(rnd(),.32),c=[Math.cos(t)*r,y*.92,Math.sin(t)*r],ang=rnd()*6.283,len=.035+rnd()*.055,w=len*(.32+rnd()*.24),ax=[Math.cos(ang)*len,(rnd()-.5)*len,Math.sin(ang)*len],bx=[-Math.sin(ang)*w,w*(.2+rnd()*.8),Math.cos(ang)*w];const vs=[];for(let j=0;j<7;j++){let u=j/6,k=Math.sin(Math.PI*u);for(let side of [-1,0,1])vs.push(c.map((q,h)=>q+ax[h]*(2*u-1)+bx[h]*k*side+(h===1?(.012*k*(1-Math.abs(side))-.012*u*u):0)));}function tri(a,b,e){let A=vs[a],B=vs[b],C=vs[e],u=B.map((q,k)=>q-A[k]),v=C.map((q,k)=>q-A[k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(q=>q/l*(n[1]<0?-1:1));for(let k of [a,b,e])d.push(...vs[k],...n,(k%3)/2,Math.floor(k/3)/6);}for(let j=0;j<6;j++)for(let k=0;k<2;k++){let a=j*3+k;tri(a,a+3,a+4);tri(a,a+4,a+1);}}return d;}
// Surface of revolution: continuous curved ceramic profiles, including hollow rims.
function lathe(profile,n=48){const d=[];function v(j,i){let [r,y]=profile[j],a=i*2*Math.PI/n,prev=profile[Math.max(0,j-1)],next=profile[Math.min(profile.length-1,j+1)],dr=next[0]-prev[0],dy=next[1]-prev[1],l=Math.hypot(dr,dy)||1;return [r*Math.cos(a),y,r*Math.sin(a),dy/l*Math.cos(a),-dr/l,dy/l*Math.sin(a),i/n,j/(profile.length-1)];}for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){let a=v(j,i),b=v(j+1,i),c=v(j+1,i+1),e=v(j,i+1);d.push(...a,...b,...c,...a,...c,...e);}return d;}
// Tapered curved trunks and branches with irregular radial bark ridges.
function branch(start,end,r0,r1,seed=1){const d=[],delta=end.map((v,i)=>v-start[i]),len=Math.hypot(...delta),axis=delta.map(v=>v/len),ref=Math.abs(axis[1])>.95?[1,0,0]:[0,1,0],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],raw=cross(axis,ref),u=raw.map(v=>v/Math.hypot(...raw)),v=cross(axis,u);function point(j,k){let t=j/12,a=k*2*Math.PI/18,r=(r0*(1-t)+r1*t)*(1+.11*Math.sin(a*5+seed+t*3)+.06*Math.cos(a*9-t*5)),n=u.map((q,i)=>q*Math.cos(a)+v[i]*Math.sin(a));return [...start.map((q,i)=>q+delta[i]*t+n[i]*r+u[i]*Math.sin(t*Math.PI)*len*.035),...n,k/18,t];}for(let j=0;j<12;j++)for(let k=0;k<18;k++){let a=point(j,k),b=point(j+1,k),c=point(j+1,k+1),e=point(j,k+1);d.push(...a,...b,...c,...a,...c,...e);}return d;}
function mesh(gl,d){const vao=gl.createVertexArray(),buf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);for(const [i,size,off] of [[0,3,0],[1,3,12],[2,2,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,32,off);}gl.bindVertexArray(null);return {vao,count:d.length/8};}
// Composite courtyard architecture, each component has its own editable material.
export function createScene(gl) {
 const box=mesh(gl,cube()), ball=mesh(gl,sphere(16,24)), cyl=mesh(gl,cylinder(32)), soft=mesh(gl,rounded()), leaf=mesh(gl,leaves(12,520)), shrub=mesh(gl,leaves(45,150));
 const vase=mesh(gl,lathe([[0,-1],[.48,-1],[.69,-.95],[.83,-.72],[.94,-.35],[.95,0],[.84,.30],[.59,.53],[.37,.66],[.33,.83],[.39,.94],[.39,1],[.30,1],[.28,.91],[.27,.60],[.45,.40],[.65,.1],[.70,-.4],[.48,-.85],[0,-.85]])), cup=mesh(gl,lathe([[0,-1],[.65,-1],[.73,-.87],[.88,.65],[.94,.95],[.93,1],[.82,1],[.79,.85],[.63,-.75],[0,-.75]])), saucer=mesh(gl,lathe([[0,-.2],[.52,-.2],[.9,-.08],[1,.13],[.96,.22],[.8,.07],[.48,0],[0,0]]));
 const a=[];
 function add(name,shape,p,s,color,extra={},texture=null,repeat=[1,1]) {
  const material={color,ambient:.36,diffuse:.68,specular:.22,shininess:32,reflection:0,alpha:1,...extra};
  a.push({name,mesh:shape,p,s,model:modelMatrix(p,s),material,texture,repeat,id:a.length+1,defaults:structuredClone(material)});
 }
 const ivory=[.95,.91,.81], slate=[.28,.34,.35], teak=[.96,.86,.76], charcoal=[.15,.19,.19], bronze=[.52,.37,.20], water=[.49,.79,.80];
 const B=(n,p,s,c,e={},t=null,r=[1,1])=>add(n,/座垫|靠垫|抱枕/.test(n)?soft:box,p,s,c,e,t||(/座垫|靠垫|抱枕/.test(n)?"fabric":null),r);
 const C=(n,p,s,c,e={},t=null,r=[1,1])=>add(n,cyl,p,s,c,e,t,r);
 const S=(n,p,s,c,e={})=>add(n,ball,p,s,c,e);
 const matte={specular:.04,shininess:12};
 let seed=478;function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
 B('庭院外自然地面',[0,-.58,0],[45,.28,45],[.94,.94,.87],matte,'grass',[24,24]);
 B('石灰岩庭院基座',[0,-.28,0],[7,.28,6],ivory,matte);
 B('浅色石材铺装',[0,.015,0],[6.9,.035,5.9],[.99,.99,.98],matte,'stone',[14,12]);
 B('室内后墙',[0,1.85,-9.8],[6.8,1.85,.15],ivory,matte,'plaster',[6,2]);
 B('室内木地板',[0,.12,-7.55],[6.8,.12,2.25],teak,matte,'wood',[8,3]);
 for(const x of [-6.7,6.7])B('室内侧墙',[x,1.85,-7.55],[.13,1.85,2.2],ivory,matte);
 for(const x of [-4.45,0,4.45]){B('室内低柜',[x,.58,-8.7],[1.15,.45,.32],teak,matte,'wood',[2,1]);B('室内靠背',[x,1.05,-8.15],[1.25,.32,.15],[.70,.65,.56],matte);B('室内座垫',[x,.65,-7.8],[1.25,.15,.48],[.78,.73,.64],matte);}
 B('别墅完整屋顶',[0,3.85,-8.05],[7.05,.18,2.3],charcoal,matte);
 for(const x of [-6.55,-2.23,2.23,6.55])B('立面实墙',[x,1.9,-5.65],[.30,1.9,.18],ivory,matte,'plaster',[1,2]); B('立面窗下墙',[0,.20,-5.65],[6.8,.20,.18],ivory,matte); B('立面窗上梁',[0,3.45,-5.65],[6.8,.25,.18],ivory,matte);
 B('别墅平屋顶',[0,3.85,-5.0],[6.95,.18,.92],charcoal,matte);
 B('屋檐木质底面',[0,3.63,-5.0],[6.85,.05,.85],teak,matte,'wood',[12,2]);
 for(let x of [-6.55,-2.25,2.25,6.55]) B('立面石柱 '+x,[x,1.85,-5.35],[.17,1.8,.29],ivory,matte);
 for(let x of [-4.45,0,4.45]){
  for(const dx of [-1.82,1.82])B('窗框侧边 '+x+','+dx,[x+dx,1.88,-5.42],[.045,1.45,.09],charcoal,matte);for(const yy of [.45,3.31])B('窗框上下边 '+x+','+yy,[x,yy,-5.42],[1.85,.045,.09],charcoal,matte);
  for(let j=0;j<3;j++) B('落地玻璃窗 '+x+'-'+j,[x-1.2+j*1.2,1.88,-5.30],[.56,1.34,.012],[.69,.79,.80],{alpha:.21,reflection:.32,specular:.16,shininess:100});
  B('窗台 '+x,[x,.42,-5.23],[1.94,.06,.22],ivory,matte);
 }
 for(let k=0;k<9;k++) B('立面木格栅 '+k,[-2.02+k*.20,1.9,-5.13],[.045,1.45,.10],teak,matte,'wood',[1,3]);
 for(let x of [-6.8,6.8]){
 B('侧墙 '+x,[x,.65,-.4],[.12,.65,5.2],ivory,matte);
 B('侧墙压顶 '+x,[x,1.32,-.4],[.20,.06,5.2],slate,matte);
 for(let j=0;j<5;j++)B('侧墙分隔柱 '+x+'-'+j,[x,.78,-4.9+j*2.35],[.23,.78,.16],ivory,matte);
 }
 // Recessed-looking reflecting pool, coping and tiled inner lining.
 B('水景深色池底',[-2.35,.09,-.1],[2.85,.07,2.65],slate,matte);
 B('水面',[-2.35,.18,-.1],[2.66,.035,2.46],[.48,.72,.70],{reflection:.12,specular:.035,shininess:96},'water',[2,2]);
 for(let z of [-2.7,2.5])B('水池长边石材 '+z,[-2.35,.22,z],[2.94,.16,.16],ivory,matte);
 for(let x of [-5.15,.45])B('水池短边石材 '+x,[x,.22,-.1],[.16,.16,2.46],ivory,matte);
 C('水景雕塑基座',[-2.35,.35,-.7],[.62,.23,.62],slate,matte);
 S('镜面金属艺术雕塑',[-2.35,1.15,-.7],[.57,.80,.57],[.82,.86,.85],{reflection:.88,specular:.8,shininess:100});
 for(let j=0;j<12;j++)B('跨水步石 '+j,[-4.75+j*.43,.27,1.67],[.18,.11,.53],ivory,matte);
 // Timber deck and shaded lounge pavilion.
 B('休闲区基座',[3.65,.12,-1.4],[2.5,.12,2.65],slate,matte);
 for(let j=0;j<17;j++)B('露台木地板 '+j,[1.28+j*.29,.25,-1.4],[.14,.04,2.58],teak,matte,'wood',[1,5]);
 for(let x of [1.35,5.95])for(let z of [-3.85,1.0]){
 B('凉亭木柱 '+x+','+z,[x,1.83,z],[.13,1.56,.13],teak,matte,'wood',[1,3]);
 B('凉亭柱脚 '+x+','+z,[x,.42,z],[.18,.16,.18],charcoal,matte);}
 for(let z of [-3.85,1.0])B('凉亭主梁 '+z,[3.65,3.4,z],[2.6,.15,.15],teak,matte,'wood',[4,1]);
 for(let j=0;j<12;j++) B('凉亭遮阳格栅 '+j,[1.18+j*.45,3.61,-1.42],[.10,.10,2.65],teak,matte,'wood',[1,5]);
 // Sofa, separate cushions, table and accessories.
 B('沙发底架',[3.65,.60,-3.2],[1.8,.19,.50],charcoal,matte);
 B('沙发靠背',[3.65,1.14,-3.62],[1.8,.49,.13],teak,matte,'wood',[4,1]);
 for(let x of [1.91,5.39])B('沙发扶手 '+x,[x,.90,-3.2],[.13,.32,.49],teak,matte);
 for(let j=0;j<3;j++){
 B('亚麻座垫 '+j,[2.55+j*1.1,.89,-3.17],[.51,.14,.43],[.88,.84,.73],matte);
 B('亚麻靠垫 '+j,[2.55+j*1.1,1.28,-3.48],[.50,.34,.12],[.83,.79,.69],matte);}
 B('装饰抱枕',[2.25,1.20,-3.20],[.22,.23,.13],[.19,.43,.42],matte);
 for(let x of [2.7,4.6])for(let z of [-1.75,-.75]) B('茶几支脚 '+x+','+z,[x,.54,z],[.07,.25,.07],charcoal,matte);
 B('茶几木台面',[3.65,.82,-1.25],[1.15,.10,.67],teak,matte,'wood',[3,2]);
 add('手工陶瓷花瓶',vase,[3.92,1.16,-1.48],[.16,.24,.16],[.87,.82,.72],{specular:.26,shininess:56});
 for(let j=0;j<5;j++){let x=3.92+(rnd()-.5)*.25,z=-1.48+(rnd()-.5)*.20,y=1.55+rnd()*.21;add('花瓶枝条 '+j,mesh(gl,branch([3.92,1.34,-1.48],[x,y,z],.008,.003,j)),[0,0,0],[1,1,1],[.30,.40,.17],matte);add('花瓶绿叶 '+j,shrub,[x,y,z],[.09,.13,.07],[.30,.48,.20],matte);}
 for(let j=0;j<2;j++){let y=.95+j*.065;B('书籍封底 '+j,[3.24,y,-1.2],[.24,.008,.17],[.22+j*.35,.32+j*.16,.30],matte);B('书籍纸页 '+j,[3.24,y+.024,-1.2],[.228,.017,.157],[.88,.84,.75],matte);B('书籍封面 '+j,[3.24,y+.049,-1.2],[.24,.008,.17],[.22+j*.35,.32+j*.16,.30],matte);B('书籍书脊 '+j,[3.006,y+.025,-1.2],[.013,.027,.17],[.22+j*.35,.32+j*.16,.30],matte);}
 for(let j=0;j<2;j++){let x=4.35+j*.28,z=-.97;add('陶瓷杯碟 '+j,saucer,[x,.94,z],[.13,.055,.13],[.92,.89,.81],{specular:.24});add('陶瓷茶杯 '+j,cup,[x,1.02,z],[.075,.075,.075],[.91,.88,.81],{specular:.27});C('杯中茶水 '+j,[x,1.065,z],[.055,.004,.055],[.37,.20,.07],{specular:.18});}
 // Dense planted borders, irregular layered foliage instead of single spheres.
 for(const [k,x,z] of [[0,-5.95,-3.9],[1,-5.95,3.9],[2,5.95,3.9],[3,0.15,4.55]]){
 B('景观花池 '+k,[x,.19,z],[k===3?1.45:.82,.19,k===3?.65:1.05],ivory,matte);
 B('花池土壤 '+k,[x,.40,z],[k===3?1.34:.70,.04,k===3?.54:.92],[.20,.25,.13],matte,'grass',[3,3]);
 if(k!==3){add('树干 '+k,mesh(gl,branch([0,0,0],[.07,2.13,.03],.15,.052,k)),[x,.42,z],[1,1,1],[.73,.67,.57],matte,'bark',[2,3]);for(let j=0;j<7;j++){let t=j*2.399;add('树枝 '+k+'-'+j,mesh(gl,branch([0,1.14+j*.08,0],[Math.cos(t)*.65,2.03+j*.065,Math.sin(t)*.65],.055,.009,j)),[x,.42,z],[1,1,1],[.70,.63,.52],matte,'bark',[1,2]);}for(let j=0;j<5;j++){let t=j*1.256;add('树根 '+k+'-'+j,mesh(gl,branch([0,.18,0],[Math.cos(t)*.34,.015,Math.sin(t)*.34],.07,.012,j)),[x,.42,z],[1,1,1],[.69,.62,.52],matte,'bark');}
 for(let j=0;j<7;j++){let ang=j*2.399,rr=.25+rnd()*.49;add('树冠叶簇 '+k+'-'+j,leaf,[x+Math.cos(ang)*rr,2.15+rnd()*.68,z+Math.sin(ang)*rr],[.55+rnd()*.25,.48+rnd()*.35,.55+rnd()*.25],[.17+rnd()*.13,.37+rnd()*.17,.12+rnd()*.09],matte);}}
 for(let j=0;j<9;j++){let xx=x+(rnd()-.5)*(k===3?2.4:1.15),zz=z+(rnd()-.5)*(k===3?.78:1.5);add('灌木 '+k+'-'+j,shrub,[xx,.55,zz],[.21,.19,.20],[.19+rnd()*.14,.37+rnd()*.18,.13],matte);if(j%2===0)for(let t=0;t<3;t++)S('花朵 '+k+'-'+j+'-'+t,[xx+(t-1)*.095,.75,zz],[.065,.05,.065],[.92,.45+t*.13,.32+t*.17],matte);}
 }
 for(let j=0;j<5;j++){
 let x=-4.4+j*2.2,z=5.15;B('步道地灯基座 '+j,[x,.12,z],[.16,.12,.16],charcoal,matte);B('步道地灯灯柱 '+j,[x,.43,z],[.095,.25,.095],charcoal,matte);B('步道地灯灯罩 '+j,[x,.67,z],[.13,.08,.13],[.99,.87,.52],{ambient:.85,specular:.12});B('步道地灯顶盖 '+j,[x,.77,z],[.16,.035,.16],charcoal,matte);}
 C('庭院灯底座',[5.75,.11,1.95],[.25,.11,.25],charcoal,matte);
 C('庭院灯杆',[5.75,1.02,1.95],[.055,.91,.055],charcoal,matte);
 C('灯托',[5.75,1.97,1.95],[.23,.07,.23],charcoal,matte);
 S('灯芯',[5.75,2.18,1.95],[.11,.17,.11],[1,.82,.40],{ambient:.85});
 S('玻璃球',[5.75,2.18,1.95],[.24,.26,.24],[.72,.86,.90],{alpha:.32,reflection:.18,shininess:96});
 C('灯帽',[5.75,2.46,1.95],[.25,.05,.25],charcoal,matte);
 B('别墅屋顶后部',[0,3.85,-6.48],[6.95,.18,.62],charcoal,matte);
 B('屋檐金属滴水线',[0,3.78,-4.08],[6.98,.045,.035],charcoal,matte);
 for(const x of [-4.45,0,4.45]){for(const dx of [-.61,.61])B('窗框竖梃 '+x+','+dx,[x+dx,1.88,-5.23],[.028,1.37,.025],charcoal,matte);B('窗框横梃 '+x,[x,2.87,-5.23],[1.78,.026,.025],charcoal,matte);}
 for(let j=0;j<7;j++)B('屋檐嵌入式灯 '+j,[-5.7+j*1.9,3.57,-4.5],[.11,.022,.11],[1,.88,.64],{ambient:.8,specular:.1});
 // Planting outside the walls softens the architectural silhouette.
 for(let k=0;k<12;k++){let x=-11+k*2,z=-12-rnd()*2;C('背景树干 '+k,[x,1.6,z],[.13,1.6,.13],[.68,.62,.52],matte,'bark',[2,3]);for(let j=0;j<5;j++){let t=j*2.4;add('背景树叶 '+k+'-'+j,leaf,[x+Math.cos(t)*.62,2.8+rnd()*1.1,z+Math.sin(t)*.62],[.9,.8,.9],[.18+rnd()*.1,.32+rnd()*.14,.12],matte);}}
 for(let j=0;j<8;j++){let x=-5.8+j*1.6;B('入口铺石 '+j,[x,-.265,7.1],[.69,.035,.7],ivory,matte,'stone',[1,1]);}
 return a;
}
