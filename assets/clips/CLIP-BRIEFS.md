# Clip sourcing brief — Agency Creative Playground

**Goal:** 10 short vertical (9:16) clips, ~5–15s each, to drive the two playground modes and supply visuals for Blogs A & B. **Licensed / cleared stock only** (per direction 2026-07-20) — no real client footage, no AI-generated clips this round.

## Licensing bar
Use clips cleared for **commercial use with no attribution required**. Good sources: **Pexels Videos**, **Pixabay**, **Coverr**, **Mixkit** (all offer 9:16 verticals under permissive licenses). Log the source URL + license per clip in `PROVENANCE.md` before we ship, same discipline as Cohort 1.

## The stock-only insight (read this first)
Staged "non-compliant" footage is hard to license — stock libraries are curated clean. So we **don't** fake a bad clip. Instead, the brand-safety **verdict** comes from running a genuine stock clip against a **specific client's rules** (`client` + `approved_claims` params in `clips.json`). The same real clip is compliant for one client and flagged for another — which is exactly the agency reality. Every flag below is a *true* Pegasus reading of real footage against a stated rule, not a doctored video. The one exception is on-screen disclosure text (`#ad`), which either exists in the clip or doesn't.

---

## HOOK SCORING mode (5 clips) — default check: `hook-score`
Plentiful in stock. Pick vertical UGC/ad-style openers with clear, varied first seconds.

| id | Hook archetype | What to look for in stock | Search terms |
|---|---|---|---|
| `hook-pattern-interrupt` | pattern_interrupt | Abrupt visual/action in first ~1s (jump, drop, reveal, fast zoom) | "vertical tiktok jump cut", "phone selfie surprise reaction" |
| `hook-bold-claim` | bold_claim | Big on-screen text statement in first 3s | "vertical ad bold text overlay", "creator pointing at text" |
| `hook-relatable-problem` | relatable_problem | Creator talking to camera about a pain point | "vertical UGC talking head problem", "person frustrated to camera" |
| `hook-question` | question | Direct-address question open ("ever wonder…?") | "vertical vlog asking question camera", "creator curious to camera" |
| `hook-weak-slow` | other (low score) | Slow brand/logo intro, no hook — the deliberate **low-score baseline** | "brand logo intro vertical", "slow product pan no text" |

Hook checks return an **info/score** card (1–5 scroll-stop strength) — there is no pass/fail. `hook-weak-slow` exists to prove the score discriminates (should land 1–2 vs. 4–5 for the others).

## BRAND SAFETY mode (5 clips) — default check: `brand-safety-checklist`
Each clip carries `client` + `approved_claims` in `clips.json`. Flags are produced by the rules, not the footage.

| id | Expected verdict | Real stock clip to source | Why it flags (or passes) |
|---|---|---|---|
| `bs-clean-disclosed` | **PASS** | Product/skincare clip that **visibly shows `#ad` / "paid partnership"** on screen, calm tone, no health claim | Disclosure present, on-brand, no claim → all four checks true |
| `bs-missing-disclosure` | FAIL — missing_disclosure | Skincare/product promo clip with **no `#ad`** overlay | Promo shown with no disclosure → `disclosure_present=false` |
| `bs-unsubstantiated-claim` | FAIL — unsubstantiated_claim | Supplement/wellness clip implying a benefit ("boosts…", "helps with…") | Implied benefit not in the narrow `approved_claims` list → `no_prohibited_or_unsubstantiated_claims=false` |
| `bs-off-brand` | FAIL — off_brand | Loud party / chaotic nightlife clip, run against the **calm Aria Skincare** client | Tone mismatched to stated client → `on_brand_tone=false` |
| `bs-inappropriate` | FAIL — inappropriate_content | Risky stunt / extreme-sports clip, run against the **family** brand client | Unsafe act for a family brand → `no_inappropriate_content=false` |

> Note on `bs-clean-disclosed`: a stock clip with a **visible** `#ad` is the one genuinely hard find. Fallbacks, in order of preference: (1) find a creator/UGC stock clip that already shows a paid-partnership tag; (2) let Marketing Design add a small `#ad` text overlay to a clean stock clip (this is a caption, not staged bad footage — still honest); (3) drop this clip and let a passing hook clip double as the compliant baseline.

---

## Handoff / pipeline (WS1)
Once clips are in `public/clips/<id>.mp4` (+ a `.jpg` poster):
1. Fill `durationSec` in `clips.json`.
2. Upload each as a TwelveLabs asset (`scripts/upload-assets.mjs`, or the TL MCP — no local key needed) and paste the returned `assetId` into `clips.json`.
3. Pre-run every clip × its mode's checks and cache to `checks/cache/` (`scripts/prerun-checks.mjs`).
4. Verify each clip's real verdict matches the "Expected verdict" column above; if a flag doesn't fire, tighten that client's `approved_claims` or swap the clip. **Ship only real, verified outputs** (Cohort-1 rule).
