# Kesha: shot list

Thirteen photographs, made in Google Flow (Nano Banana, no credits) on 29 November 2026. The three hero people are cut out of their backdrops in code. All are shot on a plain off-white or light grey studio backdrop with crisp, bright light, so they sit cleanly on the site's white, red, black and apricot sections. People wear black. No text or logos.

Until a file exists the site shows a grey panel of the same shape. Originals go in `photo-originals/kesha/` (not committed); then run:

```
node scripts/process-photos.mjs kesha
node scripts/kesha-cutouts.mjs
```

The cut-outs need `cut-N.png` next to each `hero-N.jpg`: the photograph with its backdrop removed by `@imgly/background-removal-node` (run once by hand, not a dependency). The script takes the backdrop colour back out of the hair edges, fills soft spots inside the outline and writes `cut-N.webp`.

## The hero (3:4)

Same framing for all three: waist-up, centred, looking at the camera, plain black top, off-white seamless backdrop, "modern salon campaign photography".

| File | Person |
|---|---|
| `hero-1.jpg` | Sri Lankan woman, about 28, sharp chin-length bob in glossy copper-red |
| `hero-2.jpg` | Sri Lankan man, about 32, skin fade and a full, sharply shaped black beard |
| `hero-3.jpg` | Sri Lankan Tamil woman, about 30, full defined curls with caramel highlights |

On the site: `cut-3` (curls) on red, `cut-1` (copper bob) on black, `cut-2` (beard) on apricot.

## Services (3:4)

| File | Shot |
|---|---|
| `service-cut.jpg` | Back three-quarter view of a sleek, glossy espresso blunt bob |
| `service-colour.jpg` | Back view of long waved hair with a copper and caramel balayage |
| `service-beard.jpg` | Side profile of a man with a skin fade and a razor-clean beard line |
| `service-bridal.jpg` | Back view of a bride's low bun with jasmine and a gold ornament, red and gold saree |

## The team (3:4)

Chest-up, looking at the camera, plain black clothes, light warm-grey backdrop, "modern editorial portrait photography".

| File | Person |
|---|---|
| `team-tharushi.jpg` | Founder, Sinhalese woman about 40, shoulder-length hair with caramel balayage |
| `team-shehan.jpg` | Master barber, Sinhalese man about 38, skin fade, beard with a little grey |
| `team-imran.jpg` | Senior barber, Muslim man about 36, sharply shaped full black beard |
| `team-kavitha.jpg` | Stylist, Tamil woman about 30, long knotless braids |
| `team-nadeeka.jpg` | Bridal stylist, Sinhalese woman about 42, elegant low bun |
| `team-ravindu.jpg` | Junior barber, Sinhalese man about 24, short crop with a clean taper |
