"""Export translator kits and import human-authored translations using only the standard library."""
import argparse
import csv
import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ['key', 'priority', 'English text', 'context', 'max length', 'placeholders', 'translation']
TOKEN = re.compile(r'{(\w+)}')
CODE = re.compile(r'for \w+ in range\((?:\d+|\{\w+\})\):|\b[a-z_]+\((?:\d+)?\)')

def load_json(path):
    return json.loads(path.read_text(encoding='utf-8'))

def atomic(path, text):
    if path.exists() and path.read_text(encoding='utf-8') == text:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=path.parent, delete=False) as stream:
        stream.write(text)
    Path(stream.name).replace(path)

def coverage_for(priorities, tables, canyon_texts, grove_texts):
    coverage = {}
    for lang in ['en', 'xh', 'af']:
        coverage[lang] = {}
        for priority in ['P1', 'P2', 'P3']:
            texts = {text for text, group in priorities.items() if group == priority}
            count = len(texts) if lang == 'en' else len(texts.intersection(tables[lang]))
            percent = 10000 * count // len(texts) if texts else 10000
            coverage[lang][priority] = percent // 100 if percent % 100 == 0 else percent / 100
        coverage[lang]['Grove'] = 100 if lang=='en' or grove_texts.issubset(tables[lang]) else 0
        coverage[lang]['Canyon'] = 100 if lang == 'en' or canyon_texts.issubset(tables[lang]) else 0
    return coverage

def grove_message(key):
    return not re.match(r'^(factory-|ui\.Factory\.|concept\.function|reflection\.3\.|brain\.3\.3|editor\.(name|taken|recursion|unknown|slot|number)$|ui\.Quiz\.(routine|slot|every|first$|last$))',key)

def canyon_message(key):
    return grove_message(key) and not re.match(r'^(factory-|ui\.Factory\.|editor\.(name|taken|recursion|unknown)$|grove-|ui\.Menu\.grove$|ui\.Grove\.|ui\.Play\.(both|worlds)$|concept\.(condition|loop\.while)|reflection\.2\.|brain\.2\.3|editor\.conditionDepth|story\.bugInstructions\.(sensor|negation|branches|whileStop))', key)

def save_coverage(path, coverage):
    rows = [f'  "{lang}": {{ ' + json.dumps(values)[1:-1] + ' }' for lang, values in coverage.items()]
    atomic(path, '{\n' + ',\n'.join(rows) + '\n}\n')

def export():
    inventory = json.loads(subprocess.check_output(['node', 'scripts/translation-inventory.mjs'], cwd=ROOT/'apps/game'))
    directory = ROOT/'apps/game/src/i18n'
    tables = {lang: load_json(directory/'locales'/f'{lang}.json') for lang in ['xh','af']}
    valid = {row['text']:row['priority'] for row in inventory}
    coverage = coverage_for(valid, tables, {r['text'] for r in inventory if r['priority']=='P2' and canyon_message(r['key'])}, {r['text'] for r in inventory if r['priority']=='P2' and grove_message(r['key'])})
    save_coverage(directory/'coverage.json', coverage)
    for lang in ['en','xh','af']:
        table = tables.get(lang, {})
        dst = ROOT/f'docs/translation/{lang}.csv'
        dst.parent.mkdir(parents=True, exist_ok=True)
        with dst.open('w', newline='', encoding='utf-8') as stream:
            out = csv.writer(stream,lineterminator='\n',quoting=csv.QUOTE_ALL)
            out.writerow(FIELDS)
            for row in inventory:
                key, text, context = row['key'], row['text'], row['context']
                out.writerow([key,row['priority'],text,context,max(32,len(text)*2),', '.join(sorted(set(TOKEN.findall(text)))),text if lang=='en' else table.get(text,'')])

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
    tables={}
    valid={row['English text']:row['priority'] for row in master.values()}
    table={k:v for k,v in table.items() if k in valid}
    for language in ['af','xh']:
        p=output/'locales'/f'{language}.json'
        values=table if lang==language else (load_json(p) if p.exists() else {})
        tables[language]=values
    coverage=coverage_for(valid, tables, {r['English text'] for r in master.values() if r['priority']=='P2' and canyon_message(r['key'])}, {r['English text'] for r in master.values() if r['priority']=='P2' and grove_message(r['key'])})
    atomic(table_path,json.dumps(table,ensure_ascii=False,indent=2)+'\n')
    save_coverage(output/'coverage.json', coverage)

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
