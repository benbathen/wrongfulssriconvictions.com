const fs = require('fs');
const path = require('path');
const file = path.resolve(__dirname, '..', 'src', 'app', 'judicial-misconduct', 'judicial-misconduct.component.html');
const text = fs.readFileSync(file, 'utf8');
const lines = text.split(/\r?\n/);
const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
const stack = [];
const issues = [];
for (let i=0;i<lines.length;i++){
  const line = lines[i];
  const re = /<\/?\s*([a-zA-Z0-9:-]+)([^>]*)>/g;
  let m;
  while((m=re.exec(line))!==null){
    const full = m[0];
    const tag = m[1].toLowerCase();
    const isClosing = full.startsWith('</');
    const isComment = tag.startsWith('!') || full.startsWith('<!--');
    if(isComment) continue;
    if(voidTags.has(tag)) continue;
    if(!isClosing){
      // opening
      stack.push({tag, line: i+1});
    } else {
      // closing
      if(stack.length===0){
        issues.push({type:'extra-closing',tag, line: i+1});
      } else {
        const top = stack[stack.length-1];
        if(top.tag===tag){
          stack.pop();
        } else {
          // try to find matching tag deeper in stack
          let idx = -1;
          for(let j=stack.length-1;j>=0;j--){ if(stack[j].tag===tag){ idx=j; break }}
          if(idx===-1){
            issues.push({type:'mismatched-closing',tag, line: i+1, expected: top.tag});
          } else {
            // pop everything above idx as unclosed
            for(let k=stack.length-1;k>idx;k--){
              issues.push({type:'unclosed-opening',tag:stack[k].tag, line:stack[k].line});
            }
            stack.length = idx; // remove up to idx
            // pop the matching opening
            stack.pop();
          }
        }
      }
    }
  }
}
// remaining openings are unclosed
for(const s of stack) issues.push({type:'unclosed-opening', tag:s.tag, line:s.line});
if(issues.length===0) console.log('No issues found');
else {
  console.log('Found issues:');
  for(const it of issues) console.log(JSON.stringify(it));
}
