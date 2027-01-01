#!/usr/bin/env python3
"""check-skill-links.py <skill folder>: relative links of a skill work, and catalog and playbook know each other.

Each feature of the catalog names the playbook scenario that tries it, or says
"No scenario: <reason>". Each scenario stands in at least one feature.
"""
import os, re, sys

if len(sys.argv) != 2:
    print('usage: check-skill-links.py <skill folder>', file=sys.stderr)
    sys.exit(2)
root = sys.argv[1].rstrip('/')
if not os.path.isdir(root):
    print(f'ERROR: no such skill folder: {root}', file=sys.stderr)
    sys.exit(2)
bad = []
LINK = re.compile(r'(?<!!)\[[^\]]*\]\(([^)\s]+)\)')


def text(path):
    # Links inside code are examples for a reader and lead nowhere on purpose.
    raw = open(path, encoding='utf-8').read()
    return re.sub(r'`[^`\n]*`', '', re.sub(r'^(```|~~~).*?^\1', '', raw, flags=re.S | re.M))


for folder, dirs, files in os.walk(root):
    for name in files:
        if not name.endswith('.md'):
            continue
        path = os.path.join(folder, name)
        for target in LINK.findall(text(path)):
            if re.match(r'[a-z][a-z0-9+.-]*:|#', target):
                continue
            if not os.path.exists(os.path.join(folder, target.split('#')[0])):
                bad.append(f'{path}: dead link {target}')


def leaves(part):
    # z_benchmark holds the reports of past runs, never scenarios.
    top = os.path.join(root, part)
    return sorted(os.path.realpath(os.path.join(f, n)) for f, _, ns in os.walk(top) if f != top and 'z_benchmark' not in f.split(os.sep) for n in ns if n.endswith('.md'))


def catalog_files():
    # The index feature-catalog.md stands in references/feature-catalog/ with its category files beside it.
    ref = os.path.join(root, 'references', 'feature-catalog')
    if not os.path.isdir(ref):
        return []
    return sorted(os.path.realpath(os.path.join(ref, n)) for n in os.listdir(ref)
                  if n.endswith('.md') and n != 'feature-catalog.md')


def feature_sections(path):
    # A feature is an H2 heading with its sections below it in a category file.
    # When a file holds no H2 headings, its H3 headings are the features.
    raw = text(path)
    lines = raw.split('\n')
    has_h2 = any(re.match(r'^##\s+', line) for line in lines)
    pattern = r'^##\s+(.+?)\s*$' if has_h2 else r'^###\s+(.+?)\s*$'
    sections = []
    current = None
    for line in lines:
        m = re.match(pattern, line)
        if m:
            if current is not None:
                sections.append(current)
            current = {'heading': m.group(1), 'body': []}
        elif current is not None:
            current['body'].append(line)
    if current is not None:
        sections.append(current)
    return sections


scenarios, tried = leaves('manual-testing-playbook'), set()
cat_files = catalog_files()
for path in cat_files:
    for section in feature_sections(path):
        body = '\n'.join(section['body'])
        hits = {os.path.realpath(os.path.join(os.path.dirname(path), t.split('#')[0])) for t in LINK.findall(body)} & set(scenarios)
        tried |= hits
        if not hits and not re.search(r'No scenario: \S', body):
            bad.append(f'{os.path.relpath(path)}: feature "{section["heading"]}" names no scenario and no reason')
# An empty package has the right form and says nothing, so the form checks let it pass.
if os.path.isfile(os.path.join(root, 'references', 'feature-catalog', 'feature-catalog.md')) and not cat_files:
    bad.append('the catalog holds no feature')
if os.path.isfile(os.path.join(root, 'manual-testing-playbook', 'manual-testing-playbook.md')) and not scenarios:
    bad.append('the playbook holds no scenario')
if cat_files:
    bad += [f'{os.path.relpath(p)}: no feature of the catalog names this scenario' for p in scenarios if p not in tried]
print('\n'.join(bad) or f'links and coverage: ok, {len(scenarios)} scenarios')
sys.exit(bool(bad))
