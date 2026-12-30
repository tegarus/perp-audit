import re, glob, sys

pats = ['switchBrand', 'changeBrand', 'activeBrand', 'setBrand', 'X-Brand', 'switchAccount',
        'activeAccount', 'currentBrand', 'brandId=', 'brandID=']

for f in sorted(glob.glob('pfsa/*.js') + glob.glob('js/*.js')):
    s = open(f, encoding='utf-8', errors='replace').read()
    hits = [p for p in pats if p in s]
    if hits:
        print(f.split('/')[-1][:26], '->', ', '.join(hits))

print('--- how brandId is used in requests ---')
for f in sorted(glob.glob('pfsa/*.js')):
    s = open(f, encoding='utf-8', errors='replace').read()
    for m in re.finditer(r'brandId', s):
        seg = s[max(0, m.start() - 90):m.start() + 90].replace('\n', ' ')
        print(seg)
        break
