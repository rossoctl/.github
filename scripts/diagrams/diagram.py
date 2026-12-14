"""Draw rossoctl docs diagrams as SVG, in one visual language.

Each diagram is described in Python (boxes, groups, arrows, on a grid you place
by hand) and rendered twice: `<name>-light.svg` and `<name>-dark.svg`. Pages
show the right one with GitHub's image fragments, which GitHub and Docusaurus
both honour:

    ![Alt text](assets/moca-architecture-light.svg#gh-light-mode-only)
    ![Alt text](assets/moca-architecture-dark.svg#gh-dark-mode-only)

The tokens below match the landing page (src/css/custom.css): neutral cards
with a thin border, red for rossoctl components, red-outlined groups with a
small uppercase label, grey arrows.

Usage: python3 scripts/diagrams/render.py <out-dir> [name ...]
"""
from dataclasses import dataclass, field
from html import escape

FONT = "'IBM Plex Sans', 'Helvetica Neue', Arial, sans-serif"
MONO = "'IBM Plex Mono', 'SFMono-Regular', Menlo, monospace"

THEMES = {
    'light': dict(node_bg='#ffffff', node_border='#c6c6c6', title='#161616', sub='#525252',
                  accent='#ee0000', accent_bg='#ffffff', group_bg='#fff6f6', line='#8d8d8d',
                  label='#6f6f6f', ext_border='#a8a8a8', ext_bg='none'),
    'dark': dict(node_bg='#1c1c1c', node_border='#525252', title='#f4f4f4', sub='#a8a8a8',
                 accent='#ff4d4d', accent_bg='#1c1c1c', group_bg='#221416', line='#8d8d8d',
                 label='#a8a8a8', ext_border='#6f6f6f', ext_bg='none'),
}


@dataclass
class Box:
    id: str
    x: float
    y: float
    w: float
    h: float
    title: str
    sub: str = ''          # one or more lines, separated by \n
    kind: str = 'node'     # node | accent | ext
    shape: str = 'rect'    # rect | store (a database cylinder)


@dataclass
class Group:
    x: float
    y: float
    w: float
    h: float
    label: str
    kind: str = 'accent'   # accent | plain


@dataclass
class Arrow:
    points: list            # [(x, y), ...]
    label: str = ''
    label_at: tuple = None  # (x, y), text anchor middle
    both: bool = False
    dashed: bool = False


@dataclass
class Diagram:
    name: str
    width: int
    height: int
    title: str               # accessible name
    boxes: list = field(default_factory=list)
    groups: list = field(default_factory=list)
    arrows: list = field(default_factory=list)
    notes: list = field(default_factory=list)  # (x, y, text, anchor)


def _text(x, y, s, size, color, weight=400, font=FONT, anchor='middle', spacing=None):
    ls = f' letter-spacing="{spacing}"' if spacing else ''
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{font}" font-size="{size}" '
            f'font-weight="{weight}" fill="{color}" text-anchor="{anchor}"{ls}>{escape(s)}</text>')


def render(d: Diagram, theme: str) -> str:
    t = THEMES[theme]
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {d.width} {d.height}" '
           f'width="{d.width}" height="{d.height}" role="img" aria-label="{escape(d.title)}">',
           f'<title>{escape(d.title)}</title>',
           '<defs>'
           f'<marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
           f'orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="{t["line"]}"/></marker>'
           '</defs>']
    for g in d.groups:
        stroke = t['accent'] if g.kind == 'accent' else t['node_border']
        fill = t['group_bg'] if g.kind == 'accent' else 'none'
        out.append(f'<rect x="{g.x}" y="{g.y}" width="{g.w}" height="{g.h}" rx="10" '
                   f'fill="{fill}" stroke="{stroke}" stroke-width="1"/>')
        out.append(_text(g.x + 16, g.y + 22, g.label.upper(), 11, stroke, 500, MONO, 'start', '1.2'))
    for a in d.arrows:
        pts = ' '.join(f'{x:.1f},{y:.1f}' for x, y in a.points)
        dash = ' stroke-dasharray="4 3"' if a.dashed else ''
        start = ' marker-start="url(#a)"' if a.both else ''
        out.append(f'<polyline points="{pts}" fill="none" stroke="{t["line"]}" stroke-width="1.4"'
                   f'{dash}{start} marker-end="url(#a)"/>')
        if a.label:
            lx, ly = a.label_at or a.points[len(a.points) // 2]
            out.append(_text(lx, ly, a.label, 11, t['label'], 400, MONO))
    for b in d.boxes:
        if b.kind == 'accent':
            stroke, fill, sw = t['accent'], t['accent_bg'], 1.5
        elif b.kind == 'ext':
            stroke, fill, sw = t['ext_border'], t['ext_bg'], 1
        else:
            stroke, fill, sw = t['node_border'], t['node_bg'], 1
        dash = ' stroke-dasharray="4 3"' if b.kind == 'ext' else ''
        if b.shape == 'store':
            ry = 7
            out.append(f'<path d="M{b.x},{b.y+ry} a{b.w/2},{ry} 0 0 1 {b.w},0 v{b.h-2*ry} '
                       f'a{b.w/2},{ry} 0 0 1 -{b.w},0 z" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
            out.append(f'<path d="M{b.x},{b.y+ry} a{b.w/2},{ry} 0 0 0 {b.w},0" fill="none" '
                       f'stroke="{stroke}" stroke-width="{sw}"/>')
        else:
            out.append(f'<rect x="{b.x}" y="{b.y}" width="{b.w}" height="{b.h}" rx="6" '
                       f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines = [l for l in b.sub.split('\n') if l] if b.sub else []
        block = 18 + 16 * len(lines)
        cy = b.y + b.h / 2 - block / 2 + 13 + (4 if b.shape == 'store' else 0)
        out.append(_text(b.x + b.w / 2, cy, b.title, 14, t['title'], 600))
        for i, l in enumerate(lines):
            out.append(_text(b.x + b.w / 2, cy + 18 + 16 * i, l, 12, t['sub']))
    for (x, y, s, anchor) in d.notes:
        out.append(_text(x, y, s, 12, t['sub'], 400, FONT, anchor))
    out.append('</svg>')
    return '\n'.join(out) + '\n'
