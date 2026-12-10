const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.html');
const out = path.join(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.noem.html');

const content = fs.readFileSync(src, 'utf8');
const cleaned = content.replace(/<\/?em\b[^>]*>/gi, '');
fs.writeFileSync(out, cleaned, 'utf8');
console.log('Wrote', out);
