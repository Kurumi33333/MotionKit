# Validation record

The local V1.0 baseline was tested before publication: a 12-second binary-search example at 960×720, 30 FPS, 360 frames, H.264; ffprobe verified encoding. Eight sampled frames passed the deterministic-repeat and browser-error checks. The nine published runtime files are byte-identical to that tested baseline (Git blob hashes compared). The public package excludes the original game-specific reference and uses a generic reference instead. The public build scripts specify UTF-8 to improve Windows compatibility. Native full-length 60 FPS generic export and Windows browser/font behavior were not validated by that earlier test. Re-run the commands in the README in the installed environment before production. Visual review remains mandatory.

## IQD 1.1.0
Algorithm tests executed in JavaScript: 3 families × 4 timing modes × 241 samples = 2,892 sampled compositions; all pass strict convexity and canonical pairwise distance ≥ 0.045. Minimum observed distance 0.04856. Rotated/scaled clone and crossing quad negative tests passed; 723 mapped text-safe region checks passed. Runtime header integration has not yet undergone browser rendering review. The repository includes a repeatable Node test. This is an algorithm-level test, not proof of perceptual or video quality.

## Serif 1.2.0
V15 established the outline-rendering approach in the subject-specific HTML. This version generalizes it into the build/runtime pipeline. Browser and full video regression of the new generic package are pending; do not claim validation solely from the V15 test.

## Governance 1.3.0
Added reproducible AST fixtures and sampled execution checks. Full clean-install browser/MP4 regression and blind independent-agent testing remain pending. No numerical style similarity claim.
