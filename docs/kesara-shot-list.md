# Kesara: shot list

Ten photographs. Until each exists, the site shows a grey panel of the same shape labelled with what goes there (portraits show the person's initials). Drop the processed files into `src/concepts/kesara/photos/` under the names below and they appear on their own.

Every shot shares one look, changed on 28 November from dark and moody to bright and modern: white walls, light grey polished concrete, matte black fixtures and soft daylight. The site itself is grey with white type, so the light photographs stand out against it. Black appears only as fixtures and clothing, and there is no visible text, logos or signage. Real, slightly imperfect people, not glossy stock.

Shared style line, added to the end of every room prompt:

> Modern, clean commercial photograph: bright and airy, white walls, light grey polished concrete, matte black fixtures, soft natural daylight from large windows, crisp and sharp, true-to-life neutral colour, minimal contemporary interior. No text, no logos, no signage, no watermark.

Portraits start with:

> Chest-up staff portrait for a modern Colombo hair salon's website, looking at the camera with a relaxed natural smile, against a plain light grey studio wall, soft even daylight, crisp and clean, true-to-life skin tones, modern commercial portrait photography, no text, no logos.

Generated in Google Flow (Nano Banana, no credits) through the flow-mcp server.

## The hero

| File | Shape | Prompt |
|---|---|---|
| `hero-chair.jpg` | 3:4, about 1200 × 1600 | A modern barber station: one black leather and chrome barber chair facing a large round-edged mirror on a white wall, a slim black shelf with a few products, light grey polished concrete floor, a tall window letting in soft daylight. |

## The team (all 3:4, about 900 × 1200, framed alike)

Same portrait opening for all six (above), so they line up in a row. Each wears black.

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
| `space-chairs.jpg` | 16:9, about 2400 × 1350 | The inside of a bright modern salon: four black barber chairs in a row facing long frameless mirrors on a white wall, light grey concrete floor, slim black pendant lights, plants, large windows with daylight. Wide side view, no people. |
| `space-front.jpg` | 3:4 | The front of a modern salon in a white-painted Colombo house in daylight: large black-framed glass windows and door, a frangipani tree to one side, no sign or lettering. |
| `space-wash.jpg` | 3:4 | Two black wash basins with black reclining chairs against a white wall in daylight, a folded white towel on each, a plant beside them. |

## After generating

1. Save the originals to `photo-originals/kesara/` (not committed) under the file names above.
2. Run `node scripts/process-photos.mjs kesara`, which resizes them and writes `src/concepts/kesara/photos/` plus `sizes.json`.
3. Look at each one in place on desktop and phone before keeping it.
