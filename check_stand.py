# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["numpy==2.5.5", "manifold3d==4.0.0"]
# ///
"""Check the published binary STL in memory. Run with uv run --no-project check_stand.py."""

from math import atan, cos, degrees, radians, sin, tan
from pathlib import Path

import manifold3d as md
import numpy as np


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_stand():
    path = Path(__file__).resolve().parent / "assets" / "stand-313.stl"
    raw = path.read_bytes()
    count = int.from_bytes(raw[80:84], "little")
    require(count > 0 and len(raw) == 84 + 50 * count, "Invalid binary STL length")
    record = np.dtype([("normal", "<f4", 3), ("xyz", "<f4", (3, 3)), ("tag", "<u2")])
    triangles = np.frombuffer(raw, record, offset=84)["xyz"]
    require(np.isfinite(triangles).all(), "Non-finite vertex")
    # Merge only exact duplicates. Do not repair, scale or otherwise edit the mesh.
    vertices, indices = np.unique(triangles.reshape(-1, 3), axis=0, return_inverse=True)
    faces = indices.reshape(-1, 3).astype(np.uint32)
    require(len(np.unique(np.sort(faces, axis=1), axis=0)) == count, "Duplicate face")
    a, b, c = triangles.astype(float).transpose(1, 0, 2)
    normals = np.cross(b - a, c - a)
    twice_area = np.linalg.norm(normals, axis=1)
    require(np.all(twice_area > 0), "Zero-area face")
    edges = np.column_stack((faces.ravel(), np.roll(faces, -1, axis=1).ravel()))
    _, edge_id, uses = np.unique(np.sort(edges, axis=1), axis=0,
                                 return_inverse=True, return_counts=True)
    orientation = np.where(edges[:, 0] < edges[:, 1], 1, -1)
    require(np.all(uses == 2), "Open or non-manifold edge")
    require(np.all(np.bincount(edge_id, orientation) == 0), "Inconsistent winding")
    solid = md.Manifold(md.Mesh(vertices, faces))
    require(len(solid.decompose()) == 1 and solid.genus() == 0 and solid.volume() > 0,
            "Expected one solid with no through holes")
    require(np.allclose(solid.bounding_box(), [-54, -22, 0, 54, 22, 18], atol=1e-4, rtol=0),
            "Unexpected dimensions or orientation")
    bed = np.max(triangles[:, :, 2], axis=1) == 0
    require(twice_area[bed].sum() / 2 > 4000, "Insufficient flat base area")
    require(np.all(normals[~bed, 2] / twice_area[~bed] >= -0.7072),
            "Found an unsupported face steeper than the 45-degree design limit")
    print(f"One closed shell, consistent winding, {count:,} faces, {solid.volume():,.2f} mm³")
    print("Bounds 108 × 44 × 18 mm, flat base at Z = 0")
    return solid, vertices.astype(float)


def measure_slot(solid, vertices):
    # The digits make extra short contours. Only the two long walls span over 100 mm.
    heights = np.array([4.0, 5.5, 8.0, 9.3])
    walls = []
    for z in heights:
        loops = [p for p in solid.slice(z).to_polygons() if np.ptp(p[:, 0]) > 100]
        require(len(loops) == 2, f"Missing slot at Z = {z} mm")
        front, rear = sorted(loops, key=lambda p: p[:, 1].mean())
        walls.append((front[:, 1].max(), rear[:, 1].min()))
    walls = np.array(walls)
    slope, intercept = np.polyfit(heights, walls.mean(axis=1), 1)
    angle = atan(slope)
    require(abs(degrees(angle) - 10) < .01, "Unexpected slot angle")
    gaps = (walls[:, 1] - walls[:, 0]) * cos(angle)
    require(np.all(np.abs(gaps - 1.15) < .001), "Unexpected slot clearance")
    for z, gap in zip(heights, gaps):
        print(f"Z = {z:4.1f} mm    gap normal to walls = {gap:.4f} mm")

    # Signed Y offset from the measured centre line. The rear bevel starts where
    # the straight rear wall ends. Both straight walls begin at the slot floor.
    offset = vertices[:, 1] - slope * vertices[:, 2] - intercept
    half = gaps.mean() / (2 * cos(angle))
    front_z = vertices[np.abs(offset + half) < .0001, 2]
    rear_z = vertices[np.abs(offset - half) < .0001, 2]
    floor, stop = rear_z.min(), rear_z.max()
    lip = vertices[offset < 0, 2].max()
    require(abs(front_z.min() - floor) < .001, "Uneven slot floor")
    require(np.allclose([floor, lip, stop], [3.8, 10.25, 16.8], atol=.001, rtol=0),
            "Unexpected card contact geometry")
    print(f"Slot {degrees(angle):.2f}° from vertical, floor {floor:.2f} mm, lip {lip:.2f} mm")
    return angle, intercept + slope * floor, half, floor, lip, stop


def check_card(solid, thickness, angle, center, half, floor, lip, stop):
    # The local origin is the front bottom edge of a centred 135 × 90 mm card.
    def check_pose(theta, y, lift=0.0):
        s, c = sin(theta), cos(theta)
        z = floor + lift + thickness * s
        card = md.Manifold.cube((135, thickness, 90)).transform(
            ((1, 0, 0, -67.5), (0, c, s, y), (0, -s, c, z)))
        overlap = (solid ^ card).volume()  # manifold3d uses ^ for intersection.
        require(abs(overlap) < .0001, f"Card collision at {lift:.1f} mm lift")
        return card

    slope = tan(angle)
    for lift in range(18, -1, -1):
        y = center + slope * (lift + thickness * sin(angle)) - thickness / (2 * cos(angle))
        check_pose(angle, y, lift)

    # Find the limiting tilt. Bottom front touches the lower guide, and the
    # card's rear face touches the straight back wall just below its bevel.
    run = stop - floor
    rear_limit = center + half + slope * run
    low, high = angle, radians(20)
    for _ in range(44):
        theta = (low + high) / 2
        y = center - half + slope * thickness * sin(theta)
        if y + thickness * cos(theta) + run * tan(theta) > rear_limit:
            high = theta
        else:
            low = theta
    card = check_pose(theta, y)
    bounds = card.bounding_box()
    require(abs((bounds[1] + bounds[4]) / 2) < 20, "Card centre outside base margin")
    cover = (lip - floor) / cos(theta)  # Conservative distance along the card.
    require(cover < 6.7, "Front lip would cover too much of the card")
    print(f"{thickness:.2f} mm stock    19 insertion poses + tilt {degrees(theta):.2f}°"
          f"    front cover bound ≈ {cover:.3f} mm")


if __name__ == "__main__":
    stand, points = read_stand()
    slot = measure_slot(stand, points)
    for stock in (0.25, 0.40, 0.50):
        check_card(stand, stock, *slot)
    print("PASS — digital geometry only. No physical print or fit test.")
