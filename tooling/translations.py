"""Export translator kits and import human-authored translations using only the standard library."""
import argparse
import csv
import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ['key', 'English text', 'context', 'max length', 'placeholders', 'translation']
TOKEN = re.compile(r'{(\w+)}')
CODE = re.compile(r'\b[a-z_]+\(\)')

def load_json(path):
    return json.loads(path.read_text(encoding='utf-8'))

def atomic(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=path.parent, delete=False) as stream:
        stream.write(text)
    Path(stream.name).replace(path)

def export():
    inventory = json.loads(subprocess.check_output(['node', 'scripts/translation-inventory.mjs'], cwd=ROOT/'apps/game'))
    for lang in ['en','xh','af']:
        table = {} if lang == 'en' else load_json(ROOT/f'apps/game/src/i18n/locales/{lang}.json')
        dst = ROOT/f'docs/translation/{lang}.csv'
        dst.parent.mkdir(parents=True, exist_ok=True)
        with dst.open('w', newline='', encoding='utf-8') as stream:
            out = csv.writer(stream,lineterminator='\n')
            out.writerow(FIELDS)
            for row in inventory:
                key, text, context = row['key'], row['text'], row['context']
                out.writerow([key,text,context,max(32,len(text)*2),', '.join(sorted(set(TOKEN.findall(text)))),text if lang=='en' else table.get(text,'')])

def load_rows(path):
    with path.open(encoding='utf-8-sig',newline='') as stream:
        data = csv.DictReader(stream)
        if data.fieldnames != FIELDS:
            raise ValueError('Unexpected CSV columns')
        return list(data)

def apply(lang, path, output):
    master = {row['key']:row for row in load_rows(ROOT/'docs/translation/en.csv')}
    table_path=output/'locales'/f'{lang}.json'
    table = load_json(table_path) if table_path.exists() else {}
    seen=set()
    for row in load_rows(path):
        k, translated = row['key'],row['translation']
        base = master.get(k)
        if not base or k in seen or any(row[f]!=base[f] for f in FIELDS[:-1]):
            raise ValueError(f'Unknown, duplicate or stale row: {k}')
        seen.add(k)
        english=base['English text']
        if not translated.strip():
            table.pop(english,None)
            continue
        if sorted(TOKEN.findall(translated))!=sorted(TOKEN.findall(english)):
            raise ValueError(f'Placeholder mismatch in {k}')
        if sorted(CODE.findall(translated))!=sorted(CODE.findall(english)):
            raise ValueError(f'Python command changed in {k}')
        if len(translated)>int(base['max length']):
            raise ValueError(f'Maximum length exceeded in {k}')
        table[english]=translated
    coverage={'en':100}
    valid={row['English text'] for row in master.values()}
    table={k:v for k,v in table.items() if k in valid}
    for language in ['af','xh']:
        p=output/'locales'/f'{language}.json'
        values=table if lang==language else (load_json(p) if p.exists() else {})
        coverage[language]=int(len(valid.intersection(values))*10000/len(valid))/100
    atomic(table_path,json.dumps(table,ensure_ascii=False,indent=2)+'\n')
    atomic(output/'coverage.json',json.dumps(coverage,ensure_ascii=False,indent=2)+'\n')

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    subs=parser.add_subparsers(dest='action',required=True)
    subs.add_parser('export')
    imp=subs.add_parser('import')
    imp.add_argument('language',choices=['af','xh'])
    imp.add_argument('csv',type=Path)
    imp.add_argument('--output',type=Path,default=ROOT/'apps/game/src/i18n')
    args=parser.parse_args()
    if args.action=='export': export()
    else:
        try: apply(args.language,args.csv,args.output)
        except ValueError as exc: parser.exit(1,str(exc)+'\n')
