const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'src', 'assets', 'judicial-misconduct-raw.cleaned.html');
const s = fs.readFileSync(file, 'utf8');
const regex = /<img[^>]*src=["']([^"']+)["'][^>]*>/gi;
let m;
const imgs = [];
while ((m = regex.exec(s)) !== null) {
  imgs.push(m[1]);
}
console.log(JSON.stringify(imgs, null, 2));
