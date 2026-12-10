const fs = require('fs');
const path = require('path');

const assetPath = path.join(__dirname, '..', 'src', 'assets', 'judicial-misconduct-raw.html');
const outPath = path.join(__dirname, '..', 'src', 'assets', 'judicial-misconduct-raw.cleaned.html');
const cssHref = '/assets/jm-asset.css';

let s = fs.readFileSync(assetPath, 'utf8');

// Remove inline style attributes (double and single quoted)
// Remove inline style attributes
s = s.replace(/\sstyle=\"[^\"]*\"/g, '');
s = s.replace(/\sstyle=\'[^\']*\'/g, '');

// Remove inline width/height/align attributes where safe
s = s.replace(/\s(width|height)="\d+"/gi, '');
s = s.replace(/\s(width|height)='\d+'/gi, '');
s = s.replace(/\salign="(left|center|right)"/gi, '');
s = s.replace(/\svalign="(top|middle|bottom)"/gi, '');

// Inject stylesheet link into head if not present
if (!/jm-asset\.css/.test(s)) {
  s = s.replace(/<\/head>/i, `  <link rel="stylesheet" href="${cssHref}">\n</head>`);
}

fs.writeFileSync(outPath, s, 'utf8');
console.log('Wrote', outPath);
