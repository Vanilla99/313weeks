# Making the 313 Weeks stand

The two dots on the base mark the same calendar date in 2021 and 2027, exactly 313 weeks apart. The low front lip keeps the bottom line of the calendar visible.

**This design has not been physically printed or fit-tested.** The preview is a render of the STL.

## Test the slot first

![The slot seen from the side](assets/slot-check.svg)

Use [fit-sample.stl](assets/fit-sample.stl) to test a cut from the middle of the same model. It measures 12 × 14 × 18 mm and retains the slot, bevels, floor and flat base. Its solid volume is about 4.5% of the stand. Check your slicer for actual filament and time estimates.

Print at 100% with the settings you intend to use. Hold the sample and insert a 10 mm strip of your card. This checks local clearance. It cannot tell you whether a full card will curl or tip. To try another gap, keep both scripts together and use matching widths in millimetres. For instance, for a wider slot run

```sh
uv run --no-project fit_sample.py --gap 1.30 -o sample-wide.stl
uv run --no-project stand_313.py --gap 1.30 -o stand-wide.stl
```

## Print and assemble

1. Open [stand-313.stl](assets/stand-313.stl) in your slicer. Choose millimetres and 100% scale. The single piece should measure **108 × 44 × 18 mm**.
2. Place the flat base on the bed with the slot facing up. Suggested starting settings are PLA, a 0.4 mm nozzle, 0.16–0.20 mm layers, three walls, four top and bottom layers, 15% infill and no supports. Check that the slot stays open in the layer preview.
3. Face the engraved 313 toward you. Tilt one **135 × 90 mm** landscape card slightly back and slide it in gently. Centre it left to right. Use 0.25–0.50 mm stock, including any paper and backing. Leave the bottom 8 mm blank.

## Reproduce the geometry check

Install [uv](https://docs.astral.sh/uv/getting-started/installation/) and run this command from the repository root. The first run may download Python and dependencies.

```sh
uv run --no-project check_stand.py
```

The script reads the supplied STL without modifying it. It checks mesh closure, winding, dimensions and overhangs. Four horizontal slices give a **1.15 mm** gap perpendicular to walls tilted **10°** from vertical.

For each of three rigid card thicknesses, it checks 19 insertion positions and a limiting tilt. Estimated front coverage stays below **6.65 mm**. These sampled checks cannot predict printer tolerances, paper curl, friction or tipping in use.
