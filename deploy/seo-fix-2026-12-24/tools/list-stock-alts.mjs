// Lists every article that uses a self-hosted stock photo with its current alt text, to check the alt describes the picture.
import fs from "node:fs";
const t = fs.readFileSync("src/data/posts.js", "utf8");
const re = /slug: "([^"]+)"[\s\S]*?image: "(\/images\/stock\/[^"]+)",\s*imageAlt: "([^"]+)"/g;
let m;
while ((m = re.exec(t))) console.log(m[2].replace("/images/stock/", "").padEnd(26), m[1].padEnd(52), m[3]);
const c = fs.readFileSync("src/data/canadaPatientGuide.js", "utf8");
console.log(c.split("\n").filter((l) => /imageAlt|stock\//.test(l)).join("\n"));
