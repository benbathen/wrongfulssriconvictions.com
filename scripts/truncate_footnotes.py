from pathlib import Path
p = Path(r"d:\MyWrongfulConviction.com\wrongfulssriconvictions\src\app\ssris-illegal\ssris-illegal.component.html")
text = p.read_text(encoding='utf-8')
marker = '<p><b>Footnotes:</b></p>'
idx = text.find(marker)
if idx == -1:
    print('Marker not found; aborting')
    raise SystemExit(1)
prefix = text[:idx]
replacement = marker + '\n<div [innerHTML]="ssrisFootnotes"></div>\n</article>'
new_text = prefix + replacement
backup = p.with_suffix('.pretruncate.bak.html')
backup.write_text(text, encoding='utf-8')
print('Backup written to', backup)
p.write_text(new_text, encoding='utf-8')
print('Truncated and inserted innerHTML placeholder')
