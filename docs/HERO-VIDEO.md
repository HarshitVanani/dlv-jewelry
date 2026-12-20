# Hero video: how to make DLV's own film

The homepage hero plays a video if it finds one. Until then it shows the live 3D
scene (a gold solitaire floating in on a golden light trail over moving silk).

## Where the files go

| File | Used for | Size |
|---|---|---|
| `public/hero/dlv-hero.mp4` | laptops and tablets | 1920×1080 (16:9) |
| `public/hero/dlv-hero-mobile.mp4` | phones (optional) | 1080×1920 (9:16) |
| `public/hero/dlv-hero-poster.jpg` | first frame while the video loads | same as desktop |

Drop the files in, refresh, done. No code changes needed. Delete them to get the 3D scene back.

Keep the video 8–12 seconds, silent, with no text or logos in it (the website draws
the text). The **left third should stay calm**, because the headline sits there.

## Generating it with an AI video tool

Any image-to-video tool works: Kling, Google Veo, Runway, Sora, Hailuo or Pika.
For the most realistic result, **upload a real DLV product photo** as the reference
image, so the ring in the film is DLV's actual ring.

Make it as three short shots and join them, as in the reference reel.

**Shot 1: the ring arrives (about 4 s)**
> Luxury jewellery commercial, macro close-up. A yellow gold solitaire engagement ring
> with a round brilliant diamond floats and slowly rotates above softly flowing cream
> silk. A thin golden light streak with tiny sparkles spirals around the ring. Warm,
> soft studio light, shallow depth of field, creamy bokeh lights in the background,
> slow motion, 4K, photorealistic. Ring on the right side of the frame, left side calm.

**Shot 2: onto her hand (about 4 s)**
> The same yellow gold solitaire ring glides through the air and slides onto the ring
> finger of an elegant woman's hand with natural nude manicured nails, resting on cream
> silk. A soft golden sparkle as it settles. Warm studio light, shallow depth of field,
> bokeh, slow motion, photorealistic, luxury jewellery advertisement.

**Shot 3: the look (about 4 s)**
> Portrait of an elegant Indian woman in a cream silk blouse wearing a delicate diamond
> pendant necklace and diamond drop earrings, softly turning towards the light. Cream silk
> drapery and warm bokeh behind her, soft studio light, slow camera push-in, photorealistic,
> luxury jewellery campaign. Subject on the right, left side calm.

**Avoid (negative prompt):** text, logos, watermark, extra fingers, distorted hands,
blurry jewellery, harsh shadows, cartoon, CGI look.

Check that the tool's licence allows commercial use before putting the film on DLV's site.

## Compressing the final film

Keep each file under about 6 MB so it starts quickly on mobile data:

```bash
ffmpeg -i shots-joined.mp4 -vf "scale=1920:-2,fps=30" -c:v libx264 -preset veryfast -crf 26 -an -movflags +faststart public/hero/dlv-hero.mp4
ffmpeg -i shots-joined.mp4 -vframes 1 -q:v 3 public/hero/dlv-hero-poster.jpg
```

## Scroll films (frame sequences)

Sections like "Every piece, understood" play a film as the visitor scrolls. The film is
stored as numbered frames in `public/sequences/<name>/001.webp, 002.webp …` and shown by
`app/components/store/ScrollSequence.tsx`.

To use an AI clip instead of the 3D frames (for example a ring sliding onto a finger,
or a diamond growing in the CVD reactor):

```bash
mkdir -p public/sequences/finger
ffmpeg -i finger-clip.mp4 -vf "fps=24,scale=1280:-2" -c:v libwebp -quality 82 public/sequences/finger/%03d.webp
```

Then add a section, giving it the frame count and the clip's background colour:

```tsx
<ScrollSequence id="finger" dir="/sequences/finger" count={120} bg="#eee7dc" captions={[ … ]} />
```

Keep clips to 4–6 seconds (about 100–140 frames) so the section loads quickly on phones.
Ideas for DLV: the ring sliding onto a finger (hero), "seed to stone" (a diamond growing
in the reactor, then cut and set), cast → shape → polish → BIS hallmark, and the
customer's own custom design coming together.

## Turning the film on

After adding the files, set `NEXT_PUBLIC_HERO_VIDEO=1` in Vercel (Settings → Environment Variables) and redeploy. Without it the site shows the live 3D scene and never asks for the film.
