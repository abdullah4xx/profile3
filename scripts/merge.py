"""Merge a slice branch into main through the GitHub API.

    python3 scripts/merge.py slice/01-hero --dry-run
    python3 scripts/merge.py slice/01-hero "Merge slice 01: opening scene"

Refuses any branch that touches a shell-owned file. Prints the changed files.
The merge commit keeps both parents so history shows the branch.
"""
import json, os, sys, urllib.request

TOKEN = open('/home/sandbox/.vault/github-token-instinct-agent-c0039e/password').read().strip()
OWNER, REPO = 'abdullah4xx', 'profile3'
API = f'https://api.github.com/repos/{OWNER}/{REPO}'

SHELL = {
    'src/App.tsx', 'src/main.tsx', 'index.html', 'package.json', 'package-lock.json',
    'vite.config.ts', 'tsconfig.json', 'wrangler.jsonc', 'README.md', 'SLICES.md',
    'src/styles/tokens.css', 'src/styles/base.css', 'src/styles/index.css',
    'src/lib/router.tsx', 'src/lib/reveal.ts',
    'src/sections/chapters/chapters.ts', 'src/sections/chapters/Chapters.tsx',
    'src/sections/chapters/chapters.css',
}


def call(method, url, body=None, ok=(200, 201)):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        'Authorization': f'Bearer {TOKEN}', 'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json', 'User-Agent': 'profile3-merge'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode() or '{}')
    except urllib.error.HTTPError as e:
        txt = e.read().decode()
        if e.code in ok:
            return {}
        print('HTTP', e.code, txt[:300])
        sys.exit(1)


branch = sys.argv[1]
dry = '--dry-run' in sys.argv
message = next((a for a in sys.argv[2:] if not a.startswith('--')), f'Merge {branch}')

cmp = call('GET', f'{API}/compare/main...{branch}')
files = [f['filename'] for f in cmp.get('files', [])]
print(f'{branch}: {len(files)} file(s), status {cmp.get("status")}')
for f in files:
    print('   ', f)

clash = [f for f in files if f in SHELL]
if clash:
    print('\nREFUSED: touches shell-owned files:', ', '.join(clash))
    sys.exit(2)
if not files:
    print('nothing to merge')
    sys.exit(0)
if dry:
    print('dry run, nothing written')
    sys.exit(0)

main = call('GET', f'{API}/git/ref/heads/main')['object']['sha']
head = call('GET', f'{API}/git/ref/heads/{branch}')['object']['sha']
tree = call('GET', f'{API}/git/commits/{head}')['tree']['sha']
c = call('POST', f'{API}/git/commits', {'message': message, 'tree': tree, 'parents': [main, head]})
call('PATCH', f'{API}/git/refs/heads/main', {'sha': c['sha'], 'force': False}, ok=(200, 201, 422))
print('main @', c['sha'][:10])
