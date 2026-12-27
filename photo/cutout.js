// Cuts the person out of original.jpg: hand-traced outline, then local colour matting along the edge.
const sharp = require('C:/Users/user/Desktop/kopilka-blaknot/node_modules/sharp');
const W = 960, H = 1280, BAND = 13;
const poly = [[-20,1300],[-20,800],[60,778],[122,765],[150,725],[200,672],[245,638],[300,618],[297,600],[290,586],[262,582],[250,545],[240,490],[238,450],[250,430],[268,430],[278,437],[274,400],[272,340],[280,280],[300,215],[330,155],[370,110],[430,80],[490,70],[550,78],[600,100],[640,140],[675,190],[700,235],[709,290],[709,350],[705,400],[700,436],[718,426],[735,432],[741,460],[737,500],[728,550],[716,580],[700,586],[682,582],[680,600],[690,603],[740,630],[790,690],[825,735],[845,768],[900,775],[980,800],[980,1300]];
const svg = (extra) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><polygon points="${poly.map(p=>p.join()).join(' ')}" ${extra}/></svg>`);
const mask = async e => { const {data,info} = await sharp(svg(e)).removeAlpha().raw().toBuffer({resolveWithObject:true}); return Uint8Array.from({length:W*H},(_,i)=>data[i*info.channels]); };
(async () => {
  const img = await sharp('retouched.png').resize(W,H).removeAlpha().raw().toBuffer();
  let outer = await mask(`fill="#fff" stroke="#fff" stroke-width="${BAND*2}" stroke-linejoin="round"`);
  let inner = await mask(`fill="#fff" stroke="#000" stroke-width="${BAND*2}" stroke-linejoin="round"`);
  // ears are close to the wall in colour, so trust the traced outline there
  const o2 = await mask('fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"'), i2 = await mask('fill="#fff" stroke="#000" stroke-width="6" stroke-linejoin="round"');
  for (let y=428;y<598;y++) for (let x=0;x<W;x++) if (x<300||x>690) { const i=y*W+x; outer[i]=o2[i]; inner[i]=i2[i]; }
  // integral images give fast local means of sure-wall and sure-person colour
  const means = keep => { const S=[0,1,2,3].map(()=>new Float64Array((W+1)*(H+1)));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=keep(i)?1:0;for(let c=0;c<4;c++){const v=k*(c<3?img[i*3+c]:1);S[c][(y+1)*(W+1)+x+1]=v+S[c][y*(W+1)+x+1]+S[c][(y+1)*(W+1)+x]-S[c][y*(W+1)+x];}}
    return (x,y)=>{for(const r of [18,30,60,120]){const a=Math.max(0,x-r),b=Math.min(W,x+r),c=Math.max(0,y-r),d=Math.min(H,y+r),q=s=>s[d*(W+1)+b]-s[c*(W+1)+b]-s[d*(W+1)+a]+s[c*(W+1)+a],n=q(S[3]);if(n>60)return[q(S[0])/n,q(S[1])/n,q(S[2])/n];}return[0,0,0];}; };
  const wall = means(i=>outer[i]<8), per = means(i=>inner[i]>247);
  let A = new Float32Array(W*H); const F = new Map();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x; if(inner[i]>247){A[i]=1;continue;} if(outer[i]<8)continue;
    const b=wall(x,y),f=per(x,y);let n=0,d=0;for(let c=0;c<3;c++){const w=c==1?1.2:1;n+=w*(img[i*3+c]-b[c])*(f[c]-b[c]);d+=w*(f[c]-b[c])**2;}
    A[i]=Math.min(1,Math.max(0,(n/d-.28)/.42)); F.set(i,f);}
  // median removes stucco specks, small blur softens the edge
  const M=new Float32Array(A);for(const i of F.keys()){const x=i%W,y=i/W|0,v=[];for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){const X=x+k,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H)v.push(A[Y*W+X]);}v.sort((a,b)=>a-b);M[i]=v[v.length>>1];}
  const out=Buffer.alloc(W*H*4);for(let i=0;i<W*H;i++){let a=M[i];if(F.has(i)){let s=0,n=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const q=i+j*W+k;if(q>=0&&q<W*H){s+=M[q];n++;}}a=s/n;}
    for(let c=0;c<3;c++){let v=img[i*3+c];if(a<1&&F.has(i))v=v*a+F.get(i)[c]*(1-a);out[i*4+c]=v;}out[i*4+3]=a*255;}
  const cut=()=>sharp(out,{raw:{width:W,height:H,channels:4}});
  await cut().linear(1.06,5).png().toFile('nurel.png');
  await sharp('nurel.png').resize(720).webp({quality:82}).toFile('nurel.webp');
  await sharp('nurel.png').extract({left:200,top:400,width:580,height:260}).flatten({background:'#ffffff'}).resize(1160).toFile('ears.png');
  const sheet=[];for(const [i,bg] of ['#c5b4ff','#ffffff','#ff8a4c'].entries())sheet.push({input:await sharp('nurel.png').flatten({background:bg}).resize(560).toBuffer(),left:i*560,top:0});
  await sharp({create:{width:1680,height:747,channels:3,background:'#fff'}}).composite(sheet).png().toFile('check.png');
})();
