"""Calcula por dónde pasa la pluma en cada letra de la firma y lo guarda en src/data/signatureStrokes.json.

Dibuja cada letra, la adelgaza hasta su línea central y recorre esa línea buscando siempre el giro más suave,
como haría una mano. La app usa esos trazos para descubrir la letra poco a poco. Solo hace falta repetirlo si
se cambia de fuente:

    pip install fonttools scikit-image pillow
    python scripts/trazos-firma.py
"""

import io
import json
import math
from pathlib import Path

import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt, label
from skimage.measure import approximate_polygon
from skimage.morphology import skeletonize

ROOT = Path(__file__).parent.parent
FONT = ROOT / "node_modules/@fontsource/mrs-saint-delafield/files/mrs-saint-delafield-latin-400-normal.woff"
OUTPUT = ROOT / "src/data/signatureStrokes.json"
CHARS = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-'’.&"
    "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝàáâãäåæçèéêëìíîïñòóôõöøùúûüýÿß"
)
SIZE = 600  # píxeles por cuadratín
PAD = 420
BASELINE = PAD + SIZE * 0.7
LOOK = 14  # píxeles que se miran para saber hacia dónde va un trazo
NEIGHBOURS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def render(font, ch):
    image = Image.new("L", (SIZE + PAD * 2, SIZE + PAD * 2))
    ImageDraw.Draw(image).text((PAD, BASELINE), ch, font=font, fill=255, anchor="ls")
    return np.array(image) > 127


def trace_edges(skeleton):
    """Divide la línea central en tramos que van de un extremo o cruce a otro."""
    pixels = set(zip(*np.nonzero(skeleton)))

    def around(p):
        found = [(p[0] + dy, p[1] + dx) for dy, dx in NEIGHBOURS if (p[0] + dy, p[1] + dx) in pixels]
        # Una diagonal sobra si ya se llega por un vecino recto.
        straight = {q for q in found if q[0] == p[0] or q[1] == p[1]}
        return [q for q in found if q in straight or not ({(p[0], q[1]), (q[0], p[1])} & straight)]

    links = {p: around(p) for p in pixels}
    nodes = {p for p, n in links.items() if len(n) != 2}
    edges, seen = [], set()

    def walk(start, following):
        path = [start, following]
        while path[-1] not in nodes and path[-1] != start:
            ahead = [q for q in links[path[-1]] if q != path[-2]]
            if not ahead:
                break
            path.append(ahead[0])
        return path

    for n in nodes:
        for q in links[n]:
            if (n, q) in seen:
                continue
            path = walk(n, q)
            seen |= {(path[0], path[1]), (path[-1], path[-2])}
            edges.append(path)
    covered = {p for e in edges for p in e} | nodes
    for p in sorted(pixels - covered, key=lambda p: p[1]):  # anillos sin extremos, como una «o»
        if p not in covered and links[p]:
            path = walk(p, links[p][0])
            covered |= set(path)
            edges.append(path)
    if not edges and pixels:  # un punto
        p = next(iter(pixels))
        edges.append([p, (p[0], p[1] + 1)])
    return edges


def prune(edges, thickness):
    """Quita las púas que deja el adelgazado en los bordes gruesos."""
    while True:
        ends = {}
        for e in edges:
            for p in (e[0], e[-1]):
                ends[p] = ends.get(p, 0) + 1

        def is_spur(e):
            free = [p for p in (e[0], e[-1]) if ends[p] == 1]
            joined = e[-1] if free and free[0] == e[0] else e[0]
            return len(free) == 1 and len(e) < thickness[joined] * 1.6 + 3

        spurs = [e for e in edges if is_spur(e)]
        if not spurs or len(edges) == 1:
            return edges
        edges = [e for e in edges if e is not min(spurs, key=len)]


def heading(path):
    a, b = path[0], path[min(LOOK, len(path) - 1)]
    return math.atan2(b[0] - a[0], b[1] - a[1])


def turn(a, b):
    return abs(math.atan2(math.sin(a - b), math.cos(a - b)))


def near(a, b):
    return abs(a[0] - b[0]) <= 2 and abs(a[1] - b[1]) <= 2


def write(edges, small):
    """Une los tramos en los trazos que haría una mano, de izquierda a derecha."""
    left, strokes = list(edges), []
    # Las mayúsculas se empiezan por arriba; las minúsculas, por el enlace de abajo.
    height = -0.15 if small else 0.5

    def directions():
        return [(i, p) for i, e in enumerate(left) for p in (e, e[::-1])]

    while left:
        options = directions()
        tips = [(i, p) for i, p in options if sum(near(p[0], q[0]) for _, q in options) == 1]
        i, stroke = min(tips or options, key=lambda o: o[1][0][1] + o[1][0][0] * height)
        stroke = list(stroke)
        left.pop(i)
        while True:
            back = heading(stroke[::-1]) + math.pi
            ahead = [(i, p) for i, p in directions() if near(p[0], stroke[-1])]
            if not ahead:
                break
            i, best = min(ahead, key=lambda o: turn(heading(o[1]), back))
            if turn(heading(best), back) > 2.4:
                break
            left.pop(i)
            stroke += best
        strokes.append(stroke)
    if small:
        # Las minúsculas terminan en el enlace con la siguiente letra, abajo a la derecha, y la raya va al final.
        strokes = [s[::-1] if starts_at_exit(s) or starts_at_tail(s) else s for s in strokes]
        right = max(p[1] for s in strokes for p in s)
        strokes.sort(key=lambda s: (is_bar(s), s[-1][1] > right - 8, s[0][1]))
    return strokes


def starts_at_exit(stroke):
    (y0, x0), (y1, x1) = stroke[0], stroke[-1]
    return (x0 > x1 + 20 and y0 > y1 - 60) or (x0 > x1 - 30 and y0 > y1 + 100)


def starts_at_tail(stroke):
    """Las letras con rabo, como la «g», empiezan arriba."""
    return stroke[0][0] > BASELINE + 60 and stroke[-1][0] < BASELINE


def is_bar(stroke):
    ys, xs = zip(*stroke)
    return max(xs) - min(xs) > 4 * (max(ys) - min(ys))


def glyph_strokes(ink, small):
    thickness = distance_transform_edt(ink)
    parts, count = label(ink, structure=np.ones((3, 3)))
    order = sorted(range(1, count + 1), key=lambda i: -(parts == i).sum())
    result = []
    for i in order:
        edges = prune(trace_edges(skeletonize(parts == i)), thickness)
        for stroke in write(edges, small):
            width = 2 * max(thickness[p] for p in stroke)
            line = approximate_polygon(np.array(stroke, float), 1.2)
            # El adelgazado se come las puntas: se alargan hasta el borde.
            for end, inner in ((0, 1), (-1, -2)):
                d = line[end] - line[inner]
                line[end] = line[end] + d / (np.hypot(*d) or 1) * width / 2
            result.append((line, width))
    return result


def coverage(ink, strokes, grow):
    mask = Image.new("1", ink.shape[::-1])
    draw = ImageDraw.Draw(mask)
    for line, width in strokes:
        w = width * 1.25 + grow
        points = [(x, y) for y, x in line]
        draw.line(points, fill=1, width=round(w), joint="curve")
        for x, y in points:
            draw.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=1)
    return (np.array(mask) & ink).sum() / ink.sum()


def main():
    source = TTFont(FONT)
    cmap, metrics = source.getBestCmap(), source["hmtx"]
    source.flavor = None
    buffer = io.BytesIO()
    source.save(buffer)
    buffer.seek(0)
    font = ImageFont.truetype(buffer, SIZE)
    scale = source["head"].unitsPerEm / SIZE
    glyphs = {}
    for ch in CHARS:
        ink = render(font, ch)
        strokes = glyph_strokes(ink, ch.islower())
        grow = 6
        while coverage(ink, strokes, grow) < 0.998 and grow < 30:
            grow += 2
        if coverage(ink, strokes, grow) < 0.99:
            print(f"{ch}: los trazos solo cubren el {coverage(ink, strokes, grow):.1%}")
        out = []
        for line, width in strokes:
            xy = [(round((x - PAD) * scale), round((y - BASELINE) * scale)) for y, x in line]
            length = sum(math.dist(a, b) for a, b in zip(xy, xy[1:]))
            out.append([round((width * 1.25 + grow) * scale), round(length), "M" + " ".join(f"{x},{y}" for x, y in xy)])
        glyphs[ch] = [metrics[cmap[ord(ch)]][0], out]
    OUTPUT.write_text(json.dumps(glyphs, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8")
    print(f"{len(glyphs)} letras, {OUTPUT.stat().st_size // 1024} kB")


if __name__ == "__main__":
    main()
