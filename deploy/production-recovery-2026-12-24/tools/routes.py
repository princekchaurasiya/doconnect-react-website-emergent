import re
from pathlib import Path

R = Path(__file__).parent
t = (R.parent / "main.7707e394.js").read_text(encoding="utf-8", errors="ignore")

print("=== Route path= occurrences")
for m in re.finditer(r'path:"(/[^"]*|\*)",element:', t):
    print(m.start(), t[m.start(): m.start() + 130].replace("\n", " "))

print("\n=== 'doctor-on-call' contexts (offset: snippet)")
for m in re.finditer(r"doctor-on-call-mumbai", t):
    s = t[max(0, m.start() - 70): m.start() + 90].replace("\n", " ")
    print(m.start(), "...", s)
