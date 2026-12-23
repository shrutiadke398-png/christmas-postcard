# A little Christmas magic

An interactive Christmas greeting. Pull the string, the tree lights up and music starts; catch a snowflake, a postcard opens.

```bash
npm install
npm run dev      # local development
npm run build    # static site in dist/
```

## Where things are

- `src/App.tsx`: the sequence (`dark` → `lighting` → `lit`, and back) and the instructions
- `src/components/Postcard.tsx`: the envelope, the two-sided postcard and its message
- `src/wishes.ts`: the wishes, one per caught snowflake
- `src/components/Gifts.tsx`, `Toy.tsx`, `src/gifts.json`: the gift surprises and the traced gift outlines
- `src/components/PullString.tsx`: the draggable string
- `src/components/Village.tsx`: the illustration and the lighting sequence
- `src/lights.json`: garland, bulbs and star traced in the illustration's own pixels
- `src/useAudio.ts`: music and switch click

## Artwork and music

`src/assets/village-reference.webp` is the supplied illustration, untouched. Every other picture is derived from it by
`tools/build_plates.py`, and the clay snowflakes are sculpted by `tools/build_flakes.py`. The music is rendered by `tools/build_audio.py`: "Carol of the Bells"
(Mykola Leontovych's public-domain "Shchedryk"), arranged for this project, instrumental only, played on the MIT-licensed FluidR3 soundfont. To use another track,
replace `src/assets/christmas-music.mp3`.

## Hosting

`dist/` is fully static and makes no third-party requests, so a strict policy works:
`Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'`.
Serve it over HTTPS.
