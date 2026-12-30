#!/usr/bin/env python3
"""Checks one build phase against the criteria of its goal.md. Run it from the root of the repository.

  verify-phase.py --before <topic>/<phase>   before the build: runs every criterion once and stores the result
  verify-phase.py --run <topic>/<phase>      after the build: runs every criterion and stores a receipt
  verify-phase.py <topic>/<phase>            for the loop: passes when the receipt is complete, green and still fits the files

The loop gives a check 120 seconds, and some tests take longer. So --run does the work and the loop reads its receipt.
A receipt counts only when at least one criterion failed before the build and nothing changed since.
With only a topic number, such as 006, it does the same for the goal of the whole topic, without the run before the build.
"""
import glob, hashlib, json, os, re, signal, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
STORE = os.path.join(os.path.dirname(HERE), 'receipts')
LIMIT = 1800


def phase_dir(key):
    topic, _, phase = key.partition('/')
    if not phase:
        hit = glob.glob(f'specs/{topic}-*') if re.fullmatch(r'\d{3}', key) else []
        if len(hit) != 1:
            sys.exit(f'no single topic for {key}: {hit}')
        return hit[0]
    hit = glob.glob(f'specs/{topic}-*/{phase}-*') if re.fullmatch(r'\d{3}/\d{3}', key) else glob.glob(f'specs/{topic}*/{phase}')
    if len(hit) != 1:
        sys.exit(f'no single phase for {key}: {hit}')
    return hit[0]


def criteria(folder):
    path = os.path.join(folder, 'goal.md')
    if not os.path.isfile(path):
        sys.exit(f'{path} is missing')
    text = open(path, encoding='utf-8').read()
    part = re.search(r'<!-- ANCHOR:completion -->(.*?)<!-- /ANCHOR:completion -->', text, re.S)
    rows = re.findall(r'^- \[[ xX]\] (.+)$', part[1] if part else '', re.M)
    out = []
    for row in rows:
        m = re.match(r'(`+)(.+?)\1 exits 0\b', row)
        if not m:
            sys.exit(f'criterion without a command that exits 0: {row[:120]}')
        out.append(m[2].strip())
    if not 3 <= len(out) <= 7:
        sys.exit(f'{folder} has {len(out)} criteria, 3 to 7 are allowed')
    return out


def state():
    """One fingerprint over the repository without specs/, as git sees it, committed or not."""
    if not os.path.isdir('.git') and not os.path.isfile('.git') or not os.path.isdir('app/backend'):
        sys.exit('run this from the root of the repository')
    with tempfile.TemporaryDirectory() as tmp:
        env = dict(os.environ, GIT_INDEX_FILE=os.path.join(tmp, 'index'))
        for args in (['read-tree', 'HEAD'], ['add', '-A', '--', '.', ':!specs']):
            done = subprocess.run(['git', *args], env=env, capture_output=True, text=True)
            if done.returncode:
                sys.exit(f'git {args[0]} fails: {done.stderr.strip()[:200]}')
        files = subprocess.run(['git', 'ls-files', '-s', '-z', '--', '.', ':!specs'], env=env, capture_output=True).stdout
    return hashlib.sha256(files).hexdigest()


def run_all(commands):
    rows = []
    for command in commands:
        start = time.time()
        job = subprocess.Popen(['bash', '-c', command], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors='replace', start_new_session=True)
        try:
            out, _ = job.communicate(timeout=LIMIT)
            code, tail = job.returncode, out[-600:]
        except subprocess.TimeoutExpired:
            os.killpg(job.pid, signal.SIGKILL)
            job.communicate()
            code, tail = 124, f'stopped after {LIMIT} seconds'
        rows.append({'command': command, 'exit': code, 'seconds': round(time.time() - start, 1)})
        print(('ok   ' if code == 0 else f'FAIL {code} ') + command[:160])
        if code:
            print('     ' + tail.strip().replace('\n', '\n     '))
    return rows


def main():
    args = sys.argv[1:]
    mode = args.pop(0) if args and args[0].startswith('--') else ''
    if len(args) != 1 or mode not in ('', '--before', '--run'):
        sys.exit(__doc__)
    folder = phase_dir(args[0])
    commands = criteria(folder)
    path = os.path.join(STORE, '-'.join(folder.split('/')[-2:]) + '.json')
    data = json.load(open(path)) if os.path.exists(path) else {}
    if mode:
        old = {r['command']: r for r in data.get('before', {}).get('rows', [])} if mode == '--before' else {}
        if old and all(c in old for c in commands):
            sys.exit('the run before the build is there already and stays as it is')
        first = state()
        fresh = {r['command']: r for r in run_all([c for c in commands if c not in old])}
        rows = [old.get(c) or fresh[c] for c in commands]
        if mode == '--run' and state() != first:
            sys.exit('files changed during the run, run it again')
        os.makedirs(STORE, exist_ok=True)
        data['before' if mode == '--before' else 'after'] = {'rows': rows, 'state': state(), 'time': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
        json.dump(data, open(path, 'w'), indent=1)
        sys.exit(0 if mode == '--before' or all(r['exit'] == 0 for r in rows) else 1)
    before, after = data.get('before'), data.get('after')
    whole = '/' not in args[0]
    if not after or not (before or whole):
        sys.exit(f'no complete receipt for {args[0]}')
    if [r['command'] for r in after['rows']] != commands or (not whole and [r['command'] for r in before['rows']] != commands):
        sys.exit('the goal changed since the receipt')
    if not whole and all(r['exit'] == 0 for r in before['rows']):
        sys.exit('every criterion passed before the build, so they prove nothing')
    if any(r['exit'] for r in after['rows']):
        sys.exit('a criterion fails')
    if after['state'] != state():
        sys.exit('files changed since the receipt, run it again')
    print(f'{args[0]}: {len(commands)} criteria pass')


if __name__ == '__main__':
    main()
