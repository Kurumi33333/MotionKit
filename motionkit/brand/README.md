# theoryu. brand source

Canonical source: Kurumi33333/theoryu-status. Public export: https://status.theoryu.me/brand/theoryu.tokens.json.

This directory is a generated snapshot, not a second design authority. Never edit theoryu.tokens.json or theoryu.css manually.

Sync from a local website clone with: node scripts/sync-brand.mjs --source ../theoryu-status  
Or after website deployment: node scripts/sync-brand.mjs

The sync command validates the four pigments, regenerates CSS and Canvas tokens, updates the style lock and records the upstream revision. Review visual diffs after each upstream change.

Run python scripts/fetch_brand_fonts.py. Exact website fonts are downloaded to ignored .brand-fonts/ and verified against SHA-256. They are not redistributed.
