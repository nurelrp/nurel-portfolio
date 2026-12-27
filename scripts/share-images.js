// Link previews for messengers, 1200x630 jpg: node scripts/share-images.js
const sharp = require("C:/Users/user/Desktop/kopilka-blaknot/node_modules/sharp");
const fs = require("fs");
const from = `${__dirname}/../public/projects/`;
fs.mkdirSync(from + "share", { recursive: true });
for (const file of fs.readdirSync(from).filter((name) => /\.webp$/.test(name) && !name.endsWith("-poster.webp")))
  sharp(from + file).resize(1200, 630, { position: "top" }).jpeg({ quality: 82 }).toFile(`${from}share/${file.replace("webp", "jpg")}`);
