import re, pathlib
p = pathlib.Path('src/app/ssris-illegal/ssris-illegal.component.html')
if not p.exists():
    print('MISSING', p)
    raise SystemExit(1)
s = p.read_text(encoding='utf-8')
# Remove WordSection divs and empty anchors
s = re.sub(r'(?is)<div[^>]*class=["\']?WordSection\d+[^>]*>','', s)
s = re.sub(r'(?is)</div>\s*','', s)
# Remove name/id anchors like <a name=...> or <a\s+name=...>text</a>
s = re.sub(r'(?is)<a[^>]*name=["\']?[^"\'> ]+["\']?[^>]*>','', s)
s = re.sub(r'(?is)</a>','', s)
# Remove stray MSO bracketed citations like 
s = re.sub(r'【[^】]*】', '', s)
# Replace repeated bracket refs like [57][58] -> [57], [58]
s = re.sub(r'\[(\d+)\](?:\[(\d+)\])+', lambda m: ', '.join(['['+g+']' for g in re.findall(r'\d+', m.group(0))]), s)
# Remove file:// links
s = re.sub(r'(?is)href=("|\')file:[^"\']*("|\')', '', s)
# Trim excessive whitespace
s = re.sub(r'\n\s+','\n', s)
s = re.sub(r'\s{3,}',' ', s)
# Ensure article wrapper present
if not s.strip().startswith('<article'):
    s = '<article class="ssris-article">\n' + s + '\n</article>'

p.write_text(s, encoding='utf-8')
print('CLEANED', p)
