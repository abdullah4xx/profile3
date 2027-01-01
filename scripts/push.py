import base64, json, os, sys, urllib.request

TOKEN = open('/home/sandbox/.vault/github-token-instinct-agent-c0039e/password').read().strip()
OWNER, REPO = 'abdullah4xx', 'profile3'
API = f'https://api.github.com/repos/{OWNER}/{REPO}'
MSG = sys.argv[1] if len(sys.argv) > 1 else 'Update'

def call(method, url, body=None, ok=(200, 201)):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        'Authorization': f'Bearer {TOKEN}', 'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json', 'User-Agent': 'profile3-build'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode() or '{}')
    except urllib.error.HTTPError as e:
        body_txt = e.read().decode()
        if e.code in ok:
            return {}
        print('HTTP', e.code, body_txt[:300]); sys.exit(1)

head = call('GET', f'{API}/git/ref/heads/main', ok=(200, 404, 409))
parent = head.get('object', {}).get('sha') if head else None
if not parent:
    seed = call('PUT', f'{API}/contents/README.md', {
        'message': 'Initialize profile3',
        'content': base64.b64encode(open('README.md', 'rb').read()).decode()})
    parent = seed['commit']['sha']
    print('seeded', parent)

skip = {'node_modules', 'dist', '.git', '.wrangler'}
files = []
for root, dirs, names in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in skip]
    for n in names:
        files.append(os.path.relpath(os.path.join(root, n), '.'))
files.sort()
tree = []
for p in files:
    raw = open(p, 'rb').read()
    blob = call('POST', f'{API}/git/blobs', {'content': base64.b64encode(raw).decode(), 'encoding': 'base64'})
    tree.append({'path': p, 'mode': '100644', 'type': 'blob', 'sha': blob['sha']})
t = call('POST', f'{API}/git/trees', {'tree': tree})
c = call('POST', f'{API}/git/commits', {'message': MSG, 'tree': t['sha'], 'parents': [parent]})
call('PATCH', f'{API}/git/refs/heads/main', {'sha': c['sha'], 'force': True})
print('files', len(files), 'commit', c['sha'])
