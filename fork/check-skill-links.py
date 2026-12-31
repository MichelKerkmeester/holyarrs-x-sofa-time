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
    top = os.path.join(root, part)
    return sorted(os.path.realpath(os.path.join(f, n)) for f, _, ns in os.walk(top) if f != top for n in ns if n.endswith('.md'))


scenarios, tried = leaves('manual-testing-playbook'), set()
for path in leaves('feature-catalog'):
    raw = text(path)
    hits = {os.path.realpath(os.path.join(os.path.dirname(path), t.split('#')[0])) for t in LINK.findall(raw)} & set(scenarios)
    tried |= hits
    if not hits and not re.search(r'No scenario: \S', raw):
        bad.append(f'{os.path.relpath(path)}: names no scenario and no reason')
# An empty package has the right form and says nothing, so the form checks let it pass.
if os.path.isfile(os.path.join(root, 'feature-catalog', 'feature-catalog.md')) and not leaves('feature-catalog'):
    bad.append('the catalog holds no feature')
if os.path.isfile(os.path.join(root, 'manual-testing-playbook', 'manual-testing-playbook.md')) and not scenarios:
    bad.append('the playbook holds no scenario')
if os.path.isdir(os.path.join(root, 'feature-catalog')):
    bad += [f'{os.path.relpath(p)}: no feature of the catalog names this scenario' for p in scenarios if p not in tried]
print('\n'.join(bad) or f'links and coverage: ok, {len(scenarios)} scenarios')
sys.exit(bool(bad))
