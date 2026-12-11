# Divya Aangan — Spirituality in Every Home

Angular 18 (standalone components) version of the Divya Aangan god-idol store website.

## Chalane ke liye

```bash
npm install
npm start          # http://localhost:4200
npm run build      # production build -> dist/divya-aangan/browser
```

## Structure

```
src/
├── index.html                 Google Fonts + Tabler icons yahan se load hote hain
├── main.ts
├── styles.css                 CSS variables, shared classes, saare keyframes
├── assets/                    saari images
└── app/
    ├── app.component.*        lotus SVG symbol + saare components
    ├── core/
    │   ├── images.ts              image fallback chain (local -> backup -> placeholder)
    │   ├── img-src.directive.ts   <img appImgSrc="ganesha">
    │   ├── reveal.directive.ts    scroll reveal + stagger
    │   ├── toast.service.ts
    │   ├── cart.service.ts
    │   └── scroll.service.ts      header shrink, progress bar, back-to-top, hero parallax
    └── components/            topbar, site-header, hero, collections, products,
                               trust, about, reviews, newsletter, site-footer, floating
                               (har ek ka apna .ts / .html / .css)
```

## Images

`src/assets/` me ye files already hain:

- `ganesha-hero.jpg` — hero
- `ganesha.jpg`, `krishna.jpg`, `mata.jpg`, `about.jpg`

Ye abhi baaki hain — jaise hi `src/assets/` me daloge, apne aap lag jayengi
(`core/images.ts` me pehle se mapped hain, code change nahi karna):

- `shiv.jpg`
- `hanuman.jpg`
- `buddha.jpg`
- `other.jpg`

Tab tak ye backup URLs se load hoti hain, aur wo bhi fail ho to broken icon ki jagah
ek premium gold panel dikhta hai.

## Content kahan badlega

Sab kuch component ke `.ts` file ke arrays me hai — HTML chhune ki zaroorat nahi:

| Kya badalna hai | File |
|---|---|
| Products (naam, price, badge) | `components/products/products.component.ts` |
| Collections / categories | `components/collections/collections.component.ts` |
| Hero ke 3 slides | `components/hero/hero.component.ts` |
| Customer reviews | `components/reviews/reviews.component.ts` |
| Trust badges | `components/trust/trust.component.ts` |
| Footer links aur socials | `components/site-footer/site-footer.component.ts` |
| Phone / WhatsApp number | `components/topbar/topbar.component.ts` aur `components/floating/floating.component.ts` |

## Notes

- `angular.json` me `polyfills: ["zone.js"]` zaroori hai — iske bina runtime par NG0908 error aata hai.
- Production build me `fonts: false` rakha hai taaki build offline bhi chale; fonts runtime par load hote hain.
- Hero image Ctrl+V, drag-drop ya hint button se badal sakte ho — localStorage me save ho jati hai.
- Saari animations `prefers-reduced-motion` respect karti hain.
