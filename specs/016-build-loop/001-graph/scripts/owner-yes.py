#!/usr/bin/env python3
"""Passes when the last line in approvals.md for a stop is "- <stop>: approved YYYY-MM-DD, <words of the owner>".

Only the owner says yes. The script cannot see who wrote the line, so git history is the proof.
"""
import datetime, os, re, sys

path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'approvals.md')
text = open(path, encoding='utf-8').read() if os.path.exists(path) else ''
text = re.sub(r'<!--.*?(-->|\Z)', '', text, flags=re.S)
stop = sys.argv[1] if len(sys.argv) == 2 else sys.exit(__doc__)
lines = re.findall(rf'^- {re.escape(stop)}: (.*)$', text, re.M)
yes = re.match(r'approved (\d{4}-\d\d-\d\d), \S', lines[-1]) if lines else None
try:
    day = datetime.date.fromisoformat(yes[1]) if yes else None
except ValueError:
    day = None
if not day or day > datetime.date.today():
    sys.exit(f'no yes of the owner yet for {stop}')
