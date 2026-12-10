import re, html, pathlib, sys

src = pathlib.Path('src/app/ssris-illegal/ssris-source.htm')
out = pathlib.Path('src/app/ssris-illegal/ssris-illegal.component.html')

if not src.exists():
    print('SOURCE MISSING', src)
    sys.exit(1)

# Read with cp1252 (windows-1252) to preserve characters from Word
txt = src.read_text(encoding='cp1252', errors='replace')

# Extract body content if present
m = re.search(r'(?is)<body[^>]*>(.*)</body>', txt)
text = m.group(1) if m else txt

# Remove comments, head, style blocks
text = re.sub(r'(?is)<!--.*?-->', '', text)
text = re.sub(r'(?is)<head[^>]*>.*?</head>', '', text)
text = re.sub(r'(?is)<style[^>]*>.*?</style>', '', text)

# Remove XML declarations and Office namespaced tags
text = re.sub(r'(?is)<\?xml[^>]*>', '', text)
text = re.sub(r'(?is)<[/]?(?:o:|v:|w:)[^>]*>', '', text)

# Strip common attributes we don't want to keep
text = re.sub(r"\s(?:class|style|lang|width|height|align|valign|id|name|data-[^=]*)=(\"[^\"]*\"|\'[^']*\')", '', text, flags=re.I)

# Remove span and font tags but keep inner text
text = re.sub(r'(?is)</?(?:span|font)[^>]*>', '', text)

# Unescape HTML entities
text = html.unescape(text)

# Normalize paragraph tags
text = re.sub(r'(?is)<p[^>]*>', '<p>', text)
text = re.sub(r'(?is)</p>\s*<p>', '</p>\n<p>', text)

# Convert simple Word bullets (lines starting with bullet chars) into <ul><li>
lines = text.splitlines()
new_lines = []
in_ul = False
for ln in lines:
    s = ln.strip()
    m = re.match(r'^[\u2022\u2023\u25E6\u00B7\*\-]\s*(.*)', s)
    if m:
        if not in_ul:
            new_lines.append('<ul>')
            in_ul = True
        new_lines.append('<li>' + m.group(1).strip() + '</li>')
    else:
        if in_ul:
            new_lines.append('</ul>')
            in_ul = False
        new_lines.append(ln)
if in_ul:
    new_lines.append('</ul>')
text = '\n'.join(new_lines)

# Collapse multiple spaces and trim
text = re.sub(r'\s{2,}', ' ', text)
text = text.strip()

# Wrap in article container
clean = '<article class="ssris-article">\n' + text + '\n</article>\n'

# Minor cleanup: replace sequences of bracketed refs like [57][58] with [57], [58]
clean = re.sub(r'\[(\d+)\](?:\[(\d+)\])+', lambda m: ', '.join(['['+g+']' for g in re.findall(r'\d+', m.group(0))]), clean)

out.write_text(clean, encoding='utf-8')
print('WROTE', out)
