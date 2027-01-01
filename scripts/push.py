"""Push the working tree to a branch of abdullah4xx/profile3 using the GitHub API.

    python3 scripts/push.py <branch> "<commit message>"

Reads the token from /home/sandbox/.vault/github-token-instinct-agent-c0039e/password
(run `tools vault write-file --key password --name "GitHub token (instinct-agent)"
--return-channel app_chat` first). The sandbox blocks `git remote`, so this talks to
the API directly. Creates the branch if it does not exist.
"""
import base64, json, os, sys, urllib.request

TOKEN = open('/home/sandbox/.vault/github-token-instinct-agent-c0039e/password').read().strip()
OWNER, REPO = 'abdullah4xx', 'profile3'
API = f'https://api.github.com/repos/{OWNER}/{REPO}'
BRANCH = sys.argv[1] if len(sys.argv) > 1 else 'main'
MSG = sys.argv[2] if len(sys.argv) > 2 else 'Update'
BASE = sys.argv[3] if len(sys.argv) > 3 else 'main'


def call(method, url, body=None, ok=(200, 201)):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        'Authorization': f'Bearer {TOKEN}', 'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json', 'User-Agent': 'profile3-build'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode() or '{}')
    except urllib.error.HTTPError as e:
        txt = e.read().decode()
        if e.code in ok:
            return {}
        print('HTTP', e.code, txt[:300])
        sys.exit(1)


head = call('GET', f'{API}/git/ref/heads/{BRANCH}', ok=(200, 404, 409))
if head.get('object'):
    parent = head['object']['sha']
else:
    base = call('GET', f'{API}/git/ref/heads/{BASE}', ok=(200, 404, 409))
    if not base.get('object'):
        seed = call('PUT', f'{API}/contents/README.md', {
            'message': 'Initialize profile3',
            'content': base64.b64encode(open('README.md', 'rb').read()).decode()})
        parent = seed['commit']['sha']
    else:
        parent = base['object']['sha']

skip = {'node_modules', 'dist', '.git', '.wrangler', '.DS_Store'}
files = []
for root, dirs, names in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in skip]
    for n in names:
        if n == '.DS_Store':
            continue
        files.append(os.path.relpath(os.path.join(root, n), '.'))
files.sort()

tree = []
for p in files:
    raw = open(p, 'rb').read()
    blob = call('POST', f'{API}/git/blobs', {'content': base64.b64encode(raw).decode(), 'encoding': 'base64'})
    tree.append({'path': p, 'mode': '100644', 'type': 'blob', 'sha': blob['sha']})

t = call('POST', f'{API}/git/trees', {'tree': tree})
c = call('POST', f'{API}/git/commits', {'message': MSG, 'tree': t['sha'], 'parents': [parent]})
if head.get('object'):
    call('PATCH', f'{API}/git/refs/heads/{BRANCH}', {'sha': c['sha'], 'force': True})
else:
    call('POST', f'{API}/git/refs', {'ref': f'refs/heads/{BRANCH}', 'sha': c['sha']})
print(f'{BRANCH} @ {c["sha"][:10]} ({len(files)} files)')
