import re
from pathlib import Path

R = Path(__file__).parent
t = (R.parent / "main.7707e394.js").read_text(encoding="utf-8", errors="ignore")


def grab(name, span=420):
    out = []
    for m in re.finditer(r'[,;\s]' + re.escape(name) + r'=', t):
        s = t[m.start() + 1: m.start() + 1 + span].replace("\n", " ")
        if name + "=" in s[:len(name) + 2]:
            out.append((m.start(), s))
    return out


for n in ["fo", "go", "vo", "bo", "xo", "wo"]:
    g = grab(n, 260)
    print(f"--- {n}: {len(g)} hit(s)")
    for pos, s in g[:2]:
        print(pos, s)

# co = SITE constant
i = t.find('co={name:"Doconnect"')
print("--- co (SITE):", i)
print(t[i:i + 900] if i >= 0 else "not found")
