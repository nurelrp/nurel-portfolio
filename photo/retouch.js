// Gentle skin retouch: evens tone, shine and redness. Features, face shape and moles stay as they are.
const sharp = require('C:/Users/user/Desktop/kopilka-blaknot/node_modules/sharp');
const W = 960, H = 1280, raw = s => s.removeAlpha().raw().toBuffer();
const el = (x, y, rx, ry, a = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})"/>`;
const layer = async (body, blur) => { const b = await raw(sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/>${body}</svg>`)).blur(blur)); return i => b[i * 3] / 255; };
(async () => {
  const src = () => sharp('original.jpg').resize(W, H), o = await raw(src()), fine = await raw(src().blur(1.6)), mid = await raw(src().blur(9)), wide = await raw(src().blur(30));
  const face = await layer(`<g fill="#fff"><path d="M330 215 Q490 165 645 215 L682 300 L690 560 L640 690 Q560 775 490 778 Q400 770 340 690 L296 560 L292 330Z"/></g>
    <g fill="#000">${el(383,402,62,27)}${el(597,402,62,27)}${el(378,334,78,30,8)}${el(608,334,78,32,-6)}${el(484,634,88,48)}${el(484,536,62,18)}</g>`, 7);
  const under = await layer(`<g fill="#fff">${el(383,452,52,15)}${el(597,452,52,15)}</g>`, 9);
  const out = Buffer.alloc(W * H * 3), lum = (b, i) => b[i*3] * .3 + b[i*3+1] * .59 + b[i*3+2] * .11;
  for (let i = 0; i < W * H; i++) {
    let m = face(i); const u = under(i), dark = lum(mid, i) - lum(fine, i);
    if (dark > 20) m *= Math.max(0, 1 - (dark - 20) / 10);            // small dark points are moles: keep
    const shine = Math.max(0, lum(mid, i) - lum(wide, i) - 5) * .55 + Math.max(0, lum(fine, i) - lum(mid, i) - 6) * .5;
    const redness = (wide[i*3] - wide[i*3+1]), red = Math.max(0, (mid[i*3] - mid[i*3+1]) - redness) * .5;
    for (let c = 0; c < 3; c++) {
      const k = i * 3 + c, hi = o[k] - fine[k], md = fine[k] - mid[k];
      let v = mid[k] + md * .42 + hi * .8 + (c === 1 ? red * .7 : c === 0 ? -red * .3 : red * .2);
      v += (wide[k] + 6 - v) * Math.min(.85, shine / 22); v += u * 9 + 3; out[k] = Math.max(0, Math.min(255, o[k] + (v - o[k]) * m));
    }
  }
  await sharp(out, {raw:{width:W, height:H, channels:3}}).png().toFile('retouched.png');
  const crop = f => sharp(f).resize(W, H).extract({left:220, top:60, width:540, height:740}).toBuffer();
  await sharp({create:{width:1100, height:740, channels:3, background:'#fff'}}).composite([{input:await crop('original.jpg'), left:0, top:0}, {input:await crop('retouched.png'), left:560, top:0}]).png().toFile('before-after.png');
})();
