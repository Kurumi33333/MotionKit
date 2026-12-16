# Component governance
A known role must use its registered API. A new role is permitted as a project-local prototype (REVIEW), not an error or automatic library approval. New input-field behavior may be implemented with primitives, but its text and plate must reuse the text and title_plate APIs. No duplicate implementation of known capabilities.

## Commands
```sh
npm install
npm test
node scripts/gate.cjs plan PROJECT
node scripts/gate.cjs code PROJECT
python scripts/build.py PROJECT --out PROJECT/video.html
python scripts/render.py PROJECT/video.html --out PROJECT/video.mp4 --check-only --width 960
```

Plan JSON declares id, role, mode, api for reuse; reason and dependencies for new. Use one literal element(id, inline callback) scope per logical element. Runtime automatically handles the default header/background; no plan entry needed for these automatic elements. Every custom drawing belongs to a scope. Use the registry's exact role names. New roles require human/visual review of semantic overlap and dependencies. Gate checks AST, scope, known role matching, declared dependencies, raw canvas drawing/text, literal hex colors, and sampled actual calls. It cannot infer arbitrary visual intent, prove a call painted visible pixels, prevent deliberate obfuscation or detect every undeclared dependency. A dummy call in a dead branch fails sampled trace if never executed; a dummy visible/hidden call may still evade it. Do not treat PASS as aesthetic approval. Review code and rendered results. A new component enters the shared library only after explicit approval, test and versioned lock update.
