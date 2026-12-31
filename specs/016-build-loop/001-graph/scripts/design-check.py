#!/usr/bin/env python3
"""Checks the mockups of one feature round. Run it from the root of the repository.

  design-check.py list <round>    names the phases of the round that change a screen
  design-check.py ready <round>   passes when each of them has a proposal with every picture on disk
  design-check.py yes <round>     passes when the owner approved the newest version of every proposal

  design-check.py digest <id>     prints the digest of the pictures of a proposal

design/proposals.json: [{"id", "phase": "008/007", "title", "version": 1, "digest", "pictures": ["design/008-007/list-phone-light.png", ...]}]
Every proposal has pictures with phone-light, phone-dark, desktop-light and desktop-dark in the file name.
design/decisions.json: {"<id>": {"state": "approved" or "declined", "version": 1, "digest", "note": "", "at": "<time>"}},
copied from the data of the live artifact. Only the owner answers there. The digest ties the answer to the
pictures the owner saw. The script cannot see the artifact itself.
"""
import glob, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(name, empty):
    path = os.path.join(HERE, 'design', name)
    return json.load(open(path, encoding='utf-8')) if os.path.exists(path) else empty


def screens(round_):
    """The phases between the design row and the stop of the round whose files change what people see."""
    rows = re.findall(r'^\| ([a-z0-9-]+) \|', open(os.path.join(HERE, 'loop.md'), encoding='utf-8').read(), re.M)
    start, end = f'mockups-{round_}', f'owner-{round_}'
    if start not in rows or end not in rows:
        sys.exit(f'no round {round_} in loop.md')
    out = []
    for row in rows[rows.index(start):rows.index(end)]:
        m = re.fullmatch(r'(\d{3})-(\d{3})-(.+)', row)
        if not m:
            continue
        phases = json.load(open(glob.glob(f'specs/{m[1]}-*/phases.json')[0], encoding='utf-8'))
        files = next(p['files'] for p in phases if p['slug'] == m[3])
        if any(re.match(r'app/frontend/src/\S+\.svelte(?![\w.])', f) for f in files):
            out.append(f'{m[1]}/{m[2]}')
    return out


def digest(p):
    """Checks the pictures of a proposal and gives one digest over them."""
    design, total = os.path.realpath(os.path.join(HERE, 'design')), hashlib.sha256()
    for name in sorted(set(p['pictures'])):
        path = os.path.realpath(os.path.join(HERE, name))
        if not path.startswith(design + os.sep) or not os.path.isfile(path) or not os.path.getsize(path):
            sys.exit(f"{p['id']}: {name} is no picture in design/")
        total.update(name.encode() + b'\0' + hashlib.sha256(open(path, 'rb').read()).digest())
    for kind in ('phone-light', 'phone-dark', 'desktop-light', 'desktop-dark'):
        if not any(kind in os.path.basename(name) for name in p['pictures']):
            sys.exit(f"{p['id']}: no picture for {kind}")
    return total.hexdigest()[:16]


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ('list', 'ready', 'yes', 'digest'):
        sys.exit(__doc__)
    proposals = load('proposals.json', [])
    if sys.argv[1] == 'digest':
        hit = [p for p in proposals if p['id'] == sys.argv[2]]
        sys.exit(f'no single proposal {sys.argv[2]}') if len(hit) != 1 else print(digest(hit[0]))
        return
    need = screens(sys.argv[2])
    if not need:
        sys.exit(f'no phase with a screen in round {sys.argv[2]}')
    if sys.argv[1] == 'list':
        print('\n'.join(need))
        return
    mine = [p for p in proposals if p['phase'] in need]
    missing = sorted(set(need) - {p['phase'] for p in mine})
    if missing:
        sys.exit('no mockup for ' + ', '.join(missing))
    if len({p['id'] for p in mine}) != len(mine):
        sys.exit('two proposals have the same id')
    for p in mine:
        if p.get('digest') != digest(p):
            sys.exit(f"{p['id']}: the pictures changed, give it a new version and digest")
    if sys.argv[1] == 'yes':
        said = load('decisions.json', {})
        same = lambda p, d: d.get('state') == 'approved' and d.get('version') == p['version'] and d.get('digest') == p['digest']
        waiting = [p['id'] for p in mine if not same(p, said.get(p['id'], {}))]
        if waiting:
            sys.exit('not approved in the newest version: ' + ', '.join(waiting))
    print(f'{len(mine)} proposals for {len(need)} phases')


if __name__ == '__main__':
    main()
