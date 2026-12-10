import re, pathlib
p = pathlib.Path('src/app/ssris-illegal/ssris-illegal.component.html')
s = p.read_text(encoding='utf-8')
# Find start of footnotes ol
ol_match = re.search(r'(?is)<ol[^>]*>.*?</ol>', s)
if not ol_match:
    print('No <ol> found; aborting')
    raise SystemExit(1)
ol = ol_match.group(0)
head = s[:ol_match.start()]
foot = s[ol_match.start():]

# Convert bracket refs [12] in head to superscript links
# Also handle occurrences like <a href="...">[12]</a> by replacing the whole anchor
# Remove surrounding <a ...> if it's solely the bracket number
head = re.sub(r'(?is)<a[^>]*>\s*\[(\d+)\]\s*</a>', r'<sup><a class="fn-ref" href="#fn\1" id="ref\1">\1</a></sup>', head)
head = re.sub(r'(?<!\w)\[(\d+)\](?!\w)', r'<sup><a class="fn-ref" href="#fn\1" id="ref\1">\1</a></sup>', head)

# Process the ol block: add id to each li and backlink
# Extract inner li blocks
li_matches = list(re.finditer(r'(?is)(<li[^>]*>)(.*?)(</li>)', ol))
if not li_matches:
    print('No <li> entries found in footnotes; aborting')
    raise SystemExit(1)
new_lis = []
for i, m in enumerate(li_matches, start=1):
    open_tag = m.group(1)
    inner = m.group(2).strip()
    close_tag = m.group(3)
    # Ensure the open_tag contains id attribute; if not, add id
    if 'id=' in open_tag:
        new_open = open_tag
    else:
        # Insert id before closing >
        new_open = open_tag[:-1] + f' id="fn{i}">'
    # Append backlink
    backlink = f' <a class="fn-back" href="#ref{i}">↩</a>'
    new_li = new_open + inner + backlink + close_tag
    new_lis.append(new_li)
# Build new ol by replacing the li blocks
new_ol = re.sub(r'(?is)(<li[^>]*>).*?(</li>)', lambda mm: new_lis.pop(0), ol)

# Reconstruct document
new_doc = head + new_ol + s[ol_match.end():]

p.write_text(new_doc, encoding='utf-8')
print('UPDATED', p)
