const fs = require('fs');
const path = require('path');

const inFile = path.join(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.html');
const sassFile = path.join(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.sass');
const outFile = path.join(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.updated.html');

let s = fs.readFileSync(inFile, 'utf8');
const styleRegex = /style\s*=\s*"([^"]*)"/gi;
let m;
const map = new Map();
let idx = 1;

while ((m = styleRegex.exec(s)) !== null) {
  const styleText = m[1].trim();
  if (!map.has(styleText)) {
    const className = `inline-style-${idx++}`;
    map.set(styleText, className);
  }
}

let out = s.replace(styleRegex, (match, p1) => {
  const styleText = p1.trim();
  const cls = map.get(styleText);
  // mark element with temporary attribute, we'll merge classes later
  return `data-inline-class="${cls}"`;
});

// Now convert data-inline-class to real class attributes, merging with existing class if present
out = out.replace(/(class\s*=\s*"([^\"]*)")?\s*data-inline-class\s*=\s*"([^\"]*)"/gi, (match, classAttr, existingClasses, dataClass) => {
  const combined = existingClasses ? (existingClasses + ' ' + dataClass) : dataClass;
  return `class="${combined}"`;
});

// For elements that had style but no class attribute and the previous regex didn't match (e.g., different order), also handle remaining data-inline-class
out = out.replace(/data-inline-class="([^\"]*)"/gi, (m0, cls) => `class="${cls}"`);

// Write updated HTML
fs.writeFileSync(outFile, out, 'utf8');

// Append SASS entries
let sassContent = '';
for (const [styleText, className] of map) {
  // convert inline CSS to proper SASS block
  let css = styleText.split(';').map(x=>x.trim()).filter(Boolean).map(x=>{
    // ensure property ends with semicolon in output
    return '  ' + x + ';';
  }).join('\n');
  sassContent += `.${className}\n${css}\n\n`;
}

fs.appendFileSync(sassFile, '\n// Extracted inline styles\n' + sassContent, 'utf8');

console.log('Wrote', outFile, 'and appended styles to', sassFile);
