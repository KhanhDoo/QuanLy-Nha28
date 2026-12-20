"""Kiểm tra design system: python kiem-tra.py [file.css ...]

Báo lỗi khi: màu không đủ tương phản WCAG AA, hai khối chế độ tối lệch nhau,
thành phần dùng token không tồn tại, hoặc ghi mã màu/cỡ chữ riêng ngoài token.
Có thể truyền thêm file CSS của website để kiểm tra cùng luật.
"""
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).parent
css = (HERE / "tokens.css").read_text(encoding="utf-8")
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
errors = []


def block(pattern):
    body = re.search(pattern + r"\s*\{([^}]*)\}", css)[1]
    return dict(re.findall(r"(--[\w-]+):\s*([^;]+);", body))


light = block(r"^\s*:root")
dark_auto = block(r':root:not\(\[data-theme="light"\]\)')
dark = block(r':root\[data-theme="dark"\]')
if dark_auto != dark:
    errors.append("Hai khối chế độ tối lệch nhau: " + str(set(dark_auto.items()) ^ set(dark.items())))


def lum(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    v = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]


def contrast(a, b):
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + .05) / (lo + .05)


SURFACES = ["--surface", "--surface-sunken", "--surface-note"]
PAIRS = [(f, s, 4.5) for f in ("--ink", "--ink-muted", "--ink-subtle", "--brand", "--success", "--warning", "--danger") for s in SURFACES]
PAIRS += [("--border", s, 3) for s in SURFACES]
PAIRS += [("--on-accent", "--accent", 4.5), ("--on-accent", "--accent-hover", 4.5), ("--ink-inverse", "--ink", 4.5), ("--brand", "--brand-soft", 4.5)]
for name, theme in (("sáng", light), ("tối", {**light, **dark})):
    worst = min((contrast(theme[f], theme[b]) / need, f, b) for f, b, need in PAIRS)
    for f, b, need in PAIRS:
        c = contrast(theme[f], theme[b])
        if c < need:
            errors.append(f"Chế độ {name}: {f} trên {b} chỉ {c:.2f}:1, cần {need}:1")
    print(f"Chế độ {name}: {len(PAIRS)} cặp màu, sát ngưỡng nhất {worst[1]} trên {worst[2]}")

for path in [HERE / "thanh-phan.css", *map(Path, sys.argv[1:])]:
    s = re.sub(r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.S)
    local = set(re.findall(r"(--[\w-]+)\s*:", s))
    for t in sorted(set(re.findall(r"var\((--[\w-]+)", s)) - set(light) - local):
        errors.append(f"{path.name}: token không tồn tại {t}")
    for c in sorted(set(re.findall(r"#[0-9a-fA-F]{3,8}\b(?=[^{}]*\})", s))):
        errors.append(f"{path.name}: mã màu ghi riêng {c}")
    for f in sorted(set(re.findall(r"font-size:\s*\d[^;}]*", s))):
        errors.append(f"{path.name}: cỡ chữ ghi riêng ({f})")

print("\n".join("LỖI " + e for e in errors) or "Đạt")
sys.exit(bool(errors))
