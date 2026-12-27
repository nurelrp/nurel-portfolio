// Shape map for the hero light: red = softened silhouette, green = softened brightness.
const sharp = require('C:/Users/user/Desktop/kopilka-blaknot/node_modules/sharp');
(async () => {
  const W = 360, H = 480, src = () => sharp(__dirname + '/nurel.png').resize(W, H);
  const a = await src().extractChannel(3).blur(7).raw().toBuffer();
  const g = await src().flatten({background:'#000'}).greyscale().blur(3).extractChannel(0).raw().toBuffer();
  const o = Buffer.alloc(W * H * 3); for (let i = 0; i < W * H; i++) { o[i*3] = a[i]; o[i*3+1] = g[i]; }
  await sharp(o, {raw:{width:W, height:H, channels:3}}).png().toFile(__dirname + '/lightmap.png');
})();
