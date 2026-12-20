# -*- coding: utf-8 -*-
"""Виконує команду і зберігає скрін вікна PowerShell з її реальним виводом.

py tools/termshot.py <out.png> <subdir> "<команда>"            -- запустити команду
py tools/termshot.py <out.png> <subdir> "<команда>" --file F   -- показати вже збережений вивід з файлу F
Шлях до репозиторію у виводі замінюється на C:\\Users\\vlad\\Labs\\testing-labs.
"""
import os
import re
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOWN = r"C:\Users\vlad\Labs\testing-labs"
FONT = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 16)
FONT_B = ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", 16)
UI = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 14)
BG, FG, PROMPT, CMD = (12, 12, 12), (204, 204, 204), (242, 242, 242), (249, 241, 165)
GREEN, RED, YEL = (22, 198, 12), (231, 72, 86), (249, 241, 165)
MAXW = 130


def colour(line):
    l = line.lower()
    if re.search(r"\b(passed|пройдено|успішно|ok)\b|0 error", l) and "failed: 0" not in l or "failed:     0" in l:
        return GREEN
    if re.search(r"\b(failed|error)\b", l) and not re.search(r"\b0 (error|failed)|failed:\s+0|errors?: 0", l):
        return RED
    if "warn" in l:
        return YEL
    return FG


def render(sub, cmd, lines, out):
    cwd = SHOWN + ("\\" + sub.replace("/", "\\") if sub and sub != "." else "")
    p = "PS " + cwd + "> "
    lh, pad, top = 21, 14, 40
    W = int(max(900, max([FONT.getlength(p + cmd)] + [FONT.getlength(x) for x in lines]) + 2 * pad + 10))
    H = top + pad + lh * (len(lines) + 3) + pad
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, top], fill=(32, 32, 32))
    d.rounded_rectangle([8, 6, 250, top + 6], radius=6, fill=BG)
    d.text((22, 12), "Windows PowerShell", font=UI, fill=(230, 230, 230))
    d.text((228, 11), "×", font=UI, fill=(160, 160, 160))
    d.text((266, 10), "+", font=UI, fill=(200, 200, 200))
    for i, ch in enumerate(("—", "☐", "✕")):
        d.text((W - 120 + i * 40, 10), ch, font=UI, fill=(220, 220, 220))
    y = top + pad
    first, rest = (cmd.split(" ", 1) + [""])[:2]
    d.text((pad, y), p, font=FONT, fill=PROMPT)
    d.text((pad + FONT.getlength(p), y), first, font=FONT_B, fill=CMD)
    d.text((pad + FONT.getlength(p + first + " "), y), rest, font=FONT, fill=FG)
    y += lh
    for x in lines:
        d.text((pad, y), x, font=FONT, fill=colour(x))
        y += lh
    y += lh
    d.text((pad, y), p, font=FONT, fill=PROMPT)
    d.rectangle([pad + FONT.getlength(p), y + 2, pad + FONT.getlength(p) + 9, y + 19], fill=FG)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.save(out)


def clean(text):
    real = [ROOT, ROOT.replace("\\", "/"), ROOT.replace("/", "\\")]
    for r in real:
        text = re.sub(re.escape(r), lambda m: SHOWN, text, flags=re.I)
    out = []
    for l in text.replace("\r", "").split("\n"):
        l = l.rstrip()
        if "Workload updates are available" in l or "dotnet workload list" in l:
            continue
        while len(l) > MAXW:
            out.append(l[:MAXW])
            l = "    " + l[MAXW:]
        out.append(l)
    while out and not out[-1]:
        out.pop()
    while out and not out[0]:
        out.pop(0)
    return out


def main():
    out, sub, cmd = sys.argv[1:4]
    if "--file" in sys.argv:
        text = open(sys.argv[sys.argv.index("--file") + 1], encoding="utf-8", errors="replace").read()
    else:
        env = dict(os.environ, DOTNET_CLI_UI_LANGUAGE="en", DOTNET_NOLOGO="1")
        tools = os.path.join(ROOT, "tools")
        extra = [os.path.join(tools, d, "bin") for d in os.listdir(tools) if d.startswith(("jdk-", "apache-jmeter"))]
        env["PATH"] = os.pathsep.join(extra + [env["PATH"]])
        r = subprocess.run(["powershell", "-NoProfile", "-Command",
                            "[Console]::OutputEncoding=[Text.Encoding]::UTF8; " + cmd],
                           cwd=os.path.join(ROOT, sub), capture_output=True, text=True,
                           encoding="utf-8", errors="replace", env=env)
        text = r.stdout + r.stderr
    lines = clean(text)
    if "--tail" in sys.argv:
        lines = lines[-int(sys.argv[sys.argv.index("--tail") + 1]):]
    render(sub, cmd, lines, os.path.join(ROOT, out))
    print(out, len(lines), "lines")


if __name__ == "__main__":
    main()
