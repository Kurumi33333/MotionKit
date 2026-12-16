# theoryu. Brand System / MotionKit

The website is the single source of truth. MotionKit is a dynamic-media adapter of the theoryu. identity, not a second theme and not a Persona 3 clone.

Canonical repository: Kurumi33333/theoryu-status  
Public export: https://status.theoryu.me/brand/theoryu.tokens.json

The four independent pigments are cyan (#42E8FF), cobalt (#245BCF), ultramarine (#2409A8), and frost (#EAF7FF). All other roles, tints, transparencies and gradients must be derived from these anchors. Do not add independent colors.

Typography: Theoryu Editorial 400/700. Fetch the exact public font assets with python scripts/fetch_brand_fonts.py. Fonts are not committed. Video text is converted to vector outlines at build time; missing fonts or glyphs are build errors. Video retains 4:3 but follows website type scale, leading, page width and whitespace.

Geometry uses IQD: every independently moving solid layer is its own convex quadrilateral with four vertices. Never stack translated copies. Reuse drawQuadPlate for plates and semantic for badges.

Background states: split (separated planes), spectrum (frequency field), converge (synthesis), rebuild (reconstruction), ascii-deconstruct (dense glyph structure with staged slice deconstruction/reassembly), ocean (only when flow/water is relevant). Legacy blueprint and radial fields are retired and rejected by the build validator. The background is semantic, not a perpetual wave loop.

ASCII is a structural image material, not sparse terminal decoration. The shared implementation uses a 96×52 field, high-density focal structure, embossed glyph treatment and a seamless 12-second deconstruction cycle. The density gate is a hard BLOCK for sparse or incoherent fields. See docs/ascii-art.md. New scene shapes and neumorphic treatments remain open to agent art direction; the density floor and brand constraints do not.

Icons are filled silhouettes inside IQD badges. Lucide is a planning aid, not the final asset. Use website motion tokens: feedback 140ms, quick 190ms, presence 290ms, content 250ms, scene 720ms; settle (.20,.72,.22,1), exit (.45,0,.72,.35), water (.22,.82,.22,1). Spring is local feedback only.

Sync tokens before production, run plan/code Gate, reuse existing components, then render and inspect. Token compliance is not a substitute for art direction.