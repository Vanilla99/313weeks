# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=2,<3", "manifold3d==4.0.0"]
# ///
"""313 周后 · 桌面卡座，所有尺寸为毫米。
uv run --no-project stand_313.py
调宽槽口示例：uv run --no-project stand_313.py --gap 1.30 -o wide.stl
"""
from argparse import ArgumentParser
from math import tan, radians, hypot
from pathlib import Path
import struct
import numpy as np
from manifold3d import Manifold as Solid, CrossSection as Shape, OpType

WIDTH, DEPTH, RADIUS = 108.0, 44.0, 16.0
FRONT, BACK, FLOOR = 10.25, 18.0, 3.8
ANGLE, GAP, SLOT_Y = 10.0, 1.15, -4.0
# 斜面在 y = -6.6 处与前唇相接，顶边为小圆弧。
PITCH, EDGE, ROUND = 0.36, -6.6, 1.4
SLOPE = tan(radians(ANGLE))


def cap(shape, normal, dist):
    """Keep points where dot(normal, point) >= dist."""
    return shape.trim_by_plane(normal, dist / np.linalg.norm(normal))


def footprint(inset=0):
    rect = Shape.square((WIDTH - 2*RADIUS, DEPTH - 2*RADIUS), center=True)
    return rect.offset(RADIUS-inset, quality=112)


def round_hull(body, r):
    # Both operands are convex. Hull of their vertex sums gives a filleted shell.
    v = body.to_mesh64().vert_properties[:, :3]
    d = Solid.sphere(r, 52).to_mesh64().vert_properties[:, :3]
    return Solid.hull_points((v[:,None,:] + d[None,:,:]).reshape(-1,3))


def casing():
    # Expand two convex roofs by the same radius, joining below the slot.
    shell = footprint(ROUND).extrude(BACK-ROUND-0.90).translate((0,0,0.90))
    shell = cap(shell, (0,-.57,-1), -BACK-.57*1.6+ROUND*hypot(1,.57))
    a = cap(shell, (0,0,-1), -FRONT+ROUND)
    a = cap(a, (0,PITCH,-1), -FRONT+PITCH*EDGE+ROUND*hypot(1,PITCH))
    b = cap(shell, (0,1,-SLOPE), SLOT_Y-SLOPE*FLOOR+ROUND*hypot(1,SLOPE))
    return cap(round_hull(a,ROUND) + round_hull(b,ROUND), (0,0,1), 0.0)


def notch(gap):
    # gap measured perpendicular to the stock. Flared entrance on both cheeks.
    half = .5*gap*hypot(1,SLOPE)
    def edge(z, side, flare=0):
        return (SLOT_Y+(z-FLOOR)*SLOPE+side*(half+flare), z)
    section = [edge(FLOOR,-1), edge(FLOOR,1), edge(BACK-1.2,1),
               edge(BACK+.4,1,1.6), edge(BACK+2,1,1.6),
               edge(BACK+2,-1,.8), edge(FRONT+.1,-1,.8),
               edge(FRONT-.7,-1)]
    return Shape(section).extrude(WIDTH+4).transform(
        ((0,0,1,-WIDTH/2-2), (1,0,0,0), (0,1,0,0)))


def brush(x,y,r,quality=32):
    return Shape.circle(r,quality).translate((x,y))


def stroke(points, thickness):
    rings = [brush(x,y,thickness/2,20) for x,y in points]
    return Shape.batch_boolean([(a+b).hull() for a,b in zip(rings, rings[1:])], OpType.Add)


def engraving():
    # Hand-drawn monoline threes and a single rising stroke. No font files.
    bow = np.array([(-2.4,3.70), (3.6,3.70), (3.70,.50), (-.72,.03)])
    t = np.linspace(0,1,31)[:,None]
    arc = ((1-t)**3 * bow[0] + 3*(1-t)**2*t*bow[1]
           + 3*(1-t)*t*t*bow[2] + t**3 * bow[3])
    half = stroke(arc, 1.55)
    three = half + half.mirror((0,1))
    one = stroke([(-2.08,2.0),(.25,3.70),(.25,-3.7)],1.55)
    motif = three.translate((-7.75,0)) + one + three.translate((7.75,0))
    # Ends of the six-year span. Shallow negative relief needs no supports.
    line = stroke([(15.3,0),(38.0,0)],1.05) + brush(38.0,0,1.65,56)
    motif = motif + line + line.mirror((1,0))
    y0 = -13.75
    z0 = FRONT+(y0-EDGE)*PITCH
    cut = motif.extrude(1.55).translate((0,0,-1.00))
    # Cut straight down so even small details have vertical, printable walls.
    return cut.transform(((1,0,0,0),(0,1,0,y0),(0,PITCH,1,z0)))


def generate(gap=GAP):
    if not .85 <= gap <= 1.65:
        raise ValueError("Please use a gap between 0.85 and 1.65 mm")
    shape = (casing() - notch(gap) - engraving()).simplify(.0005)
    if shape.is_empty() or len(shape.decompose()) != 1 or shape.genus() != 0:
        raise ValueError("Unexpected part topology")
    return shape


def write_stl(shape, path):
    # Deterministic binary STL. No path, user name or machine-specific metadata.
    mesh = shape.to_mesh64()
    faces = np.asarray(mesh.tri_verts)
    points = np.array(mesh.vert_properties[:,:3], dtype="<f4", copy=True)
    points[np.abs(points[:,2]) < .0006,2] = 0.0
    tris = points[faces]
    a,b,c = tris.astype(np.float64).transpose(1,0,2)
    n = np.cross(b-a,c-a)
    norms = np.linalg.norm(n,axis=1)
    if np.any(norms <= 0) or not np.all(np.isfinite(tris)):
        raise ValueError("Degenerate or non-finite triangle")
    rows = np.zeros(len(tris), dtype=[("n","<f4",3),("p","<f4",(3,3)),("a","<u2")])
    rows["n"] = n/norms[:,None]
    rows["p"] = tris
    with path.open("wb") as out:
        out.write(b"313 WEEKS | desk calendar stand | units: mm".ljust(80,b" "))
        out.write(struct.pack("<I",len(rows)))
        out.write(rows.tobytes())


if __name__ == "__main__":
    cli = ArgumentParser(description="313 Weeks desk stand, millimetres")
    cli.add_argument("--gap", type=float, default=GAP, help="slot width in mm")
    cli.add_argument("-o", "--output", type=Path, default=Path("stand-313.stl"))
    args = cli.parse_args()
    part = generate(args.gap)
    write_stl(part, args.output)
    print(f"{args.output.name}  {part.num_tri()} triangles  {part.volume()/1000:.2f} cm³")
