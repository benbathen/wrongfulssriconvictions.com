const fs = require('fs');
const path = require('path');

const updated = path.join(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.updated.html');
const target = path.join(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.html');
const sass = path.join(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.sass');

let html = fs.readFileSync(updated, 'utf8');

// Fix missing spaces before class attributes like lang="en"class="..." -> lang="en" class="..."
html = html.replace(/"class="/g, '" class="');
// Fix tags like <h3class=" -> <h3 class="
html = html.replace(/<([a-zA-Z0-9\-]+)class="/g, '<$1 class="');
// Fix occurrences where attributes ended without space before class
html = html.replace(/([\"\w\)\>])class="/g, '$1 class="');

// write cleaned HTML to target (overwrite)
fs.writeFileSync(target, html, 'utf8');
console.log('Wrote cleaned component HTML to', target);

// Now fix SASS: remove trailing semicolons from property lines
let sassText = fs.readFileSync(sass, 'utf8');
let fixed = sassText.split('\n').map(line => {
  // If line contains a colon and ends with semicolon, remove trailing semicolon
  if (/:\s*[^;]+;\s*$/.test(line)) {
    return line.replace(/;\s*$/, '');
  }
  // If line ends with ';' and is just a semicolon, remove
  if (/;\s*$/.test(line) && !/:/.test(line)) return line.replace(/;\s*$/, '');
  return line;
}).join('\n');

fs.writeFileSync(sass, fixed, 'utf8');
console.log('Fixed SASS and wrote to', sass);
