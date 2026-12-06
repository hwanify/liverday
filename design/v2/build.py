"""간쉬는날 시안 v2 — 손그림 간 + 리소 인쇄 느낌. 정적 HTML 3종을 만든다."""
import math
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, 'fonts', 'package', 'dist', 'web', 'static', 'woff2')

PAPER = '#F3EEE5'
INK = '#23264F'
SUB = '#5B5870'
RED = '#EF5A44'      # 간 몸 색 (장식용)
RED_TXT = '#B3352A'  # 작은 빨간 글씨
RED_BIG = '#D6432E'  # 큰 숫자

# ---------- 손그림 경로 ----------

def cubic(p0, p1, p2, p3, t):
    m = 1 - t
    return (m**3*p0[0] + 3*m*m*t*p1[0] + 3*m*t*t*p2[0] + t**3*p3[0],
            m**3*p0[1] + 3*m*m*t*p1[1] + 3*m*t*t*p2[1] + t**3*p3[1])

BODY = [((30, 112), (20, 86), (48, 64), (88, 66)), ((88, 66), (100, 66), (108, 58), (120, 54)),
        ((120, 54), (156, 42), (186, 66), (182, 104)), ((182, 104), (179, 140), (150, 160), (112, 158)),
        ((112, 158), (74, 156), (38, 140), (30, 112))]


def body_points(n=56):
    pts = [cubic(*s, i / 60) for s in BODY for i in range(60)]
    P = pts + [pts[0]]
    L = [0.0]
    for i in range(1, len(P)):
        L.append(L[-1] + math.dist(P[i - 1], P[i]))
    out, j = [], 0
    for k in range(n):
        d = L[-1] * k / n
        while L[j + 1] < d:
            j += 1
        t = (d - L[j]) / (L[j + 1] - L[j])
        out.append((P[j][0] + (P[j + 1][0] - P[j][0]) * t, P[j][1] + (P[j + 1][1] - P[j][1]) * t))
    return out


def rough(pts, seed, amp):
    r = random.Random(seed)
    comps = [(3, 0.9 * amp, r.random() * 6.28), (5, 0.6 * amp, r.random() * 6.28), (11, 0.3 * amp, r.random() * 6.28)]
    n, out = len(pts), []
    for i, (x, y) in enumerate(pts):
        a, b = pts[i - 1], pts[(i + 1) % n]
        tx, ty = b[0] - a[0], b[1] - a[1]
        l = math.hypot(tx, ty)
        nx, ny = ty / l, -tx / l
        d = sum(A * math.sin(2 * math.pi * f * i / n + ph) for f, A, ph in comps)
        out.append((x + nx * d, y + ny * d))
    return out


def spline(pts, closed=True):
    n = len(pts)
    f = lambda p: f"{p[0]:.1f} {p[1]:.1f}"
    d = f"M{f(pts[0])}"
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[i - 1] if (closed or i > 0) else pts[0]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else pts[-1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{f(c1)} {f(c2)} {f(p2)}"
    return d + (" Z" if closed else "")


BASE = body_points()
FILL_D = spline(rough(BASE, 2, 1.5))
# 펜을 뗀 자리: 시작점을 살짝 지나쳐서 끝나는 열린 선
_o = rough(BASE, 1, 1.1)
_start = 14
_seq = _o[_start:] + _o[:_start] + [_o[_start], _o[(_start + 1) % len(_o)], _o[(_start + 2) % len(_o)]]
_seq[-1] = (_seq[-1][0] + 0.8, _seq[-1][1] - 1.8)
_seq[-2] = (_seq[-2][0] + 0.4, _seq[-2][1] - 1.0)
OUTLINE_D = spline(_seq, closed=False)


def pen_circle(cx, cy, rx, ry, seed):
    r = random.Random(seed)
    a0 = r.uniform(0, 6.28)
    rot = math.radians(r.uniform(-12, 12))
    ph = r.uniform(0, 6.28)
    pts = []
    steps = 22
    for k in range(steps + 4):
        a = a0 + 2 * math.pi * k / steps
        j = 1 + 0.07 * math.sin(2 * a + ph) + (0.06 * k / steps if k > steps - 2 else 0)
        x, y = rx * j * math.cos(a), ry * j * math.sin(a)
        pts.append((cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)))
    return spline(pts, closed=False)


# ---------- 간 캐릭터 ----------

def liver(width, extras=(), label='간 캐릭터'):
    """extras: wave, glasses, tie, pen"""
    ex = set(extras)
    s = []
    s.append(f'<svg role="img" aria-label="{label}" width="{width}" height="{width * 200 / 220:.0f}" viewBox="0 0 220 200" style="display:block;overflow:visible">')
    s.append(f'<path d="{FILL_D}" transform="translate(4 3)" fill="{RED}" filter="url(#riso)" style="mix-blend-mode:multiply"/>')
    s.append('<path d="M50 92 Q56 82 69 78" stroke="#F8F3EA" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".85"/>')
    s.append(f'<g fill="none" stroke="{INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" filter="url(#inkline)">')
    s.append(f'<path d="{OUTLINE_D}"/>')
    s.append('<path d="M120 56 Q117.5 62 120.5 68" stroke-width="2.6"/>')
    # 다리
    s.append('<path d="M100 156 Q98 165 99.5 174"/><path d="M92 175.5 Q98.5 172.5 105.5 175"/>')
    s.append('<path d="M130 155 Q133 164 132 173"/><path d="M126 174 Q132.5 171.5 139.5 174.5"/>')
    # 왼팔
    s.append('<path d="M33 124 Q24 131 20 141"/>')
    if 'wave' in ex:
        s.append('<path d="M181 98 Q192 88 195 74"/>')
        s.append('<path d="M204 63 Q209 68 207 75" stroke-width="2.2"/><path d="M210 57 Q217 65 214 76" stroke-width="2.2"/>')
    elif 'pen' in ex:
        s.append('<path d="M182 108 Q193 110 199 120"/>')
    else:
        s.append('<path d="M182 118 Q192 126 196 136"/>')
    s.append('</g>')
    s.append(f'<g fill="{INK}">')
    s.append('<circle cx="19.5" cy="143.5" r="3.8"/>')
    if 'wave' in ex:
        s.append('<circle cx="195.5" cy="71" r="3.8"/>')
    elif 'pen' in ex:
        s.append('<circle cx="200" cy="122.5" r="3.8"/>')
    else:
        s.append('<circle cx="197" cy="138.5" r="3.8"/>')
    # 얼굴
    s.append('<ellipse cx="106" cy="102" rx="3.3" ry="4.7"/><ellipse cx="131" cy="102" rx="3.3" ry="4.7"/>')
    s.append('</g>')
    s.append(f'<path d="M112 114 Q119 121 126 114" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    s.append('<g stroke="#A8322A" stroke-width="2" stroke-linecap="round">'
             '<path d="M89 119 l3 -6"/><path d="M94 119 l3 -6"/><path d="M99 119 l3 -6"/>'
             '<path d="M137 119 l3 -6"/><path d="M142 119 l3 -6"/><path d="M147 119 l3 -6"/></g>')
    if 'glasses' in ex:
        s.append(f'<g fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round">'
                 f'<path d="{pen_circle(106, 102, 9.5, 9, 31)}"/><path d="{pen_circle(131, 102, 9.5, 9, 32)}"/>'
                 '<path d="M115.5 100.5 Q118.5 98 121.5 100.5"/><path d="M96.5 99 L88 95.5"/><path d="M140.5 99 L149 95.5"/></g>')
    if 'tie' in ex:
        s.append(f'<g fill="{INK}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round">'
                 '<path d="M114 127 L124 127 L122 132 L116 132 Z"/>'
                 '<path d="M116 132 L122 132 L125.5 148 L119 154 L112.5 148 Z"/></g>'
                 '<path d="M115 139 L123.5 136 M114.5 145 L124.5 141.5" stroke="#F8F3EA" stroke-width="1.6"/>')
    if 'pen' in ex:
        s.append(f'<g stroke="{INK}" stroke-linecap="round"><path d="M196 135 L209 104" stroke-width="5"/>'
                 '<path d="M196 135 L194 140" stroke-width="2"/></g>'
                 '<path d="M206.5 110 L209 104" stroke="#2A3F9E" stroke-width="5" stroke-linecap="round"/>')
    s.append('</svg>')
    return ''.join(s)


# ---------- 공통 ----------

def font_faces():
    out = []
    for w, name in [(400, 'Regular'), (500, 'Medium'), (600, 'SemiBold'), (700, 'Bold'), (800, 'ExtraBold')]:
        out.append(f"@font-face{{font-family:'Pretendard';font-weight:{w};src:url('file://{FONTS}/Pretendard-{name}.woff2') format('woff2')}}")
    return '\n'.join(out)


DEFS = f'''<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<filter id="riso" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  7 0 0 0 -2.15" result="a"/>
  <feComposite in="SourceGraphic" in2="a" operator="in"/>
</filter>
<filter id="inkline" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="9" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="1.4"/>
</filter>
<filter id="stamp" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="12" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" result="d"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -1.25" result="a"/>
  <feComposite in="d" in2="a" operator="in"/>
</filter>
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="7"/>
  <feColorMatrix values="0 0 0 0 .32  0 0 0 0 .27  0 0 0 0 .22  0 0 0 -1.1 .62"/></filter>
</svg>'''

GRAIN = '<svg aria-hidden="true" width="390" height="844" style="position:absolute;left:0;top:0;pointer-events:none;mix-blend-mode:multiply;opacity:.42;z-index:5"><rect width="100%" height="100%" filter="url(#paper)"/></svg>'


def page(title, extra_fonts, body):
    return f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>{title}</title>
<link href="https://fonts.googleapis.com/css2?{extra_fonts}&display=swap" rel="stylesheet">
<style>
{font_faces()}
body{{margin:0}}
*{{box-sizing:border-box}}
button{{font-family:inherit;cursor:pointer}}
a{{color:inherit}}
.num{{font-variant-numeric:tabular-nums}}
</style></head><body>{DEFS}{body}</body></html>'''


# ---------- 1. 일력 ----------

def week_row():
    days = ['월', '화', '수', '목', '금', '토', '일']
    dates = [30, 1, 2, 3, 4, 5, 6]
    cells = []
    for i, (d, n) in enumerate(zip(days, dates)):
        today = i == 6
        color = RED_TXT if i == 6 else SUB
        circ = (f'<svg aria-hidden="true" width="44" height="40" viewBox="0 0 44 40" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)">'
                f'<path d="{pen_circle(22, 20, 15, 13, 100 + i)}" fill="none" stroke="{RED}" stroke-width="{2.6 if today else 2}" stroke-linecap="round"/></svg>')
        cells.append(
            f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px">'
            f'<span style="font-size:12px;color:{color};font-weight:600">{d}</span>'
            f'<span style="position:relative;width:40px;height:36px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:{800 if today else 600}" class="num">{n}{circ}</span></div>')
    return ''.join(cells)


def calendar():
    holes = ''.join('<span style="width:7px;height:7px;border-radius:50%;background:#F3EEE5"></span>' for _ in range(7))
    body = f'''
<div style="position:relative;width:390px;height:844px;overflow:hidden;background:{PAPER};font-family:Pretendard,sans-serif;color:{INK};word-break:keep-all">
  {GRAIN}
  <header style="display:flex;justify-content:space-between;align-items:center;padding:18px 22px 0">
    <span style="font-weight:800;font-size:18px;letter-spacing:-0.4px">간쉬는날</span>
    <button aria-label="설정" style="width:44px;height:44px;margin-right:-10px;border:0;background:transparent;display:flex;align-items:center;justify-content:center">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="{INK}" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>
    </button>
  </header>

  <section style="position:relative;margin:12px 22px 0">
    <div style="height:20px;background:{INK};border-radius:3px 3px 0 0;display:flex;justify-content:space-evenly;align-items:center">{holes}</div>
    <div style="position:relative;background:#FBF8F1;padding:14px 18px 20px;box-shadow:0 1px 0 #E2DACB,0 4px 0 -1px #FBF8F1,0 4px 0 #E2DACB,0 8px 0 -2px #FBF8F1,0 8px 0 -1px #E2DACB">
      <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600"><span class="num">2026. 12. 6</span><span style="color:{RED_TXT}">일요일</span></div>
      <div style="display:flex;align-items:flex-end;gap:10px;margin-top:8px">
        <span class="num" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:176px;line-height:.8;color:{RED_BIG};letter-spacing:-3px;margin-left:-6px">8</span>
        <div style="padding-bottom:8px;line-height:1.35"><div style="font-size:22px;font-weight:800">일째</div><div style="font-size:15px;font-weight:600;color:{SUB}">간 쉬는 날</div></div>
      </div>
      <div style="border-top:1.5px solid {INK};margin:18px 0 12px;width:62%"></div>
      <p style="margin:0;font-family:'Gowun Batang',serif;font-size:15.5px;line-height:1.65;max-width:205px">퇴근길 편의점에서 맥주 대신 아이스크림. 잘 골랐어.</p>
      <p style="margin:6px 0 0;font-size:12px;color:{SUB}">간이 하는 말</p>
    </div>
    <div style="position:absolute;right:-14px;bottom:-30px">{liver(158, ('wave',), '손 흔드는 간 캐릭터')}</div>
  </section>

  <section style="margin:46px 22px 0">
    <div style="display:flex;justify-content:space-between;align-items:baseline;padding:12px 0;border-top:1.5px solid {INK}"><span style="font-size:15px">아낀 술값</span><span class="num" style="font-size:19px;font-weight:700">91,400원</span></div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;padding:12px 0;border-top:1px solid #CFC7B8"><span style="font-size:15px">안 마신 소주</span><span class="num" style="font-size:19px;font-weight:700">3.4병</span></div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;padding:12px 0;border-top:1px solid #CFC7B8;border-bottom:1.5px solid {INK}"><span style="font-size:15px">지금까지 쉰 날</span><span class="num" style="font-size:19px;font-weight:700">8일</span></div>
  </section>

  <section style="margin:20px 22px 0">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:14px;font-weight:700">이번 주</span><span style="font-size:13px;color:{SUB}">6일 더 쉬면 간이 '쌩쌩'해져요</span></div>
    <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));margin-top:10px">{week_row()}</div>
  </section>

  <div style="position:absolute;left:22px;right:22px;bottom:20px">
    <div style="display:grid;grid-template-columns:1.7fr 1fr;gap:10px">
      <button style="height:56px;border:0;border-radius:6px;background:{INK};color:#F8F4EC;font-size:17px;font-weight:700">오늘 기록하기</button>
      <button style="height:56px;border:1.5px solid {INK};border-radius:6px;background:transparent;color:{INK};font-size:16px;font-weight:700">술 당길 때</button>
    </div>
    <p style="margin:12px 0 0;font-size:12px;color:{SUB}">많이 힘든 날엔 <a href="tel:15770199">정신건강위기상담 1577-0199</a></p>
  </div>
</div>'''
    return page('시안 1 일력', 'family=Barlow+Condensed:wght@700&family=Gowun+Batang:wght@400', body)


# ---------- 2. 간이영수증 ----------

def receipt():
    R = '#C23B2F'  # 영수증 인쇄 빨강
    PEN = '#2A3F9E'  # 볼펜 파랑
    hand = "font-family:'Nanum Pen Script',cursive;color:" + PEN
    cell = f'border:1px solid {R};padding:7px 8px'
    seal = (f'<svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" style="position:absolute;right:6px;top:50%;transform:translateY(-50%) rotate(-14deg)">'
            f'<g filter="url(#stamp)"><circle cx="20" cy="20" r="16" fill="none" stroke="#D2392C" stroke-width="3"/>'
            f'<text x="20" y="27" text-anchor="middle" font-family="Gowun Batang" font-weight="700" font-size="22" fill="#D2392C">간</text></g></svg>')
    body = f'''
<div style="position:relative;width:390px;height:844px;overflow:hidden;background:#E7E2D9;font-family:Pretendard,sans-serif;color:{INK};word-break:keep-all">
  {GRAIN}
  <header style="display:flex;justify-content:space-between;align-items:center;padding:18px 22px 0">
    <span style="font-weight:800;font-size:18px;letter-spacing:-0.4px">간쉬는날</span>
    <span class="num" style="font-size:13px;color:{SUB}">12월 6일 일요일</span>
  </header>

  <section style="position:relative;margin:18px 22px 0;height:118px">
    <p style="margin:0;font-size:14px;color:{SUB}">간 쉬는 날</p>
    <p style="margin:2px 0 0;font-size:44px;font-weight:800;letter-spacing:-1.5px;line-height:1.1" class="num">8일째</p>
    <p style="margin:8px 0 0;font-size:14px;color:{SUB}">6일 더 쉬면 간이 '쌩쌩'해져요</p>
    <div style="position:absolute;right:-8px;top:-10px">{liver(150, ('pen',), '펜을 든 간 캐릭터')}</div>
  </section>

  <section style="position:relative;margin:26px 18px 0;background:#FFFDF8;padding:18px 14px 16px;transform:rotate(-0.8deg);box-shadow:0 1px 2px rgba(35,38,79,.12),0 10px 24px -12px rgba(35,38,79,.25)">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;color:{R}">
      <span style="font-size:12px">No. <span style="{hand};font-size:22px">8</span></span>
      <span style="font-family:'Gowun Batang',serif;font-weight:700;font-size:21px;letter-spacing:7px;margin-right:-7px">간이영수증</span>
      <span style="font-size:11px">(공급받는자용)</span>
    </div>
    <div style="display:flex;align-items:flex-end;gap:6px;margin:8px 0 10px;color:{R};font-size:13px">
      <span style="flex:1;border-bottom:1px solid {R};{hand};font-size:24px;line-height:1;padding-left:6px">나</span><span>귀하</span>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:12px;color:{R};table-layout:fixed">
      <colgroup><col style="width:22%"><col style="width:20%"><col style="width:58%"></colgroup>
      <tr><td style="{cell}">상호</td><td colspan="2" style="{cell};{hand};font-size:21px;line-height:1.05">간쉬는날</td></tr>
      <tr><td style="{cell}">성명</td><td colspan="2" style="{cell};position:relative;{hand};font-size:21px;line-height:1.05">간 (인){seal}</td></tr>
      <tr><td style="{cell}">작성일자</td><td colspan="2" style="{cell};{hand};font-size:21px;line-height:1.05" class="num">2026. 12. 6</td></tr>
      <tr><td colspan="3" style="{cell};text-align:center;padding:8px">위 금액을 마시지 않고 아꼈음을 확인함.</td></tr>
      <tr style="text-align:center"><td style="{cell}">품목</td><td style="{cell}">수량</td><td style="{cell}">금액</td></tr>
      <tr><td style="{cell};{hand};font-size:21px;line-height:1.05">소주</td><td style="{cell};{hand};font-size:21px;line-height:1.05;text-align:center">3.4병</td><td style="{cell};{hand};font-size:21px;line-height:1.05;text-align:right">안 마심</td></tr>
      <tr><td style="{cell};{hand};font-size:21px;line-height:1.05">술자리</td><td style="{cell};{hand};font-size:21px;line-height:1.05;text-align:center">2번</td><td style="{cell};{hand};font-size:21px;line-height:1.05;text-align:right">안 감</td></tr>
      <tr><td style="{cell};height:28px"></td><td style="{cell}"></td><td style="{cell}"></td></tr>
      <tr><td style="{cell};font-weight:700">합계</td><td colspan="2" style="{cell};text-align:right;{hand};font-size:27px;line-height:1">₩ 91,400</td></tr>
      <tr><td style="{cell}">비고</td><td colspan="2" style="{cell};{hand};font-size:19px;line-height:1.15">퇴근길에 맥주 대신 아이스크림. 잘 골랐어.</td></tr>
    </table>
  </section>

  <div style="position:absolute;left:22px;right:22px;bottom:20px">
    <button style="width:100%;height:56px;border:0;border-radius:6px;background:{INK};color:#F8F4EC;font-size:17px;font-weight:700">오늘 기록하기</button>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
      <button style="height:44px;padding:0 2px;border:0;background:transparent;color:{INK};font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:4px">술 당길 때</button>
      <span style="font-size:12px;color:{SUB}">힘든 날엔 <a href="tel:15770199">1577-0199</a> (정신건강위기상담)</span>
    </div>
  </div>
</div>'''
    return page('시안 2 간이영수증', 'family=Gowun+Batang:wght@700&family=Nanum+Pen+Script', body)


# ---------- 3. 간 대리 채팅 ----------

def chat():
    BG = '#EFEAE2'
    bubble = f'background:#FFFFFF;border-radius:4px 16px 16px 16px;padding:10px 13px;font-size:15px;line-height:1.5;max-width:250px'
    time = f'font-size:11px;color:{SUB};align-self:flex-end;white-space:nowrap'
    avatar_svg = liver(104, ('glasses',), '간 대리 프로필')
    body = f'''
<div style="position:relative;width:390px;height:844px;overflow:hidden;background:{BG};font-family:Pretendard,sans-serif;color:{INK};word-break:keep-all;display:flex;flex-direction:column">
  {GRAIN}
  <header style="display:flex;align-items:center;gap:12px;padding:14px 12px 12px 18px;background:#F7F4EE;border-bottom:1px solid #DDD5C8">
    <div style="width:44px;height:44px;border-radius:14px;background:#F3D9CF;overflow:hidden;display:flex;align-items:flex-start;justify-content:flex-start;flex:none"><div style="margin:-27px 0 0 -34px">{avatar_svg}</div></div>
    <div style="flex:1;min-width:0">
      <div style="font-size:17px;font-weight:800">간 대리</div>
      <div style="font-size:13px;color:{SUB}">회복팀 · 8일째 같이 쉬는 중</div>
    </div>
    <button aria-label="메뉴" style="width:44px;height:44px;border:0;background:transparent;display:flex;align-items:center;justify-content:center">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="{INK}" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>
    </button>
  </header>

  <section style="margin:12px 14px 0;background:#FFFFFF;border-radius:12px;padding:11px 14px">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:12px;font-weight:700;color:{RED_TXT}">근태 현황</span><span style="font-size:12px;color:{SUB}">6일 더 쉬면 '쌩쌩'으로 승진</span></div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:8px">
      <div style="padding-right:10px"><div style="font-size:12px;color:{SUB}">연속</div><div class="num" style="font-size:18px;font-weight:800">8일</div></div>
      <div style="padding:0 10px;border-left:1px solid #E3DDD2"><div style="font-size:12px;color:{SUB}">아낀 돈</div><div class="num" style="font-size:18px;font-weight:800">91,400원</div></div>
      <div style="padding-left:10px;border-left:1px solid #E3DDD2"><div style="font-size:12px;color:{SUB}">안 마신 소주</div><div class="num" style="font-size:18px;font-weight:800">3.4병</div></div>
    </div>
  </section>

  <section style="flex:1;padding:14px 16px 0;display:flex;flex-direction:column;gap:8px">
    <div style="display:flex;align-items:center;gap:10px;font-size:12px;color:{SUB}"><span style="flex:1;height:1px;background:#D8D0C2"></span>12월 6일 일요일<span style="flex:1;height:1px;background:#D8D0C2"></span></div>
    <div style="display:flex;justify-content:flex-end;align-items:flex-end;gap:6px">
      <span style="{time}">오후 6:41</span>
      <div style="background:{INK};color:#F8F4EC;border-radius:16px 4px 16px 16px;padding:10px 13px;font-size:15px;line-height:1.5;max-width:230px">오늘 회식 갔는데 사이다만 마셨어</div>
    </div>
    <div style="font-size:12px;color:{SUB};margin:4px 0 -2px 2px">간 대리</div>
    <div style="margin-left:-4px">{liver(124, ('wave', 'glasses', 'tie'), '손 흔드는 간 대리 스티커')}</div>
    <div style="display:flex;align-items:flex-end;gap:6px"><div style="{bubble}">사이다로 건배했다고? 오늘 나 좀 살 만하다.</div></div>
    <div style="display:flex;align-items:flex-end;gap:6px"><div style="{bubble}">다음에 부장님이 2차 가자고 하면 나 핑계 대. "간이 오늘 안 된대요."</div><span style="{time}">오후 6:43</span></div>
  </section>

  <section style="background:#F7F4EE;border-top:1px solid #DDD5C8;padding:14px 16px 18px">
    <div style="font-size:14px;font-weight:700">오늘은 어땠어?</div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px">
      <button style="height:48px;border:1.5px solid {INK};border-radius:10px;background:#FFFFFF;color:{INK};font-size:15px;font-weight:700">안 마셨어</button>
      <button style="height:48px;border:1.5px solid {INK};border-radius:10px;background:#FFFFFF;color:{INK};font-size:15px;font-weight:700">조금 마셨어</button>
      <button style="height:48px;border:1.5px solid {INK};border-radius:10px;background:#FFFFFF;color:{INK};font-size:15px;font-weight:700">많이 마셨어</button>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
      <button style="height:44px;padding:0;border:0;background:transparent;color:{RED_TXT};font-size:15px;font-weight:700;display:flex;align-items:center;gap:6px">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="{RED_TXT}" stroke-width="2.2" stroke-linecap="round"><path d="M3 9c3-3 6 3 9 0s6-3 9 0M3 15c3-3 6 3 9 0s6-3 9 0"/></svg>
        술 당길 때</button>
      <span style="font-size:12px;color:{SUB}">힘든 날엔 <a href="tel:15770199">1577-0199</a></span>
    </div>
  </section>
</div>'''
    return page('시안 3 간 대리', 'family=Gowun+Batang:wght@400', body)


for name, fn in [('1-calendar', calendar), ('2-receipt', receipt), ('3-chat', chat)]:
    with open(os.path.join(HERE, f'{name}.html'), 'w') as f:
        f.write(fn())
print('built')
