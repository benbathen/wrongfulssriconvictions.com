from pathlib import Path
files=[r'd:\MyWrongfulConviction.com\wrongfulssriconvictions\src\press_releases\disbar_cherie_somreville.eml',
       r'd:\MyWrongfulConviction.com\wrongfulssriconvictions\src\press_releases\disbar_joel_madero.eml']
# quoted-printable block to insert (already QP-friendly with =3D and =0A markers)
block = ('=0A=0A<div style=3D"margin:10px 0 18px 0; padding:10px; background:#f6f6f8; border:1px solid #e1e1e6; border-radius:6px;">=0A'
         '  <h4 style=3D"margin:0 0 8px 0; font-size:15px; color:#6a0036;">Prosecutors who responded "No" to the question "Was Benjamin Bathen Guilty of Three Counts of PC 422?"</h4>=0A'
         '  <div style=3D"column-count:3; column-gap:12px; font-size:13px; color:#333; max-height:120px; overflow:auto;">=0A'
         '    Allison Matthews=0A    =0A    Ana Desantiago=0A    =0A    Anthony Johnson=0A    =0A    Brendan Mchugh=0A    =0A    Cally Bright=0A    =0A    Cameron Celeste=0A    =0A    Casru=0A    =0A    Cherie Somerville=0A    =0A    Communitygrant=0A    =0A    Ctooth=0A    =0A    Daexecutivesecretary=0A    =0A    Donald Holmes=0A    =0A    Fanny Yu=0A    =0A    Felix Salazar=0A    =0A    Hatecrimes=0A    =0A    James Hoefer=0A    =0A    James Kelly=0A    =0A    Jihan Yacoub=0A    =0A    James Joel Madero=0A    =0A    Jorge Duran=0A    =0A    Keith Lollis=0A    =0A    Lisa Weinreb=0A    =0A    Lisbet Perez=0A    =0A    Marco Mercado=0A    =0A    Mark Amador=0A    =0A    Marla Kingkade=0A    =0A    Matthew Williams=0A    =0A    Mel Sosa=0A    =0A    Melvin Cuellar=0A    =0A    Michael Ancheta=0A    =0A    Michael Runyon=0A    =0A    Monique Myers=0A    =0A    Publicaffairs=0A    =0A    Rachel Solov=0A    =0A    Realestatefraudcomplaints=0A    =0A    Reform=0A    =0A    Richard King=0A    =0A    Robert Eacret=0A    =0A    Sdconnect=0A    =0A    Shane Lynn=0A    =0A    Ted Fiorito=0A    =0A    Terra Marroquin=0A    =0A    Tom Manning=0A    =0A    Tracy Prior=0A    =0A    Trisha Amador=0A    =0A    Wendy Patrick=0A  </div>=0A</div>=0A')

for p in files:
    path = Path(p)
    s = path.read_text(encoding='latin-1')
    marker = 'These screenshots are reproduced below for ease of reference:'
    i = s.find(marker)
    if i==-1:
        print(p, 'marker not found')
        continue
    # find insertion point after marker line end (look for "=0A</p>" after marker)
    j = s.find('=0A</p>', i)
    if j==-1:
        print(p, 'end paragraph not found; inserting after marker')
        insert_at = i + len(marker)
    else:
        insert_at = j + len('=0A</p>')
    new = s[:insert_at] + block + s[insert_at:]
    path.write_text(new, encoding='latin-1')
    print('Updated', p)
