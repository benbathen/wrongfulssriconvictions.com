const fs = require('fs');
const path = require('path');

const file = path.resolve(__dirname, '../src/app/judicial-misconduct/judicial-misconduct.component.html');
const html = fs.readFileSync(file, 'utf8');

const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);

const tagRegex = /<!--([\s\S]*?)-->|<(\/)?([a-zA-Z0-9\-:_]+)([^>]*)>/g;
let match;
const stack = [];
let line = 1;
const lines = html.split(/\n/);
let debugCount = 0;

function getLineCol(index){
  const upto = html.slice(0,index);
  const l = upto.split(/\n/).length;
  const c = index - upto.lastIndexOf('\n');
  return {line: l, col: c};
}

while((match = tagRegex.exec(html))){
  const full = match[0];
  const isComment = full.startsWith('<!--');
  if(isComment) continue;
  const closing = !!match[1] || !!match[2];
  const closingTag = (match[3] || '').toLowerCase();
  const tagName = (match[3] || '').toLowerCase();
  const rest = match[4] || '';
  const selfClosing = /\/$/.test(rest) || voidTags.has(tagName);
  const pos = getLineCol(match.index);

  if(debugCount < 60){ console.log(`#${debugCount} @${pos.line}:${pos.col} =>`, full.replace(/\n/g,' ')); }
  debugCount++;

  if(closing){
    // closing tag
    if(stack.length === 0){
      console.log(`Unexpected closing tag </${closingTag}> at ${pos.line}:${pos.col} - stack empty`);
      console.log('Matched token:', full);
      console.log('Context:', html.slice(Math.max(0, match.index-60), match.index+60));
      console.log('match.index=', match.index);
      process.exit(0);
    }
    const top = stack[stack.length-1];
    if(top.tag === closingTag){
      stack.pop();
      continue;
    } else {
      console.log(`Mismatched closing tag </${closingTag}> at ${pos.line}:${pos.col}. Expected </${top.tag}> from ${top.line}:${top.col}`);
      console.log('Matched token:', full);
      console.log('Context:', html.slice(Math.max(0, match.index-120), match.index+120));
      console.log('match.index=', match.index);
      console.log('Current stack (top -> bottom):', stack.map(s=>s.tag).reverse().join(' > '));
      process.exit(0);
    }
  } else if(!selfClosing){
    stack.push({tag: tagName, line: pos.line, col: pos.col});
  }
}

if(stack.length>0){
  console.log('Unclosed tags at end of file. Top of stack:', stack[stack.length-1]);
  console.log('Remaining stack (top -> bottom):', stack.map(s=>s.tag).reverse().join(' > '));
} else {
  console.log('No mismatched tags found.');
}
