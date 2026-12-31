"""Faux Supabase et site construit, pour les tests : python3 faux_serveur.py DOSSIER_DU_SITE. Rien ne sort de la machine."""

import socket

socket.getfqdn = lambda *a: "localhost"
import urllib.parse, uuid, http.server, json, os, sys, time, urllib.request, urllib.error

D = sys.argv[1]
posts = []
exams = {}
SESS = json.dumps(
    dict(
        access_token="fake",
        refresh_token="fake",
        token_type="bearer",
        expires_in=9e5,
        expires_at=int(time.time()) + 900000,
        user=dict(id="u1", email="test@example.com", aud="authenticated", app_metadata={}, user_metadata={}, created_at="2026-01-01"),
    )
)
TEST = """<script>const se=JSON.parse(%s);const uu=new URLSearchParams(location.search).get('u');if(uu)se.access_token=uu;if(uu==='out')localStorage.removeItem('sb-localhost-auth-token');else localStorage.setItem('sb-localhost-auth-token',JSON.stringify(se));
addEventListener('load',()=>{const s=new URLSearchParams(location.search).get('play');if(!s)return;const w=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await w(2500);const n=document.querySelectorAll('.dots i').length;for(let k=0;k<n;k++){const p=+(document.querySelector('legend').textContent.match(/\\d/)||[1])[0];[...document.querySelectorAll('.option input')].slice(0,p).forEach(i=>i.click());await w(80);document.querySelector('.dock .primary').click();await w(80);if(s==='1')return;document.querySelector('.dock .primary').click();await w(80)}
await w(500)})()})</script>""" % json.dumps(SESS)
R = [
    dict(question_id=q, box=b, due_on="2026-12-24", seen=1, correct=int(c), last_correct=c)
    for q, b, c in [("d2-03", 0, False), ("d2-01", 2, True), ("d1-05", 1, True)]
]
TP = {
    t["id"]: t["questions"]
    for t in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../questions/sap/topics.json")))
}
LATER = time.strftime("%Y-%m-%d", time.localtime(time.time() + 30 * 86400))
rv = lambda ids, l: [dict(question_id=q, box=1, due_on=LATER, seen=2, correct=1, last_correct=l(i)) for i, q in enumerate(ids)]
ADV = rv(TP["iam"], lambda i: True)
k = {r["question_id"] for r in ADV}
ADV += [r for r in rv(TP["organizations"], lambda i: i % 2 == 0) if r["question_id"] not in k]
ALL = rv(sorted({q for v in TP.values() for q in v}), lambda i: True)
WANT = []
LEARN = {}
CERT = {}
DATES = {}
STUDY = {}
ACC = [
    dict(
        id="00000000-0000-4000-8000-00000000000%d" % i,
        email=e,
        created_at="2026-12-%02dT10:00:00Z" % (20 - i),
        last_day=d,
        suspended=False,
        is_admin=i == 0,
        boxes=b,
        total=3,
    )
    for i, (e, d, b) in enumerate(
        [
            ("admin@example.com", "2026-12-25", {}),
            ("camille.une-adresse-vraiment-longue@example.com", "2026-12-24", {"d1-05": 4, "d2-01": 3}),
            ("sam@example.com", None, {}),
        ]
    )
]
REP = [
    dict(
        id=1, email="sam@example.com", question_id="d1-05", message="La réponse B me semble juste aussi.", created_at="2026-12-24T10:00:00Z"
    )
]


class H(http.server.BaseHTTPRequestHandler):
    def log_message(s, *a):
        pass

    def out(s, c, b, t="application/json"):
        s.send_response(c)
        s.send_header("Content-Type", t)
        s.end_headers()
        s.wfile.write(b)

    def go(s):
        n = int(s.headers.get("Content-Length") or 0)
        body = s.rfile.read(n) if n else None
        p = s.path.split("?")[0]
        if p.startswith("/rest/v1/"):
            if p.endswith("/exams"):
                q = urllib.parse.parse_qs(s.path.split("?")[1] if "?" in s.path else "")
                i = q.get("id", ["eq."])[0][3:]
                if s.command == "POST":
                    e = dict(
                        id=str(uuid.uuid4()),
                        answers={},
                        flagged=[],
                        started_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                        submitted_at=None,
                        score=None,
                        by_domain=None,
                        **json.loads(body),
                    )
                    exams[e["id"]] = e
                    return s.out(201, json.dumps([e]).encode())
                if s.command == "PATCH":
                    exams[i].update(json.loads(body))
                    return s.out(200, json.dumps([exams[i]]).encode())
                return s.out(
                    200,
                    json.dumps(
                        [
                            e
                            for e in exams.values()
                            if (not i or e["id"] == i)
                            and ("cert" not in q or e["cert"] == q["cert"][0][3:])
                            and ("submitted_at" not in q or bool(e["submitted_at"]) == (q["submitted_at"][0] == "not.is.null"))
                        ]
                    ).encode(),
                )
            tok = (s.headers.get("authorization") or "").split(" ")[-1]
            mine = LEARN.setdefault(tok, {})
            if "/rpc/" in p and "study_days" not in p:
                f = p.split("/")[-1]
                a = json.loads(body or b"{}")
                if f == "my_access":
                    return s.out(200, json.dumps([dict(admin=tok.startswith("adm"), suspended=tok == "susp")]).encode())
                if f == "delete_my_account":
                    posts.append(f)
                    return s.out(200, b"true")
                if tok != "adm":
                    return s.out(403, b'{"code":"42501","message":"admin_only"}')
                if f == "admin_users":
                    return s.out(200, json.dumps([u for u in ACC if a["search"].lower() in u["email"]] if a["page"] == 0 else []).encode())
                if f == "admin_reports":
                    return s.out(200, json.dumps(REP).encode())
                if f == "admin_resolve":
                    REP.clear()
                if f == "admin_suspend":
                    next(u for u in ACC if u["id"] == a["target"])["suspended"] = a["suspend"]
                if f == "admin_delete":
                    ACC[:] = [u for u in ACC if u["id"] != a["target"]]
                return s.out(200, b"true")
            if p.endswith("/doc_requests"):
                if tok != "adm":
                    return s.out(403 if s.command == "POST" else 200, b"[]")
                if s.command == "POST":
                    WANT.append(dict(id=len(posts) + len(WANT) + 1, **json.loads(body)))
                if s.command == "DELETE":
                    i = int(s.path.split("id=eq.")[1])
                    WANT[:] = [w for w in WANT if w["id"] != i]
                return s.out(200, json.dumps(WANT).encode())
            if "study_days" in p:
                d = dict(STUDY.get(tok, {}))
                now = time.time()
                if tok.startswith("jour"):
                    d = {
                        **{time.strftime("%Y-%m-%d", time.localtime(now - 86400 * k)): n for k, n in ((1, 12), (2, 10), (3, 4), (5, 10))},
                        **d,
                    }
                return s.out(200, json.dumps([dict(day=k, answers=v, correct=0) for k, v in sorted(d.items(), reverse=True)]).encode())
            if p.endswith("/answers") and s.command == "POST":
                r = json.loads(body)
                r = r[0] if isinstance(r, list) else r
                k = r.get("day") or time.strftime("%Y-%m-%d")
                STUDY.setdefault(tok, {})
                STUDY[tok][k] = STUDY[tok].get(k, 0) + 1
            if p.endswith("/learning"):
                if s.command == "POST":
                    r = json.loads(body)
                    mine[r["item_id"]] = r
                    return s.out(201, b"[" + body + b"]")
                i = urllib.parse.parse_qs(s.path.split("?")[1]).get("item_id", [])
                def one(f, item):
                    if f.startswith("not."):
                        return not one(f[4:], item)
                    return item.startswith(f[5:-1]) if f.startswith("like.") else item == f[3:]
                keep = lambda r: all(one(f, r["item_id"]) for f in i)
                return s.out(200, json.dumps([r for r in mine.values() if keep(r)]).encode())
            if p.endswith("/profiles") and s.command == "POST" and "cert" in json.loads(body):
                CERT[tok] = json.loads(body)["cert"]
            if p.endswith("/profiles") and s.command == "POST":
                DATES.setdefault(tok, {}).update(json.loads(body))
            if p.endswith("/profiles") and s.command == "GET":
                c = s.path.split("select=")[1].split("&")[0]
                if c == "cert":
                    return s.out(200, json.dumps([dict(cert=CERT.get(tok, "sap"))]).encode())
                c = c.split(":")[1]
                d = DATES.get(tok, {}).get(c, None if "new" in tok or c != "exam_date" else "2027-03-15")
                return s.out(200, json.dumps([dict(date=d)]).encode())
            if p.endswith("/reviews") and s.command == "GET" and "question_id=like.cca-" in s.path:
                return s.out(200, b"[]")
            if p.endswith("/reviews") and s.command == "GET" and "question_id=like.p" in s.path:
                return s.out(
                    200,
                    json.dumps(
                        [dict(question_id="p1-0%d" % i, box=1, due_on="2026-12-24", seen=1, correct=1, last_correct=True) for i in (1, 2)]
                        if tok in ("adm", "pca2")
                        else []
                    ).encode(),
                )
            new = "new" in (s.headers.get("authorization") or "")
            if s.command == "POST" and "study_days" not in p:
                posts.append(p)
                return s.out(201, b"[" + body + b"]")
            return s.out(
                200,
                json.dumps(
                    (ADV if "adv" in s.headers.get("authorization", "") else ALL if "all" in s.headers.get("authorization", "") else R)
                    if "reviews" in p and not new
                    else [dict(exam_date="2027-03-15")]
                    if "profiles" in p and not new
                    else []
                ).encode(),
            )
        if p == "/posts":
            return s.out(200, json.dumps(posts).encode())
        if p.startswith("/api/"):
            q = urllib.request.Request(
                "http://127.0.0.1:3001" + s.path,
                data=body,
                method=s.command,
                headers={
                    k: v for k, v in s.headers.items() if k.lower() in ("authorization", "x-today", "x-lang", "x-cert", "content-type")
                },
            )
            try:
                r = urllib.request.urlopen(q)
                return s.out(r.status, r.read())
            except urllib.error.HTTPError as e:
                return s.out(e.code, e.read())
        f = D + (p if p != "/" else "/index.html")
        if not os.path.isfile(f):
            return s.out(404, b"")
        b = open(f, "rb").read()
        t = {"html": "text/html", "js": "text/javascript", "css": "text/css", "svg": "image/svg+xml", "woff2": "font/woff2"}.get(
            f.rsplit(".", 1)[-1], "application/octet-stream"
        )
        if f.endswith("html"):
            b = b.replace(b"<head>", b"<head>" + TEST.encode())
        s.out(200, b, t)

    do_DELETE = do_GET = do_POST = do_PUT = do_PATCH = go


http.server.ThreadingHTTPServer(("127.0.0.1", 5999), H).serve_forever()
