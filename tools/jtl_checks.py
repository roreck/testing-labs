# -*- coding: utf-8 -*-
"""Підсумок перевірок (assertions) з результатів JMeter.

py tools/jtl_checks.py Lab4/results/results.jtl            -- по запитах
py tools/jtl_checks.py Lab4/results/results.jtl --groups   -- по групах потоків і причинах помилок
"""
import csv
import re
import sys
from collections import Counter, defaultdict

sys.stdout.reconfigure(encoding="utf-8")
rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8")))
samples = [r for r in rows if not r["label"].startswith("T0")]
trans = [r for r in rows if r["label"].startswith("T0")]


def reason(r):
    if r["responseCode"] == "429":
        return "HTTP 429 Too Many Requests (rate limit сайту)"
    m = r["failureMessage"] or r["responseMessage"]
    if "lasted too long" in m:
        return "Duration Assertion: відповідь довша за 3000 мс"
    return re.sub(r"\d+", "N", m)[:60]


if "--groups" in sys.argv:
    g = defaultdict(lambda: [0, 0, Counter()])
    for r in samples:
        s = g[r["threadName"].split(" ")[0]]
        s[0] += 1
        if r["success"] != "true":
            s[1] += 1
            s[2][reason(r)] += 1
    print(f"{'Група':<6}{'Запитів':>9}{'Успішно':>9}{'Помилки':>9}{'Частка':>9}")
    for k in sorted(g):
        n, e, _ = g[k]
        print(f"{k:<6}{n:>9}{n - e:>9}{e:>9}{100 * e / n:>8.2f}%")
    n, e = len(samples), sum(v[1] for v in g.values())
    print(f"{'Разом':<6}{n:>9}{n - e:>9}{e:>9}{100 * e / n:>8.2f}%")
    print("\nПричини помилок:")
    for k in sorted(g):
        for why, c in g[k][2].most_common():
            print(f"  {k}: {c:>4} × {why}")
    print("\nКоди відповідей:", dict(sorted(Counter(r["responseCode"] for r in samples).items())))
    tok = sum(r["success"] == "true" for r in trans)
    print(f"Транзакції T01–T05: {len(trans)}, успішних {tok}, з помилками {len(trans) - tok}")
else:
    by = defaultdict(list)
    for r in samples:
        by[r["label"]].append(r)
    print(f"{'Запит':<44}{'К-сть':>6}{'OK':>6}{'Помилки':>8}  Коди відповідей")
    for lab in sorted(by):
        rs = by[lab]
        ok = sum(r["success"] == "true" for r in rs)
        codes = ", ".join(f"{c}×{n}" for c, n in sorted(Counter(r["responseCode"] for r in rs).items()))
        print(f"{lab[:43]:<44}{len(rs):>6}{ok:>6}{len(rs) - ok:>8}  {codes}")
    print()
    print("Assertions плану: код 200 (01–06), 404 для 07, текст «Еспресо» і розмір > 20 КБ (01),")
    print("заголовок <h1 (05), Duration Assertion ≤ 3000 мс (усі запити).")
    print("Без жодної помилки:", ", ".join(l[:2] for l in sorted(by) if all(r["success"] == "true" for r in by[l])) or "—")
