import re
from pathlib import Path

R = Path(__file__).parent
t = (R.parent / "main.7707e394.js").read_text(encoding="utf-8", errors="ignore")
pat = re.compile(r'jsx\)\(_o,\{title:"([^"]+)",description:"([^"]+)",path:"([^"]+)"')
seen = set()
for m in pat.finditer(t):
    path, title, desc = m.group(3), m.group(1), m.group(2)
    if (path, title) in seen:
        continue
    seen.add((path, title))
    print(f"{path}\n  TITLE: {title}\n  DESC : {desc}\n")

# titles built from template expressions (dynamic pages)
for m in re.finditer(r'jsx\)\(_o,\{title:([^,]{0,120}),description:([^,]{0,120}),path:([^,\}]{0,60})', t):
    if not m.group(1).startswith('"'):
        print("DYNAMIC:", m.group(1), "|", m.group(2), "|", m.group(3))
