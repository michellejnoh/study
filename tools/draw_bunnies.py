"""손으로 그린 붓선 토끼 시안을 SVG로 만듭니다.
선 굵기가 구간마다 달라지고, 가장자리가 거칠고, 군데군데 펜을 뗀 자국이 남습니다.
python3 tools/draw_bunnies.py  ->  concepts/*.svg
"""
import math, random, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'concepts')
INK = '#2a2321'
PINK = '#ecd7d0'
PINK_IN = '#dfb4ab'
ROSE = '#c88c83'


class Noise:
    def __init__(self, seed):
        r = random.Random(seed)
        self.v = [r.random() for _ in range(512)]

    def __call__(self, x):
        i = math.floor(x)
        f = x - i
        a, b = self.v[i % 512], self.v[(i + 1) % 512]
        f = f * f * (3 - 2 * f)
        return a + (b - a) * f


def catmull(pts, steps=10, closed=False):
    out = []
    n = len(pts)
    segs = n if closed else n - 1
    for i in range(segs):
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[0]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else pts[-1]
        for s in range(steps):
            t = s / steps
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3) for k in (0, 1)))
    if not closed:
        out.append(pts[-1])
    return out


def fmt(pts):
    return 'M' + ' L'.join('%.1f %.1f' % p for p in pts) + 'Z'


class Pen:
    def __init__(self, seed):
        self.r = random.Random(seed)
        self.seed = seed
        self.parts = []

    def stroke(self, pts, w=5.0, fuzz=0.0, taper=0.35, dry=0.3):
        r = self.r
        n1, n2, n3, n4 = (Noise(r.randint(0, 9999)) for _ in range(4))
        line = catmull(pts, 10)
        # 중심선을 살짝 흔들어 손떨림
        L = [0.0]
        for i in range(1, len(line)):
            L.append(L[-1] + math.dist(line[i], line[i - 1]))
        tot = L[-1] or 1
        left, right = [], []
        for i, p in enumerate(line):
            a = line[max(0, i - 1)]
            b = line[min(len(line) - 1, i + 1)]
            dx, dy = b[0] - a[0], b[1] - a[1]
            d = math.hypot(dx, dy) or 1
            nx, ny = -dy / d, dx / d
            t = L[i] / tot
            s = L[i]
            wob = (n3(s / 30) - .5) * 1.0 + ((n4(s / 6.5) - .5) * 2.2 * fuzz if fuzz else 0)
            cx, cy = p[0] + nx * wob, p[1] + ny * wob
            tp = min(1, t / taper if taper else 1, (1 - t) / taper if taper else 1)
            tp = 0.25 + 0.75 * (tp * tp * (3 - 2 * tp))
            ww = w * (0.55 + 0.6 * n1(s / 34) + 0.22 * n2(s / 12)) * tp
            left.append((cx + nx * (ww / 2 + r.uniform(-.25, .45)), cy + ny * (ww / 2 + r.uniform(-.25, .45))))
            right.append((cx - nx * (ww / 2 + r.uniform(-.25, .45)), cy - ny * (ww / 2 + r.uniform(-.25, .45))))
        self.parts.append('<path d="%s"/>' % fmt(left + right[::-1]))
        # 마른 붓: 옆으로 갈라지는 가는 선
        if dry and r.random() < dry and len(line) > 12:
            i0 = r.randint(0, len(line) // 2)
            i1 = min(len(line), i0 + r.randint(len(line) // 4, len(line) // 2 + 2))
            off = r.choice([-1, 1]) * w * r.uniform(.8, 1.3)
            seg = []
            for i in range(i0, i1):
                a = line[max(0, i - 1)]; b = line[min(len(line) - 1, i + 1)]
                dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1
                seg.append((line[i][0] - dy / d * off, line[i][1] + dx / d * off))
            if len(seg) > 3:
                self.stroke_simple(seg, w * .28)

    def stroke_simple(self, line, w):
        left, right = [], []
        for i, p in enumerate(line):
            a = line[max(0, i - 1)]; b = line[min(len(line) - 1, i + 1)]
            dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1
            nx, ny = -dy / d, dx / d
            t = i / (len(line) - 1)
            ww = w * math.sin(math.pi * t) + .3
            left.append((p[0] + nx * ww / 2, p[1] + ny * ww / 2))
            right.append((p[0] - nx * ww / 2, p[1] - ny * ww / 2))
        self.parts.append('<path d="%s"/>' % fmt(left + right[::-1]))

    def blob(self, cx, cy, rx, ry, rot=0, jit=.18, n=9):
        r = self.r
        pts = []
        for i in range(n):
            a = i / n * math.tau
            k = 1 + r.uniform(-jit, jit)
            x, y = math.cos(a) * rx * k, math.sin(a) * ry * k
            c, s = math.cos(rot), math.sin(rot)
            pts.append((cx + x * c - y * s, cy + x * s + y * c))
        self.parts.append('<path d="%s"/>' % fmt(catmull(pts, 6, closed=True)))


def rot(pts, c, deg):
    a = math.radians(deg)
    co, si = math.cos(a), math.sin(a)
    return [(c[0] + (x - c[0]) * co - (y - c[1]) * si, c[1] + (x - c[0]) * si + (y - c[1]) * co) for x, y in pts]


def ellipse_pts(cx, cy, rx, ry, rotd, a0, a1, n=10):
    out = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        x, y = math.cos(a) * rx, math.sin(a) * ry
        r = math.radians(rotd)
        out.append((cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r)))
    return out


def bunny(name, seed=1, fill=False, bow=True, tilt=0, ear_l=0, ear_r=0, eyes='dot', wave=False, blush=False, ink=INK, misreg=(5, 4)):
    pen = Pen(seed)
    fills = []
    NECK = (255, 360)

    def Wd(pts, k=1.16):  # 몸은 통통하게
        return [(257 + (x - 257) * k, y) for x, y in pts]

    def ear(pts, base):  # 귀는 짧고 넓게
        return [(base[0] + (x - base[0]) * 1.18, base[1] + (y - base[1]) * .8) for x, y in pts]

    def H(pts):  # 머리에 붙은 것들은 같이 기울어짐
        return rot(pts, NECK, tilt)

    EL_BASE, ER_BASE = (226, 246), (284, 242)
    ear_l_out = [(207, 256), (182, 222), (162, 176), (152, 128), (157, 104), (178, 112), (210, 150), (240, 198), (247, 238)]
    ear_r_out = [(268, 236), (271, 192), (298, 144), (326, 108), (342, 101), (348, 126), (340, 172), (322, 216), (301, 250)]
    ear_l_in = [(176, 128), (192, 168), (220, 214)]
    ear_r_in = [(334, 122), (322, 164), (304, 208)]
    L = lambda p: H(rot(ear(p, EL_BASE), EL_BASE, -ear_l))
    R = lambda p: H(rot(ear(p, ER_BASE), ER_BASE, ear_r))

    head = [(206, 252), (196, 281), (193, 313), (203, 340), (226, 357), (258, 362), (289, 352), (305, 326), (305, 291), (299, 254)]
    top = [(236, 242), (254, 235), (272, 238)]
    body_fill = [(214, 350), (180, 374), (166, 410), (168, 460), (184, 496), (226, 526), (262, 532), (300, 524), (334, 496), (348, 440), (344, 390), (318, 356), (300, 346)]
    if wave:
        body_fill = [(214, 350), (188, 396), (176, 448), (178, 480), (196, 506), (230, 528), (262, 532), (300, 522), (332, 494), (340, 440), (322, 384), (300, 346)]

    # ---------- 색 (선과 살짝 어긋나게) ----------
    if fill:
        dx, dy = misreg
        def F(pts, col):
            fills.append('<path d="%s" fill="%s"/>' % (fmt(catmull([(x + dx, y + dy) for x, y in pts], 8, closed=True)), col))
        F(L(ear_l_out), PINK); F(R(ear_r_out), PINK)
        F(L([(178, 122), (190, 160), (214, 205), (226, 222), (216, 188), (196, 146)]), PINK_IN)
        F(R([(336, 116), (326, 158), (306, 206), (316, 196), (332, 160)]), PINK_IN)
        F([(222, 515), (236, 544), (280, 546), (300, 515)], PINK)
        F(body_fill, PINK)
        F(ellipse_pts(174, 540, 64, 43, -18, 0, 350, 14)[:-1], PINK)
        F(ellipse_pts(342, 548, 66, 43, 14, 0, 350, 14)[:-1], PINK)
        if wave:
            F([(300, 380), (322, 352), (338, 328), (352, 312), (367, 309), (374, 322), (364, 343), (346, 368), (334, 404)], PINK)
        F(H(head + top[::-1]), PINK)
        if blush:
            for c in H([(214, 330), (296, 328)]):
                fills.append('<ellipse cx="%.1f" cy="%.1f" rx="13" ry="8" fill="#e5a59b" opacity=".55"/>' % (c[0] + dx, c[1] + dy))

    # ---------- 귀 ----------
    s = pen.stroke
    lo, ro = L(ear_l_out), R(ear_r_out)
    s(lo[:6], w=6.5, taper=.2)
    s(lo[4:], w=5.5, taper=.25)
    s(L(ear_l_in), w=3, taper=.4, dry=0)
    s(L([(181, 140), (197, 178)]), w=2.2, taper=.5, dry=0)
    s(ro[:5], w=5.5, taper=.25)
    s(ro[3:], w=6, taper=.2)
    s(R(ear_r_in), w=3.2, taper=.4, dry=0)
    # 귀 뿌리의 진한 먹
    s(H([(207, 254), (220, 244), (236, 240)]), w=7.5, taper=.35, dry=0)
    s(H([(270, 238), (286, 243), (299, 252)]), w=8, taper=.3, dry=0)

    # ---------- 머리 ----------
    hd = H(head)
    s(hd[:5], w=6, fuzz=1.6, taper=.2)
    s(hd[4:], w=6.5, fuzz=1.6, taper=.2)
    s(H(top), w=4, fuzz=1.2, taper=.35, dry=0)
    # 볼 털 몇 가닥
    s(H([(199, 322), (191, 330)]), w=3, taper=.5, dry=0)
    s(H([(303, 314), (311, 320)]), w=3, taper=.5, dry=0)

    # ---------- 얼굴 ----------
    if eyes == 'dot':
        for (x, y, rx, ry) in [(229, 301, 5.7, 6.7), (281, 298, 5.5, 6.9)]:
            c = H([(x, y)])[0]
            pen.blob(c[0], c[1], rx, ry, jit=.12)
    else:
        s(H([(220, 300), (229, 305), (238, 300)]), w=3, taper=.4, dry=0)
        s(H([(272, 297), (281, 302), (290, 297)]), w=3, taper=.4, dry=0)
    nose = H([(247, 318), (256, 316), (264, 318), (256, 327)])
    pen.parts.append('<path d="%s"/>' % fmt(catmull(nose, 5, closed=True)))
    s(H([(256, 326), (256, 335)]), w=2.6, taper=.3, dry=0)
    s(H([(256, 335), (249, 340)]), w=2.4, taper=.3, dry=0)
    s(H([(256, 335), (263, 339)]), w=2.4, taper=.3, dry=0)

    # ---------- 리본 (윤곽선 + 굵기 변화) ----------
    bow_svg = ''
    if bow:
        bfill = '#d9a199' if fill else '#ffffff'
        bdx, bdy = (2, 1.5) if fill else (0, 0)
        tail_l = [(258, 377), (252, 392), (243, 407), (249, 411), (254, 404), (259, 411), (265, 394), (263, 379)]
        tail_r = [(266, 377), (274, 391), (285, 402), (292, 397), (287, 391), (293, 386), (280, 378)]
        loop_l = [(258, 371), (244, 359), (231, 356), (224, 366), (228, 380), (242, 385), (258, 377)]
        loop_r = [(266, 370), (278, 355), (294, 352), (301, 363), (295, 378), (280, 382), (266, 376)]
        knot = [(256, 368), (263, 365), (269, 369), (268, 377), (261, 380), (255, 376)]
        bp = Pen(seed + 77)
        bf = []
        for shape in (tail_l, tail_r, loop_l, loop_r, knot):
            bf.append('<path d="%s" fill="%s"/>' % (fmt(catmull([(x + bdx, y + bdy) for x, y in shape], 6, closed=True)), bfill))
            bp.stroke(shape + [shape[0], shape[1]], w=3.2, taper=.12, dry=0)
        bp.stroke([(254, 372), (241, 366), (233, 368)], w=1.8, taper=.4, dry=0)
        bp.stroke([(270, 371), (284, 363), (292, 362)], w=1.8, taper=.4, dry=0)
        bow_svg = ''.join(bf) + '<g fill="%s">%s</g>' % (ink, ''.join(bp.parts))

    # ---------- 몸, 팔 (어깨에서 팔 끝까지 한 줄) ----------
    s([(214, 352), (195, 360), (178, 376), (168, 400), (166, 428), (170, 454), (177, 474), (186, 488), (199, 490), (208, 480), (210, 460), (206, 438), (203, 418)], w=6, fuzz=.6, taper=.12)
    s([(186, 470), (193, 479)], w=2.4, taper=.5, dry=0)
    if wave:
        s([(300, 348), (320, 358), (336, 340), (352, 316), (367, 309), (375, 322), (365, 346), (350, 372), (346, 404), (348, 440), (342, 470)], w=6, fuzz=.6, taper=.12)
        s([(362, 316), (368, 322)], w=2.4, taper=.5, dry=0)
    else:
        s([(300, 348), (320, 357), (337, 374), (347, 400), (349, 428), (345, 455), (339, 474), (332, 488), (319, 492), (308, 484), (305, 464), (307, 442), (311, 421)], w=6, fuzz=.6, taper=.12)
        s([(331, 474), (325, 483)], w=2.4, taper=.5, dry=0)
    s([(196, 492), (204, 508)], w=4, taper=.3, dry=0)
    s([(320, 494), (315, 510)], w=4, taper=.3, dry=0)
    s([(234, 541), (257, 543), (281, 541)], w=4.5, taper=.3, dry=0)

    # ---------- 발 ----------
    lf = ellipse_pts(174, 540, 64, 43, -18, -10, 300, 12)
    s(lf[:7], w=7, fuzz=1.8, taper=.15)
    s(lf[6:], w=6, fuzz=1.8, taper=.2)
    s(ellipse_pts(162, 546, 30, 22, -18, 120, 250, 6), w=4, taper=.3, dry=0)
    s([(148, 532), (154, 540)], w=2.4, taper=.5, dry=0)
    rf = ellipse_pts(342, 548, 66, 43, 14, 190, 520, 13)
    s(rf[:7], w=6.5, fuzz=1.8, taper=.15)
    s(rf[6:], w=7, fuzz=1.8, taper=.2)
    s(ellipse_pts(348, 538, 34, 18, 14, 200, 320, 6), w=4, taper=.3, dry=0)

    # 종이 위 먹 얼룩 몇 점
    for (x, y, r_) in [(118, 300, 1.3), (402, 470, 1.1), (360, 130, .9)]:
        pen.blob(x, y, r_, r_)

    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 50 400 560">'
           '<defs><filter id="ink" x="-5%%" y="-5%%" width="110%%" height="110%%">'
           '<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="%d" result="n"/>'
           '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter></defs>'
           '%s<g fill="%s" filter="url(#ink)">%s</g>%s</svg>') % (seed, ''.join(fills), ink, ''.join(pen.parts), bow_svg)
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name + '.svg'), 'w') as f:
        f.write(svg)


if __name__ == '__main__':
    bunny('1-ink', seed=3)
    bunny('2-ink-pink', seed=3, fill=True)
    bunny('3-tilt', seed=11, fill=True, bow=False, tilt=-9, ear_l=22, ear_r=-4, blush=True)
    bunny('4-sleepy', seed=21, fill=True, tilt=6, ear_l=34, ear_r=30, eyes='sleep')
    bunny('5-wave', seed=31, fill=True, wave=True, ear_r=-8, blush=True, misreg=(-4, 5))
    bunny('6-brown-ink', seed=41, fill=True, bow=True, ink='#6b4f48', ear_l=10, misreg=(0, 0))
