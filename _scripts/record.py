"""Regenerate the browser replay from Lean 4.12.0 using python3 _scripts/record.py."""
import json
from pathlib import Path
import re
import subprocess
import tempfile
import sys

root = Path(__file__).resolve().parents[1]
source = (root / "proofs/Oblak.lean").read_text()
lines = source.splitlines()
starts = ["def stores", "theorem fleet_risk", "def readJ", "def readO",
          "theorem initials", "  exact front hr down", "-- Export"]
offsets = [next(i for i, line in enumerate(lines) if line.startswith(s)) for s in starts]
frames = []
instrumented = lines[:offsets[0]]
for start, stop in zip(offsets, offsets[1:]):
    excerpt = lines[start:stop]
    while not excerpt[-1] or excerpt[-1].startswith("--"):
        excerpt.pop()
    frames.append({"line": start+1, "code": excerpt, "states": {}})
    in_proof = start == offsets[-2]
    for i, line in enumerate(lines[start:stop]):
        instrumented.append(line)
        # Trace after complete tactic lines, never inside a multiline expression.
        in_proof = in_proof or line.endswith(":= by")
        if not in_proof:
            continue
        if not line.endswith(":= by") and not (
            line.startswith("  ") and not lines[start+i+1].startswith("    ")
            and i < len(excerpt)):
            continue
        instrumented.extend([f'  trace "FRAME {len(frames)-1} {i}"', '  trace_state'])

def lean(path):
    result = subprocess.run(["lean", str(path)], capture_output=True, text=True)
    if result.returncode:
        raise SystemExit(result.stdout + result.stderr)
    return result.stdout

geometry = lean(root / "proofs/Oblak.lean")
json.loads(geometry)
with tempfile.TemporaryDirectory() as directory:
    path = Path(directory) / "Trace.lean"
    path.write_text("\n".join(instrumented) + "\n")
    trace = lean(path)

for part in trace.split("FRAME ")[1:]:
    key, state = part.split("\n", 1)
    frame, i = map(int, key.split())
    goals = re.findall(r"^⊢ (.*(?:\n  .*)*)", state, re.M)
    if state.strip() and not goals:
        raise ValueError(state)
    frames[frame]["states"][str(i)] = goals

assert all(frame["states"] for frame in frames)
assert list(frames[-1]["states"].values())[-1] == []
for name, data in [("initials", geometry),
                   ("replay", json.dumps(frames, ensure_ascii=False, indent=2)+"\n")]:
    target = root / "_data" / (name + ".json")
    if "--check" in sys.argv:
        if target.read_text() != data:
            raise SystemExit(f"Stale {name}. Run python3 _scripts/record.py")
    else:
        target.write_text(data)
