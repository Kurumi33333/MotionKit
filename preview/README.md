# Repository site and picker route

The preview site is the repo's visual asset shelf. It is built for humans first: every registered
preset, title plate variant, semantic icon, motion curve, animation preset, reusable component,
design-token group and repository file is rendered live from the real runtime instead of being
described as a table of API names or file paths. The repository page carries eight sections — 颜色 /
字体 / 标题底板 / 背景 / 图标 / 动效 / 物体运动 / 组件 — plus a full-page filter.

- 颜色 also lists the runtime-only derived colors (aliases, wave ramp, stage/footer line) next to the
  semantic coverage tiers.
- 字体 shows all nine type sizes plus leading and the four committed font files.
- 动效 shows the spring curve as a graph plus a live preview (every card has a 反向 toggle: exits
  reuse the reverse of the curve, never a separate exit easing), both registered animation presets
  from `animation-registry.json` (`plate_stepped_entrance` and `text_stepped_entrance`: 12fps stepped
  transform / pose / glyph entrance, reverse for exit), all nine rhythm steps and the remaining timing tokens.
- 图标 notes the icon micro-motion steps and how many icons appear in examples/templates; the icon
  construction token describes the plate-less deconstructed silhouette.
- 物体运动 has its own section. The component grid holds only assets not already shown earlier
  (对比构图 / 流程节点 / 网格线 / 色板 / 标签): registry entries marked `shelf: "covered"` (title plate,
  typography, backgrounds, semantic icons) stay in their own sections and are not repeated, and
  retired roles (sprite sequence, polygon morph, arrow) are no longer registered.

Visible copy is kept lean (about 2.0k characters, hard cap 2100 enforced by `scripts/test_shelf.cjs`);
full `whenToUse / avoid / role` metadata stays on hover tooltips and in the search index. It is
generated from disk by `scripts/shelf.cjs` — never hand-edit `index.html` or `preset-picker.html`.
Metadata such as `intro / whenToUse / avoid / weight / source` still lives in `component-registry.json`
for Agents and tests, but only human-facing copy and live previews are shown on the page.
`scripts/test_coverage.cjs` is the coverage gate: every runtime function must be registered or
listed as an internal helper with a reason, every runtime module must be bundled, and every
displayed token group and section must be rendered — a future omission fails `npm test`.

## Build

```bash
npm run build:preview   # = node scripts/shelf.cjs --build (also wrapped by python scripts/build_preview.py)
```

Outputs:

- `preview/index.html` — repository page (visual asset shelf, read-only; live demos and motion curves).
- `preview/preset-picker.html` — picker route (user selection; static snapshot downloads / copies the JSON).

## Local hot server

```bash
npm run picker:serve
```

- Repository: http://127.0.0.1:4780/
- Picker: http://127.0.0.1:4780/picker

Every request rebuilds from disk (presets, runtime, registry, tokens, templates); both pages poll
`/api/revision` every 1.5s and reload on change. Only the local server writes the user's choice
to `preset-selection.json` in the repo root.

## Deployed site

Cloudflare Pages builds from `main` automatically (Git integration, no GitHub Action deploy):

- Repository: https://preview.theoryu.me/preview/
- Picker route: https://preview.theoryu.me/preview/preset-picker.html

The deployed picker is a static snapshot: it previews every preset live from the runtime and lets a
user download / copy `preset-selection.json`, but it cannot write files. Editorial woff2 faces are
embedded as data URIs; the full Noto Serif CJK SC fallback resolves from `../brand/fallback-fonts/`.

The source of truth is `preview/template.html` + `component-registry.json` + `animation-registry.json` + `runtime/presets.json` +
`runtime/tokens.json` + `brand/` + `scripts/preset-picker.template.html`. The live server serves
`/`, `/picker`, `/api/*` and the brand font routes; `index.html` and `preset-picker.html` are the
generated, reviewable deliverables; CI rebuilds and diffs them.
