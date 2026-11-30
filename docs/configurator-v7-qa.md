# Dave Ferry Motors v7 acceptance gates

**Status: DRAFT — not ready for main.** The isolated preview page is `/configurator-v7-preview.html` on the feature branch only.

## Blocking issues
- [ ] Replace legacy girl SVG with approved Emma photo (image is not currently uploaded as a GitHub asset).
- [ ] Confirm Jake, Sophie, Ben, Emma photographic identity is constant across all garments.
- [ ] Create separate genuine crewneck assets; never display hoodie in place of crewneck.
- [ ] Verify hoodies show hood and kangaroo pocket.
- [ ] Replace mixed SVG / WebP / client recoloring with validated garment-mask pipeline.
- [ ] Verify white has no black collar/sleeve fringe; five colors remain aligned.
- [ ] Validate actual SP Print availability, size chart, print dimensions; checkout stays disabled until verified.
- [ ] Integrate shared renderer into homepage and every product page without breaking existing order enquiry, SEO or collection.
- [ ] Test mobile viewport heights, keyboard accessibility, touch and no horizontal overflow.
- [ ] Confirm print art is opaque inside motorcycle and background transparent; validate safe print box per garment.
- [ ] Measure JS and image payload before/after; compare CWV and console errors.
- [ ] Verify all product pages and sitemap/canonical/structured data before merging.

## Current implementation limitations
- Preview is not connected to production pages.
- Current model photo lookup can point to missing variants; error handling hides missing portrait.
- Crewneck variants do not yet exist.
- Existing partner catalogue marks sizes and checkout as unverified.
- Print overlay uses conservative preview coordinates, **not** verified physical print dimensions.
- Product link from staging preview opens the existing production-style product page; ordering is still managed by the old code.

## Integration audit — 2026-11-30
- [x] Feature branch references shared v7 JS/CSS on homepage and all nine product pages (static HTML inspection).
- [x] JavaScript parses after print-label and state-persistence changes (static syntax check).
- [x] Preserve model, garment, colour, motorcycle, size and quantity in URL.
- [x] Respect `fullPrint` metadata to avoid duplicated printed brand text.
- [x] Hide overlay when selected garment has no portrait asset.
- [ ] Verify approved portraits and actual image paths for all 4 x 3 x 5 variants; current child SVG placeholders do not meet the photo requirement.
- [ ] Real-device visual QA, console/network errors and order-email checks.
- [ ] Supplier verification and safe physical print area calibration.

**Release decision:** HOLD. Static code checks are not a substitute for browser tests, and draft PR must not be merged.

## Approved portrait asset delivery (2026-11-30)
User approved newly generated Jack, Sophie, Ben and Emma photos. Four 596×653 WebP assets are packaged in `dfm-v7-approved-models.zip` in the ChatGPT conversation; the ZIP is NOT yet in GitHub. Required repository paths: `assets/models-v7/jack-tshirt-black.webp`, `sophie-tshirt-black.webp`, `ben-tshirt-black.webp`, `emma-tshirt-black.webp`. Configurator `child` ID maps to `ben` file. Do NOT merge until the four binary files are uploaded, verified on the branch, and browser QA is green. The GitHub connector can write UTF-8 strings and base64 blobs but cannot directly access local `/mnt/data` binary files. Supplier color/size availability and other garments still require verification.
