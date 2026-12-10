import re
from pathlib import Path

p = Path(r"d:\MyWrongfulConviction.com\wrongfulssriconvictions\src\app\ssris-illegal\ssris-illegal.component.html")
text = p.read_text(encoding='utf-8')

ol_start = text.find('<ol start=1')
if ol_start == -1:
    print('No <ol start=1 found; aborting')
    raise SystemExit(1)

ol_end = text.find('</ol>', ol_start)
if ol_end == -1:
    print('No closing </ol> found; aborting')
    raise SystemExit(1)

ol_end += len('</ol>')
ol_text = text[ol_start:ol_end]

# Find all <li ...>...</li> segments
li_pattern = re.compile(r'(<li\b.*?>.*?</li>)', re.S)
matches = list(li_pattern.finditer(ol_text))
if not matches:
    print('No <li> items found in ol; aborting')
    raise SystemExit(1)

new_ol = ol_text
offset = 0
for m in matches:
    li = m.group(1)
    open_a = li.count('<a ')
    close_a = li.count('</a>')
    if open_a > close_a:
        diff = open_a - close_a
        # insert the missing closing tags before the final </li>
        li_fixed = li.replace('</li>', ('</a>' * diff) + '</li>', 1)
        start = m.start(1) + offset
        end = m.end(1) + offset
        new_ol = new_ol[:start] + li_fixed + new_ol[end:]
        offset += len(li_fixed) - len(li)

# Replace the ol block in the original text
new_text = text[:ol_start] + new_ol + text[ol_end:]

backup = p.with_suffix('.bak.html')
backup.write_text(text, encoding='utf-8')
print(f'Backup written to {backup}')

p.write_text(new_text, encoding='utf-8')
print('WROTE', p)
