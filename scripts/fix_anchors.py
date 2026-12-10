from html.parser import HTMLParser
import pathlib, re, sys
p = pathlib.Path('src/app/ssris-illegal/ssris-illegal.component.html')
s = p.read_text(encoding='utf-8')
# locate footnotes ol start
m = re.search(r'(?is)<ol[^>]*>', s)
if m:
    split_at = m.start()
else:
    split_at = len(s)
head = s[:split_at]
foot = s[split_at:]

class Cleaner(HTMLParser):
    def __init__(self):
        super().__init__()
        self.out = []
        self.keep_stack = []
    def handle_starttag(self, tag, attrs):
        if tag.lower() == 'a':
            ad = dict(attrs)
            cls = ad.get('class','')
            href = ad.get('href','')
            # Keep anchor only if it's a footnote ref/back or an internal anchor
            if 'fn-ref' in cls or 'fn-back' in cls or href.startswith('#fn') or href.startswith('#ref'):
                # preserve tag
                attr_text = ' '.join(f'{k}="{v}"' for k,v in attrs)
                self.out.append(f'<a {attr_text}>')
                self.keep_stack.append(True)
            else:
                # do not emit tag, but mark not kept
                self.keep_stack.append(False)
        else:
            # emit other tags as-is
            attr_text = ' '.join(f'{k}="{v}"' for k,v in attrs) if attrs else ''
            if attr_text:
                self.out.append(f'<{tag} {attr_text}>')
            else:
                self.out.append(f'<{tag}>')
    def handle_endtag(self, tag):
        if tag.lower() == 'a':
            if not self.keep_stack:
                return
            kept = self.keep_stack.pop()
            if kept:
                self.out.append('</a>')
        else:
            self.out.append(f'</{tag}>')
    def handle_data(self, data):
        self.out.append(data)
    def handle_entityref(self, name):
        self.out.append(f'&{name};')
    def handle_charref(self, name):
        self.out.append(f'&#{name};')

cleaner = Cleaner()
cleaner.feed(head)
new_head = ''.join(cleaner.out)
# Also remove any dangling empty anchor-only tags in head
new_head = re.sub(r'<a\s*>\s*</a>','', new_head)
new_doc = new_head + foot
p.write_text(new_doc, encoding='utf-8')
print('FIXED', p)
