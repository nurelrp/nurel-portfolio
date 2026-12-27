// Prepares gallery pictures: node scripts/project-gallery.js <folder with live captures>
const sharp = require("C:/Users/user/Desktop/kopilka-blaknot/node_modules/sharp");
const D = "C:/Users/user/Desktop/", S = process.argv[2] + "/";
const gol = D + "footballApp/docs/screenshots/", dvoika = D + "dvoika-game/screenshots/";
const koch = D + "noviy-proekt-2/game/", demo = D + "noviy-proekt/site/img/";
const shots = {
  "numo-1": S + "numo-game.jpg", "numo-2": S + "numo-map.jpg",
  "moneta-1": S + "moneta-p.png", "arithmetix-1": S + "arithmetix-p.png",
  "lingiraf-1": S + "lingiraf-p.png", "ustat-1": S + "ustat-p.png",
  "nomad-battle-1": koch + "foto/all.png", "nomad-battle-2": koch + "foto/batyr.png", "nomad-battle-3": koch + "obrazcy/manas-stalo.jpg",
  "dvoika-1": dvoika + "2-pogonya.jpg", "dvoika-2": dvoika + "3-otmazki.jpg", "dvoika-3": dvoika + "4-pobeda.jpg", "dvoika-4": dvoika + "5-telefon.jpg",
  "gol-1": gol + "match.jpg", "gol-2": gol + "results.jpg", "gol-3": gol + "mobile.jpg", "gol-4": gol + "table.jpg",
  "demo-1": demo + "delivery.jpg", "demo-2": demo + "shop.jpg", "demo-3": demo + "admin.jpg", "demo-4": demo + "clinic.jpg",
  "demo-5": demo + "auto.jpg", "demo-6": demo + "dental.jpg", "demo-7": demo + "salon.jpg", "demo-8": demo + "cafe.jpg",
  "9b-1": D + "new-project/turnik/out/cast3d.png",
};
(async () => {
  for (const [name, file] of Object.entries(shots)) {
    const info = await sharp(file).resize({ width: 1300, height: 1300, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 76 }).toFile(`${__dirname}/../public/projects/shots/${name}.webp`);
    console.log(name, info.width, info.height);
  }
})();
