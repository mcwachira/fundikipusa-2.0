# Fundi Kipusa source website inspection

Inspection date: 29 November 2026. This report distinguishes live-site observations from application-code findings and assumptions.

## Methods and platform

- The browser/computer-use tools were not available in this session. An initial web fetch returned 502. Direct `curl` in the restricted sandbox could not resolve the host; after the required network approval, `curl -L -A "Mozilla/5.0"` returned the homepage and sitemap with HTTP 200 for both `fundikipusa.co.ke` and `www.fundikipusa.co.ke`.
- Retrieved `/robots.txt`, `/sitemap.xml`, all 13 URLs listed by the sitemap, and the home, about, project, contact, donation, product and health-service page HTML. The sitemap was last modified 20 August 2026.
- `/wp-sitemap.xml` and `/wp-json/` returned 404. The inspected pages are plain HTML documents at `.html` paths, served by LiteSpeed. The evidence is consistent with a static HTML site; an underlying authoring system is not established, and WordPress is not identified.
- No screenshots were captured because browser inspection was unavailable. The report uses the live HTML and sitemap as evidence.

## Pages found

| Live page | Observed content |
| --- | --- |
| `/index.html` | “A better future for the youth”; mission, projects, what the organisation does, About content, video and contact form. |
| `/about.html` | Founded in 2010; youth self-sufficiency; mission; team; contact details. |
| `/pages/agriculture.html` | Farming 4.0 and De-Fa, recycling, Hasiera Farm, organic food, neem and vermiculture compost; I-Pot photographs/video. |
| `/pages/construction.html` | Youth training in construction and CAD, sustainable low-cost homes, client projects and video. |
| `/pages/engineering.html` | Fabrication, mechanics, robotics, vehicle engineering, Speed Shop Kenya, youth training, I-Pots, solar tuk-tuk, and two videos. |
| `/pages/blockchain.html` | Kadogo Labs, Kadogo Coins, Cardano application development, crypto education and staking. |
| `/pages/gym.html` | Custom jungle gyms for hotels/villas, natural materials, safety claims, photos and video. |
| `/contact.html` | Contact form and organisation contact details. |
| `/donate.html` | One-time and monthly donation form interface. |
| `/defatoken.html` | Decentralized farming explanation, FKT, white-paper links and NFT promotion. |
| `/health-services-english.html` | Kenya–Germany healthcare worker exchange programme, named contacts, application process and embedded video. |
| `/health-services-german.html` | German version of the health-services programme and video. |
| `/mrembo-oil.html` | Mrembo baobab oil information and claimed product benefits. |

The sitemap does not list separate Shop, Gallery, Portal, login, Privacy, Cookie or Terms pages. The inspected header links Home, About, Projects (Agriculture, Construction, Engineering, Blockchain and Gym), DeFa-Token, Health Services, Contact Us and Donate. The footer repeats Home, About, Projects and Contact and includes an email newsletter field. I found Facebook and YouTube links. The live site contains no approved legal links or public account/portal journey in the inspected navigation or sitemap. Mrembo Oil is an information/product page, not an identified online shop checkout.

## Content to preserve

- The organisation says it was established in 2010 to equip young Kenyans with life skills for self-sufficiency. Its stated mission is to empower youth with knowledge and skills for self-sufficiency.
- Its established subjects are agriculture, engineering, construction, blockchain/technology education and youth/community development. The source names Farming 4.0 and De-Fa (Decentralized Farming), recycling plastics for seedlings, Hasiera Farm, organic compost/neem, Kadogo Labs/Kadogo Coins, Speed Shop Kenya and the solar tuk-tuk.
- It describes a Kenya–Germany healthcare-worker exchange programme and identifies Stephen Mc.Cormick LTD as a commercial partner. These are source-site statements, not independently verified programme outcomes or legal guarantees.
- The source identifies founder/mentor Heino Dahmen and team members Zynab, Mark Murimi and Charles Wachira.
- Contact shown on the live site: `contact@fundikipusa.co.ke`, `+254 713956590`, Mtwapa Creek, Mtwapa, Kilifi, Kenya.
- The old source pages use I-Pot/I-Pots in text and have photographs of tall blue vertical planters. The exact phrase “I-Pot Maxi” does not appear in the retrieved pages; no additional Maxi-specific claims are made here.
- The live pages include external video sources for the home, agriculture, construction, engineering, gym and health-services pages. Local assets contain one MP4 (`public/images/gym/gym.mp4`); the other named source-site video files are not present in this local media directory.

## Existing application findings

Verified from the current route tree and code:

- English and German locale routes already exist for Home, About, Projects and project details, Contact, Donate, Health Services, DeFa-Token, Shop/product details, Cart, Checkout and order status.
- The current Shop data lists four watch products; the old site's source product page is Mrembo baobab oil. No verified Mrembo product image, price or current availability was found in the local assets/catalogue, so the existing Shop catalogue was left untouched. Mrembo Oil information remains a content-migration item for a later review.
- Unprefixed auth journeys already exist for customers (`/login`, `/signup`), nurses (`/nurse/login`, `/nurse/signup`), employers (`/employer/login`, `/employer/signup`) and the private admin login (`/admin/login`). There is a private `/account` route and role-protected dashboards.
- Supabase Authentication handles sign-in and session cookies. Supabase-backed profiles, nurse/employer profiles and private nurse-document uploads are implemented. Role and authorization code were not changed.
- Public contact, donation and shop checkout forms are not connected to submissions or payment processing. Their UI does not persist submitted data. Supabase schema/types and admin overviews contain contact/order/donation records, but no public form submission was found in the inspected code.
- Cart contents use `localStorage` key `fk-cart`; next-themes stores the theme preference in browser storage; the dashboard sidebar uses a `sidebar_state` cookie for seven days. The reviewed application has no analytics/tracking script, cookie-consent banner or consent storage.
- Before this work, Portal, Gallery and Privacy/Cookie routes were absent. The current application has no public administrator registration. The local `lib/legal.ts` helper contains unlinked draft Terms and payment/delivery statements; I found no approved Terms document on the live source site, and those draft terms are not published by this change.

These privacy and storage observations describe the checked-in application code, not an audit of live production settings or Supabase account configuration. The new legal pages explicitly call for legal/operational review.

## Local media audit

The requested `public/f/image/` directory is absent. The supplied assets are under `public/images/`; I left the originals in place. The recursive inventory in [`original-media-inventory.csv`](./original-media-inventory.csv) records every file there (306 rows: 304 images/icons, one MP4 and one web app manifest), including format, byte size, dimensions, video duration, visually reviewed subject, recommended use and exact duplicate references. The directory totals 209,168,101 bytes. Contact sheets were visually reviewed for the photographs and icon sets, and an MP4 frame was inspected.

The only local video is `public/images/gym/gym.mp4`: 64,978,552 bytes, 1440 × 1440, 30.135 seconds, H.264 video and AAC audio. Its preview shows an outdoor group fitness session. The source site's other video URLs are external and are not present as local files in this asset directory. Four exact duplicate copies are identified in the CSV; none are used as separate Gallery entries. Large source photographs are rendered with `next/image` in the Gallery. The native video has controls, no autoplay and `preload="none"`.
