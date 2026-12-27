import re
svg=open('../../brand/logo.svg',encoding='utf8').read()
# eyes: iris stays, pupil moves; the whole eye squashes when it blinks
svg,n=re.subn(r'(<path d="M62 246[^>]*/>)<circle[^>]*/>',r'<g class="eye">\1<circle class="pupil" cx="94" cy="234" r="11" fill="#1b2430"/></g>',svg); assert n==2,n
svg=svg.replace('<svg ','<svg class="leo" aria-hidden="true" ')
html='''<!doctype html><html lang=ru><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Нурэл Мамытов: вариант 6</title>
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;800&display=swap" rel=stylesheet><style>
*{margin:0;box-sizing:border-box}html{scroll-behavior:smooth;overflow-x:clip}body{background:#fff;color:#1b2430;font:400 18px/1.5 Onest,sans-serif;overflow-x:clip}img{display:block}a{color:inherit;text-decoration:none}:focus-visible{outline:3px solid #1b2430;outline-offset:3px}
nav{position:fixed;z-index:9;top:16px;left:50%;translate:-50%;display:flex;gap:4px;padding:6px;border-radius:14px;background:#fff;box-shadow:0 10px 30px -14px #1b243080;font-weight:500;white-space:nowrap}nav a{padding:9px 18px;border-radius:9px;transition:background .25s}nav a:hover{background:#dff1fb}nav a:last-child{background:#1b2430;color:#fff}
.hero{min-height:max(100svh,660px);background:#a9daf4;position:relative;overflow:clip;display:flex;flex-direction:column;justify-content:flex-end;padding:0 3.4vw 34px}
.stage{position:absolute;inset:0 0 270px;top:78px}.stage .leo{position:absolute;left:50%;top:50%;width:min(46vh,31vw);translate:-50% -50%;z-index:4;overflow:visible}
.card{position:absolute;left:50%;top:50%;width:min(21vw,330px);aspect-ratio:16/10;margin:calc(min(21vw,330px)*-.3125) 0 0 calc(min(21vw,330px)*-.5);translate:calc(var(--x)*1vw + var(--mx,0px)*var(--d)) calc(var(--y)*1vh + var(--my,0px)*var(--d));rotate:var(--r);z-index:var(--z)}
.card img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:14px;box-shadow:0 24px 40px -22px #12304399;transition:scale .5s cubic-bezier(.16,1,.3,1)}.card:hover{z-index:6}.card:hover img{scale:1.12}
h1{position:relative;z-index:5;font-size:min(12.6vw,24vh);font-weight:800;letter-spacing:-.06em;line-height:.95;white-space:nowrap}
.sub{display:flex;justify-content:space-between;align-items:center;gap:24px;margin-top:18px;position:relative;z-index:5}.sub p{font-size:22px;line-height:1.35}
.b{display:inline-block;padding:15px 26px;border-radius:12px;background:#1b2430;color:#fff;font-weight:600;transition:translate .3s}.b:hover{translate:0 -3px}.b.w{background:#fff;color:#1b2430}
section{padding:110px 3.4vw 0}h2{font-size:clamp(42px,6vw,84px);font-weight:800;letter-spacing:-.055em;line-height:1}
.g{display:grid;grid-template-columns:repeat(12,1fr);gap:44px 22px;margin-top:44px}.g a{grid-column:span 4}.g a:nth-child(1),.g a:nth-child(4){grid-column:span 7}.g a:nth-child(2),.g a:nth-child(3){grid-column:span 5}
.g figure{margin:0;overflow:clip;border-radius:18px;height:260px;background:#eef3f6}.g a:nth-child(-n+4) figure{height:clamp(320px,34vw,470px)}.g img{width:100%;height:100%;object-fit:cover;object-position:top;transition:scale .8s cubic-bezier(.16,1,.3,1)}.g a:hover img{scale:1.05}
.g h3{display:flex;justify-content:space-between;align-items:baseline;font-size:25px;font-weight:600;letter-spacing:-.03em;margin-top:14px}.g h3 span{font-size:16px;font-weight:400;letter-spacing:0;color:#5a6878}.g p{color:#475464;line-height:1.42}
.cv{display:grid;grid-template-columns:5fr 7fr}.cv dl{display:grid;gap:30px}.cv dt{color:#2d6f92;font-weight:600}.cv dd{margin:0;font-size:clamp(20px,1.9vw,27px);line-height:1.36;letter-spacing:-.015em}
.end{margin-top:270px;background:#a9daf4;padding:90px 3.4vw 70px;position:relative;display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:30px}.end .peek{position:absolute;right:7vw;bottom:100%;width:300px;height:212px;overflow:clip}.end .leo{width:300px;display:block}.end div:last-child{display:flex;gap:10px;flex-wrap:wrap}
@media(max-width:760px){nav a{padding:8px 13px;font-size:16px}.stage{inset:74px 0 330px}.stage .leo{width:min(54vw,30vh)}.card{width:42vw;margin:-13vw 0 0 -21vw;translate:calc(var(--px)*1vw) calc(var(--py)*1svh)}.card:nth-of-type(n+5){display:none}h1{font-size:19vw;white-space:normal;line-height:.9}.sub{display:block}.sub p{font-size:19px;margin-bottom:18px}section{padding:80px 20px 0}.hero,.end{padding-inline:20px}.g{display:block}.g a{display:block;margin-bottom:38px}.g figure,.g a:nth-child(-n+4) figure{height:58vw}.cv{display:block}.cv dl{margin-top:30px}.end{margin-top:200px}.end .peek{width:200px;height:142px;right:20px}.end .leo{width:200px}}
.eye{transform-box:fill-box;transform-origin:50% 60%}
@media(prefers-reduced-motion:no-preference){
@keyframes out{from{translate:0 0;rotate:0deg;scale:.3}}@keyframes pop{from{scale:.6;opacity:0}}@keyframes up{from{translate:0 40%;opacity:0}}@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.06)}}@keyframes float{to{translate:0 -10px}}@keyframes in{from{translate:0 70px;opacity:.15}}@keyframes peek{from{translate:0 100%}}
.stage .leo{animation:pop .8s cubic-bezier(.2,1.1,.3,1) backwards}.card{animation:out 1.2s cubic-bezier(.16,1,.3,1) calc(.35s + var(--i)*.07s) backwards}.card img{animation:float 3.6s ease-in-out calc(var(--i)*-.8s) infinite alternate}
h1,.sub{animation:up .9s cubic-bezier(.16,1,.3,1) .1s backwards}.sub{animation-delay:.25s}.eye{animation:blink 5s infinite}.pupil{transition:transform .12s linear}
@supports(animation-timeline:view()){.g a,h2,.cv dl div{animation:in linear backwards;animation-timeline:view();animation-range:entry 0% cover 22%}.end .leo{animation:peek linear backwards;animation-timeline:view(block);animation-range:entry 0% cover 34%}}}
</style>
<nav><a href="#work">Проекты</a><a href="#cv">CV</a><a href="#msg">Написать</a></nav>
<header class=hero><div class=stage id=stage>LEO</div><h1>Нурэл Мамытов</h1><div class=sub><p>Начинающий мобильный разработчик.<br>Делаю сайты, приложения и игры.</p><div><a class=b href="#msg">Написать</a> <a class="b w" href="#work">Проекты</a></div></div></header>
<section id=work><h2>Проекты</h2><div class=g id=g></div></section>
<section id=cv class=cv><h2>Резюме</h2><dl id=c></dl></section>
<footer class=end id=msg><div class=peek>LEO</div><h2>Есть задача?</h2><div><a class=b href="http://127.0.0.1:4173/#msg">Написать</a></div></footer>
<script src=data.js></script><script>
const url=i=>'http://127.0.0.1:4173/projects/'+P[i][0];
// index, x vw, y vh, turn, depth, layer, phone x, phone y
[[4,-22,-12,-7,.5,3,-28,-12],[5,22,-13,6,.5,3,28,-13],[0,-37,8,5,1,2,-27,12],[7,37,7,-6,1,2,28,12],[3,-19,17,4,.8,3,0,0],[8,20,17,-4,.8,3,0,0]].forEach(([p,x,y,r,d,z,px,py],i)=>stage.insertAdjacentHTML('beforeend',`<a class=card href="${url(p)}" aria-label="${P[p][1]}" style="--x:${x};--y:${y};--r:${r}deg;--d:${d};--z:${z};--i:${i};--px:${px};--py:${py}"><img src="${img(P[p][0])}" alt=""></a>`));
g.innerHTML=[4,0,1,5,2,3,7,6,8,9].map(i=>`<a href="${url(i)}"><figure><img src="${img(P[i][0])}" alt=""></figure><h3>${P[i][1]}<span>${P[i][3]}</span></h3><p>${P[i][2]}</p></a>`).join('');
c.innerHTML=CV.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)addEventListener('pointermove',e=>{
  stage.style.setProperty('--mx',(innerWidth/2-e.clientX)*.035+'px');stage.style.setProperty('--my',(innerHeight/2-e.clientY)*.035+'px');
  document.querySelectorAll('.leo').forEach(leo=>{const b=leo.getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height*.45,k=Math.min(1,Math.hypot(dx,dy)/220),a=Math.atan2(dy,dx);
    leo.querySelectorAll('.pupil').forEach(p=>{const side=p.closest('[transform*="scale(-1 1)"]')?-1:1;p.style.transform=`translate(${Math.cos(a)*k*15*side}px,${Math.sin(a)*k*6}px)`})})},{passive:true});
</script></html>'''.replace('LEO',svg)
open('6.html','w',encoding='utf8',newline='\n').write(html)
