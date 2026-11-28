# Kesara: shot list

Ten photographs. Until each exists, the site shows a dark panel of the same shape labelled with what goes there (portraits show the person's initials). Drop the processed files into `src/concepts/kesara/photos/` under the names below and they appear on their own.

Every shot shares one look so they sit on the near-black page: low-key, almost black backgrounds, one warm practical light, deep shadows, no coloured gels, no visible text, logos or signage. Real, slightly imperfect people and rooms, not glossy stock.

Shared style line, added to the end of every prompt:

> Low-key editorial photograph, near-black background, single warm light source, deep shadows, natural skin texture, shot on a 50mm lens at f/2, muted colour with no colour cast, no text, no logos, no signage, no watermark.

## The hero

| File | Shape | Prompt |
|---|---|---|
| `hero-chair.jpg` | 3:4, about 1200 × 1600 | A vintage black leather barber chair with chrome footrest, empty, under a single overhead pendant lamp in an otherwise dark room. A long mirror behind it reflects only darkness. Terrazzo floor just visible in the pool of light. |

## The team (all 3:4, about 900 × 1200, framed alike)

Chest-up portrait, looking at the camera, relaxed, standing in front of a plain black wall, light from the left. Each wears a plain black top. Same framing and light for all six, so they line up in a row.

| File | Person |
|---|---|
| `team-shehan.jpg` | Sri Lankan Sinhalese man, about 40, neat skin fade with a short textured top, trimmed full beard with a few grey hairs, black barber's apron over a black T-shirt. |
| `team-tharushi.jpg` | Sri Lankan Sinhalese woman, about 35, shoulder-length dark brown hair with soft caramel balayage, small gold studs. |
| `team-imran.jpg` | Sri Lankan Muslim man, about 36, sharply shaped full black beard, short side-parted hair, black shirt with sleeves rolled. |
| `team-kavitha.jpg` | Sri Lankan Tamil woman, about 30, long natural curly black hair worn loose, small nose stud. |
| `team-nadeeka.jpg` | Sri Lankan Sinhalese woman, about 42, dark hair in a low elegant bun, calm expression, simple black blouse. |
| `team-ravindu.jpg` | Sri Lankan Sinhalese man, about 24, short crop with a clean taper, clean-shaven, friendly half smile, black T-shirt. |

## The studio

| File | Shape | Prompt |
|---|---|---|
| `space-chairs.jpg` | 16:9, about 2400 × 1350 | Four black leather barber chairs in a row facing a long mirror, high ceiling with slow ceiling fans, terrazzo floor, warm lamps above each station, the room otherwise dark. Seen from the side at chest height. |
| `space-front.jpg` | 3:4 | The front of a narrow 1950s Colombo house converted into a salon, at dusk: tall wooden-framed windows glowing warm from inside, a frangipani tree to one side, no sign or lettering. |
| `space-wash.jpg` | 3:4 | Two black ceramic wash basins with black reclining chairs under a tall window at night, a folded white towel on each, one warm wall light. |

## After generating

1. Save the originals to `photo-originals/kesara/` (not committed) under the file names above.
2. Run `node scripts/process-photos.mjs kesara`, which resizes them and writes `src/concepts/kesara/photos/` plus `sizes.json`.
3. Look at each one in place on desktop and phone before keeping it.
