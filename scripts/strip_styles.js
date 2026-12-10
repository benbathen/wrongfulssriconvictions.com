const fs = require('fs');
const path = 'src/app/judicial-misconduct/judicial-misconduct.component.html';
const out = 'src/app/judicial-misconduct/judicial-misconduct.component.cleaned.html';
let s = fs.readFileSync(path, 'utf8');
// Remove style="..." (double-quoted) and style='...'
s = s.replace(/\sstyle=\"[^\"]*\"/g, '');
s = s.replace(/\sstyle=\'[^\']*\'/g, '');
fs.writeFileSync(out, s, 'utf8');
console.log('Wrote', out);
