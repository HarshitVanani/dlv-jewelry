# DLV Jewelry storefront

Concept storefront for DLV Jewelry (Dev Labtech Venture): lab-grown diamond jewellery in hallmarked gold.

**Run it:** `npm install` once, then `npm run dev` and open http://localhost:3000

What is where:

- `app/page.tsx`: homepage: silk hero → 3D ring box → showcase drawers → promise
- `app/components/store/`: all storefront UI (header, bag, hero, ring box, showcase, loupe, piece viewer)
- `lib/catalog.ts`: products and **gold-rate pricing** (prices are calculated, never typed in)
- `lib/three/`: the 3D engine (diamond shader, gold and velvet materials, jewellery geometry, ring box, silk hero)
- `public/renders/`: studio images of each piece (regenerate at `/dev/renders`, or replace with real photos)
- `docs/HERO-VIDEO.md`: how to make and add DLV's own hero film
- `/lab`: the previous Dev Labtech homepage, kept as is

Prices, weights and the gold rate in `lib/catalog.ts` are sample data until the admin panel is built.

Built with Next.js 16, React 19, Tailwind CSS 4, framer-motion and three.js.
