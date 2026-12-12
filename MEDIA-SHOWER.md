# New media brief: 78th N tile shower job

After photos and 2 short videos from a finished walk-in tile shower: large-format porcelain walls, a mosaic floor, a bench and corner shelves. The before shots show the bare walls and the red waterproofing membrane going on. It's the best example on the site of tile work and of "prep done right."

Everything is compressed and web-ready in **`../media-ready/shower/`** (one folder up from `site/`). Copy what you use into `site/images/` and `site/videos/`. The originals are in `Job Media/78th N Metropolitan Homes` and are not in this repo. Don't use them directly.

Heads up: `shower-tile-progress` (already on the site, in the About section) is from this same job. `shower-tile-going-up` is a fresh export of that photo. Use whichever is already wired in. Don't show both.

## What's in media-ready/shower/

**Images** (each comes in `-lg.webp` at up to 1600px and `-sm.webp` at 900px; all portrait except where noted):
| Files | What it shows |
|---|---|
| `shower-entry-before` / `shower-entry-after` | Same view from the doorway: red waterproofing on bare walls → finished tiled shower. **Strongest pair.** |
| `shower-side-before` / `shower-side-after` | Walls tiled but floor unfinished → finished shower with bench and fixtures. Close but not the same angle. |
| `shower-tile-going-up` (landscape) | Wall tile going up over the membrane. Same photo as the current `shower-tile-progress`. |

Note: `shower-entry-after` came from a smaller original (1086×1448), so its `-lg` is about 1448px tall. That's fine. Just don't upscale it.

**Videos** (vertical 720×1280 MP4, no audio, each with a `-poster.jpg`):
- `shower-overview.mp4` (3s): wide look at the finished shower from the entry.
- `shower-fixtures-pan.mp4` (5s): slow pan across the rain head, handheld, corner shelves and window.

## Where to put it

1. **Before/after slider:** add a "Tile shower" project tab using `shower-entry-before` / `shower-entry-after`. Put it **second**, right after the bathroom vanity. Leave the other tabs as they are.

2. **Video strip:** add `shower-overview` to the "See it in person" row, so it holds the bath reveal (before + after), the kitchen walkthrough, and the shower overview. On desktop, if 4 videos feel crowded, swap the kitchen walkthrough for the shower overview. On phones the row already swipes, so all 4 can stay.

3. **Tile service card:** if the Tile card has no photo, add `shower-side-after` (or loop `shower-fixtures-pan` muted, with the same play-only-on-screen rules as the other videos). Keep it consistent with how the LVP card is styled.

4. **Process step 03 "Prep done right"** (optional, only if it fits the layout): a small two-image strip under the process steps, `shower-entry-before` (membrane) next to `shower-entry-after`, captioned "Waterproofed first. Tiled second." Skip this if the slider already makes the point and it feels repetitive.

5. **Photo grid:** no changes needed. Don't add the side pair to the grid. It's for the slider or the service card only.

6. **Alt text** for everything new. Examples:
   - "Walk-in shower with red waterproofing membrane on the walls before tile"
   - "Same shower finished with large porcelain wall tile, mosaic floor and a built-in bench"

## Rules (same as MEDIA.md)
- Lazy-load everything below the fold. Use `srcset` with `-sm`/`-lg` and set `width`/`height`.
- Videos: `muted playsinline loop preload="none"` with the poster. Play only while on screen, and don't autoplay with `prefers-reduced-motion`.
- Check on a phone-sized screen.

## Done when
- The "Tile shower" tab works in the slider, the new video plays correctly, and the page is still fast.
- Commit, push, and send Lando a short summary with the live link.

---

# After that: new hero image

Lando wants a new hero photo: the 500A job's open kitchen and living area with the finished dark wood-look LVP. The files are in **`../media-ready/shower/hero/`**:
- `hero-kitchen-lvp-lg.webp` (1448×1086, the full size of the original; don't upscale it)
- `hero-kitchen-lvp-sm.webp` (900×675)
- `og-image-kitchen.jpg` (1200×900): a matching social share image

Steps:
1. Replace the current hero image (`hero-lvp-living-*`) with these, using `srcset` with `-sm`/`-lg` and correct `width`/`height`. The hero is the first thing people see, so **don't lazy-load it**. Use `fetchpriority="high"`, and preload it in `<head>` if that isn't already done.
2. The image is landscape (4:3). Check that the hero frame crops it well on desktop and on phones. Keep the island and the floor in view (try `object-position: center 60%`).
3. Update the small caption card on the hero photo. It currently says "Waterproof LVP · Living room, Grand Strand." Change it to **"Waterproof LVP · Kitchen & living area."** Leave out the location unless Lando gives one.
4. Alt text: "Open kitchen and living area with new dark wood-look LVP flooring."
5. Swap the Open Graph/Twitter share image to `og-image-kitchen.jpg`, keeping the same filename the meta tags use or updating the tags.
6. Leave the old hero files in `images/` in case Lando wants them back. Just stop referencing them.
