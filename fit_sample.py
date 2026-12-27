# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=2,<3", "manifold3d==4.0.0"]
# ///
"""Clip the 313 Weeks stand for a slot fit test, keeping the bed at Z = 0.

Place beside stand_313.py and run: uv run --no-project fit_sample.py
For a custom clearance use the same --gap value on both scripts.
"""
from argparse import ArgumentParser
from pathlib import Path

from manifold3d import Manifold
from stand_313 import BACK, GAP, generate, write_stl


def sample(stand):
    # Y = -9 clears the engraving. Extend the cutter past the bed and roof
    # so neither entrance bevel, wall nor the floor is re-drawn or scaled.
    block = Manifold.cube((12, 14, BACK + 2)).translate((-6, -9, -1))
    part = (stand ^ block).simplify(1e-6)  # ^ is a solid intersection.
    if part.is_empty() or len(part.decompose()) != 1 or part.genus() != 0:
        raise ValueError("Expected one connected fit sample")
    return part


if __name__ == "__main__":
    cli = ArgumentParser(description="313 Weeks slot fit sample, millimetres")
    cli.add_argument("--gap", type=float, default=GAP, help="clearance normal to the walls")
    cli.add_argument("-o", "--output", type=Path, default=Path("fit-sample.stl"))
    args = cli.parse_args()
    full = generate(args.gap)
    part = sample(full)
    write_stl(part, args.output)
    print(f"{args.output.name}  12 × 14 × {BACK:g} mm  gap {args.gap:g} mm")
    print(f"Solid volume {part.volume():.2f} mm³ "
          f"({part.volume() / full.volume():.3%} of the stand).")
