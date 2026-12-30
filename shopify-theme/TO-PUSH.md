# To push to Shopify (user pushes everything together)

Only the Diwali section below has been pushed; the rest is still pending. Local copies: shopify-theme/live (draft) and shopify-theme/diwali.

## Diwali theme 189487087919  PUSHED 2026-11-02 (4 sections + 6 templates, no errors)
Pull of the Diwali theme was taken 2026-11-02 before these edits. Backup of the old files: dump/diwali-before-sync/

Sections (4):
- sections/health-doctors.liquid        Safari fix: doctor photos no longer slide down on Mac
- sections/featured-in-custom.liquid    Safari fix for "in the News" strip; Diwali off-screen pause re-written to work with it
- sections/her-facts.liquid             single-number mode for the 2nd card (weight gain)
- sections/health-journey.liquid        schema default text for steps 2 and 3 only (its code stays the Diwali no-GSAP version)

Templates (6), draft content applied, Diwali festive items kept:
- templates/index.json
- templates/page.about-us.json
- templates/page.combos.json
- templates/page.for-her.json
- templates/page.for-him.json
- templates/page.healthscore 360.json

Push order: sections first, then templates (templates reference the new settings).

Kept as Diwali on purpose (not overwritten by draft):
- festive CTA headings + "Shubh Deepavali" kicker (home, about, combos, for-her, for-him, health score 360); combos CTA subheading
- home: Diwali hero photos, "Doctor-Designed Diwali Care Kits" heading, doctors "healthy, happy Diwali" footnote, blog top padding, diwali_lights + diwali_gifts, section order (kits before doctors)
- For Her: hero festive/mobile photo settings, CTA background colour
- all Diwali-only files (diwali-fx, footer diyas, announcement bar, footer/header styling, lazy-loaded scripts, calmer animations)

New in Diwali from the draft: sehat_certs section on home (placed after doctors), About Us story/mission/commitment content, step 2 + 3 text, For Her weight card + closing line, For Him hero/doctors/faq content, doctors headings.

## Diwali theme 189487087919  PUSHED 2026-11-04
- sections/sehat-reviews.liquid   product page reviews: photo/video strip no longer spills left out of the summary card; space added above the section

## Live theme 189138927919 (needs --allow-live)
- sections/featured-in-custom.liquid  (Safari flicker/jitter fix, draft version, without the Diwali pause script)
- sections/health-doctors.liquid      (Safari doctor photo fix)
- plus all other draft changes not yet on live (not compared yet)

## Draft theme 188534882607
Nothing pending.

## Diwali-only changes already pushed 2026-11-02 (NOT on draft or live)
- sections/health-doctors.liquid  doctor photo box shorter (trims the bottom), headroom above the head; all pages using the section
- snippets/diwali-fx.liquid       "Certified and doctor-checked" section is plain white (removed from the cream rule)
- templates/index.json, page.for-him.json, page.for-her.json, page.combos.json (Diwali only): FAQ questions/answers replaced with the LIVE theme's 6 (heading "Frequently Asked Questions"), Diwali FAQ design kept. Backup of the page-specific FAQs: dump/diwali-before-faq/
- templates/page.for-him.json: 2nd "far more common" card = Weight gain, 23% of Indian men overweight or obese (NFHS-5 via Down To Earth). PUSHED to Diwali. Draft local copy (shopify-theme/live) has it too but is NOT pushed; live not done.
- sections/health-faq.liquid: reads each page's own FAQ (custom.dynamic_faq on pages/collections, custom.faqs on articles) and shows it instead of the blocks, like the live product-faq. PUSHED to Diwali. Draft local copy (shopify-theme/live) has it too, NOT pushed; live theme not touched (it already uses product-faq).
- Diwali For Him split (PUSHED to Diwali only): blocks/ai_gen_block_8cb2b28.liquid (live "Shop by Category" block, copied from live), sections/sehat-common.liquid (show_facts / show_problems switches), templates/page.for-him.json (figures section, Shop by Category with cards scrolling to #sexual-wellness / #weight / #energy, "What's bothering you?" as its own hidden section). Not on draft or live. Backups: dump/sehat-common.diwali.before-split.liquid, dump/page.for-him.diwali.before-split.json
- Diwali "Shop by category" (PUSHED to Diwali only): new sections/shop-category.liquid (reusable: round photos, title + line, phone to 4K, hover pop-out when a cut-out is added), used on page.for-him.json (3 cards, big theme photos), page.for-her.json (2 cards, before the shelves), page.combos.json (replaces the "Find your kit" circles, same 4 goals). Old file kept: blocks/ai_gen_block_8cb2b28.liquid is now unused. Backups: dump/page.*.diwali.before-scat.json
- Diwali For Him weight card now 27% (NFHS-6, men overweight or obese, up from 22.9%), source ThePrint. PUSHED to Diwali; draft local copy updated, not pushed. Backup: dump/page.for-him.diwali.before-nfhs6.json
- Diwali home "help finder" (PUSHED to Diwali only): new sections/home-guide.liquid (step 1 pick For men / For women / For everyone, step 2 that category's options + chips + back), templates/index.json (new section help_finder replaces concerns; concerns kept, hidden). Backups: dump/index.diwali.before-guide.json
- Diwali For Him weight card now 36% of urban Indian men (NFHS-6, men 15-49; all-India 27 in 100 in the text). New optional per-figure "people" setting in sections/sehat-common.liquid (label + sentence). PUSHED to Diwali; draft local copies (shopify-theme/live) have both but are NOT pushed. Source link is a secondary summary (Vajiram IAS): swap for the official NFHS-6 fact sheet when available. Backups: dump/page.for-him.diwali.before-urban.json, dump/sehat-common.diwali.before-people.liquid
- Diwali For Him "Shop by Category" 4th card "Kits for men" (links to #kits; picture from the first kit product). New optional "product picture" setting in sections/shop-category.liquid; image sizes hint raised so photos stay sharp at 4K. PUSHED to Diwali only. Backups: dump/page.for-him.diwali.before-kitscard.json, dump/shop-category.before-product.liquid
- Diwali "Signs your body is asking for help" added under Shop by Category on For Him (his signs only) and For Her (her signs only), no tabs. New "Who is it for" setting (both / him / her) in sections/health-signs.liquid; brand red tone when solo. PUSHED to Diwali only. Backups: dump/health-signs.diwali.before-solo.liquid, dump/page.for-him.diwali.before-signs.json, dump/page.for-her.diwali.before-signs.json
- Diwali signs section spacing + note (PUSHED to Diwali only): one-sided health-signs has almost no own padding (top 0, bottom ~34px), "Free. Private. No sign-up." removed on For Him / For Her; shop-category bottom padding trimmed (clamp 20-34px). Backups: dump/health-signs.diwali.before-trim.liquid, dump/shop-category.before-padtrim.liquid, dump/page.for-him|her.diwali.before-trim.json
- Diwali For Him: stat card descriptions shortened (3 lines laptop/tablet, 4 narrow laptop); "Kits for men" card removed from Shop by Category; "Kits for men" shelf hidden (disabled, not deleted). PUSHED to Diwali only. Draft local copy has the shorter descriptions, not the kits removal. Backups: dump/page.for-him.diwali.before-trimtext.json, ...before-removekits.json
- Diwali For Him "Before you order, four things you can count on": panel behind it removed. New "No background behind the card" setting in sections/sehat-product-story.liquid, on for For Him only. PUSHED to Diwali only. Backups: dump/sehat-product-story.diwali.before-plain.liquid, dump/page.for-him.diwali.before-plaincard.json
- For Him hero text: heading "Real Masculine Power Starts From the Inside", subheading unchanged, body "Struggling with stamina, low energy or extra weight? Our doctors find the root cause and treat it all together." PUSHED to Diwali; draft local copy (shopify-theme/live) updated, NOT pushed. Backup: dump/page.for-him.diwali.before-hero.json
- Diwali For Him "Signs your body is asking for help" background = same ivory (#fffaf3) as "far more common". New "Section background" setting in sections/health-signs.liquid (default white, so Health Score 360 and For Her unchanged). PUSHED to Diwali only. Backups: dump/health-signs.diwali.before-bg.liquid, dump/page.for-him.diwali.before-signsbg.json
- Diwali signs section: when it has a background colour (For Him, ivory) it gets proper top/bottom padding (about 51px above the heading); white version (For Her) keeps the tight spacing. PUSHED to Diwali only. Backup: dump/health-signs.diwali.before-coloredpad.liquid
- Diwali "Shop by category" restyled (PUSHED to Diwali only, section file only): gradient background (cream to rose), gradient circles with white rim + shadow, decent hover (card lifts 5px, picture grows 8% inside the circle, red ring, red title), pop-out feature removed everywhere. New colour settings: bg_from/bg_to, disc_from/disc_to. Backup: dump/shop-category.before-gradient.liquid
- NOTE: the user has changed the For Him card images in the Diwali theme editor (cut-outs). Local shopify-theme/diwali/templates/page.for-him.json is now OLDER than the live-in-Shopify version: PULL it before editing or pushing it again.
- Diwali "Shop by category" now matches the approved AI reference (PUSHED to Diwali only, section file only): plain ivory background, one flat sand circle colour #efd9c4, thin gold ring #d99a2b, smaller heading/titles, circles 280px (3 cards) / 200px (4 cards), hover = card lifts 4px, ring turns red, picture grows 6%. Settings: section_bg (white shows as ivory), disc_color, ring_color; gradient settings removed. Backup: dump/shop-category.before-sand.liquid
- Diwali "Shop by category" size controls (PUSHED to Diwali only, section file only): section settings Circle size (0 = automatic 280px / 200px with 4+ cards), Circle size on phones, Space between the cards (0 = automatic, now about 80px at 1440); per card "Size of this circle" 60-140%. Backups: dump/shop-category.before-sizes.liquid
- Diwali For Him cleanup (PUSHED to Diwali only, NOT visually verified, user checks): new sections/sehat-facts.liquid = "It's far more common than you think" with only the figures (no problems/steps fields or code), white background setting; For Him `common` switched to this type. Hidden `common_problems` section (type sehat-common) kept untouched. snippets/diwali-fx.liquid: facts section no longer repainted ivory. sections/health-signs.liquid: always 40-64px above and below. Template was pulled from Shopify first (user's editor changes kept). Backups: dump/page.for-him.diwali.before-factsclean.json, dump/diwali-fx.before-factsclean.liquid, dump/health-signs.diwali.before-padalways.liquid, dump/diwali-before-pull2/
- Heads up: Diwali For Her template in Shopify has a stale `hover_bg` key on shop_category (saved by the editor from an older version). Remove it before the next For Her template push.
- Diwali Combos hero image size (PUSHED to Diwali only, NOT visually checked, user checks): foreground "Image size" above 100% did nothing because of two caps (hero height, 42vw width). Combos hero now uses the section's box mode (fg_grow + fg_text_clear on, scale 125); tablet picture follows the slider too (sections/hero-healthcare-banner.liquid). Box stops growing at 143%. Other pages untouched (they keep fg_grow off). Backups: dump/hero-healthcare-banner.diwali.before-fgscale.liquid, dump/page.combos.diwali.before-fgscale.json
- Diwali product page "Details" unstyled label FIXED (PUSHED to Diwali only): product descriptions wrap their [/benefits] etc. markers in <strong>/<span>/<p>, so splitting leaves an unclosed <strong> that swallows the next fold's <summary>; the browser then prints its default "Details" label. sections/sehat-product.liquid now appends closing tags to each part. Not on draft/live. Backup: dump/sehat-product.diwali.before-dangling.liquid
- Diwali Shop by Category: per-card "Width of this card" (0 = auto, up to 600px) and "Zoom the picture in this circle" (100-250%). PUSHED to Diwali only (section file only). Backup: dump/shop-category.diwali.before-cardwidth.liquid
- Diwali home: the "Celebrate this Diwali with good health." card (diwali-lights) now leads to "Who are you gifting good health to?": button jumps to #diwali-gifts (anchor added in sections/diwali-gifts.liquid, empty button link now defaults to it), button text "Choose a gift", card text reworded. PUSHED to Diwali only. Backups: dump/diwali-lights.before-giftlink.liquid, dump/diwali-gifts.before-anchor.liquid, dump/index.diwali.before-giftlink.json
- Diwali Health Score 360 page now gets the Diwali look (PUSHED to Diwali only): snippets/diwali-fx.liquid recognises the page by its "check doors" section (hcd-) and applies the same ivory/cream alternating backgrounds, gold diya divider, etc. as the home page; final CTA was already festive. Backup: dump/diwali-fx.before-hs360.liquid
- Diwali announcement bar offer (PUSHED to Diwali only): sections/diwali-announcement.liquid. Laptop (1100px+): usual messages slide down and out, the offer ("Diwali offer: buy any 3 individual products and get 15% extra off", code pill FESTIVE15, note "Limited Diwali offer") slides in from above; loops (6s / 6s, editable). Phone/tablet: offer joins the one-at-a-time rotation as "Buy any 3, get 15% extra off" + code pill. Tapping the code copies it. Needs the FESTIVE15 discount to exist in Shopify. Backup: dump/diwali-announcement.before-offer.liquid
- Diwali home help finder: space above "Who is this for?" cut from 46px to about 18px (sections/home-guide.liquid, .hgd__head margin). PUSHED to Diwali only. Backup: dump/home-guide.before-spacing.liquid
- Diwali Shop by Category on phones (<750px): one horizontally swipeable row with scroll-snap and a peek of the next card (was 2 + 1 wrapped). Cards stay centred when they all fit (For Her has 2). PUSHED to Diwali only. Backup: dump/shop-category.diwali.before-swipe.liquid
- Diwali questionnaires synced with LIVE (PUSHED to Diwali only): assets/questionnaire-engine.js replaced with the live version (language popup now asks name + mobile number, close button, compact card; lead saved and carried into the questionnaire; data to partial_submissions / questionnaire_submissions / whatsapp_requests). All other questionnaire files (config-*.js, CSS, templates, firebase config) were already identical. Live-only page NOT copied: templates/page.landing-weight.json. Backup: dump/questionnaire-engine.diwali.before-live-sync.js
- Diwali collection page /collections/all styled (PUSHED to Diwali only): new sections/collection-hero.liquid (ivory hero with title + line, maroon FESTIVE15 offer strip with copy button, quick links For Him / For Her / Combos / Health Score 360) replaces the plain banner in templates/collection.json; it also restyles the product cards page-wide (thin gold border, rounded, maroon Sale badge, maroon price, small hover lift). No background is added behind or under product images (an earlier white card__content rule hid the images, removed). sections/sehat-header.liquid: optional last menu item "Shop all" -> /collections/all (desktop + mobile). sections/diwali-announcement.liquid: offer text now links to /collections/all (offer_link setting). Backups: dump/collection-hero.before-nobg.liquid, dump/templates.collection.json.before-shopall, dump/sections.sehat-header.liquid.before-shopall, dump/sections.diwali-announcement.liquid.before-shopall
- Diwali collection page round 2 (PUSHED to Diwali only, sections/collection-hero.liquid): filters restyled (Availability/Price/Sort as gold-outlined pills, rounded dropdown panel, maroon ticks, maroon active-filter chips, mobile "Filter and sort" pill), product images now edge to edge in the card (Dawn's 12px image inset removed), pagination as round buttons (current = maroon), more space between pagination and the footer diyas. Backup: dump/collection-hero.before-filters.liquid
- Diwali collection page round 3 (PUSHED to Diwali only, sections/collection-hero.liquid): "Filter:" / "Sort by:" labels now line up with the pills (Dawn's 15px margin under the filter buttons removed), Sort by is a custom styled dropdown (rounded panel, current choice maroon) that drives Dawn's hidden native select, so sorting still works and survives Dawn's re-render; keyboard: arrows + Escape. Phone keeps the native sort in "Filter and sort". Backup: dump/collection-hero.before-sort.liquid
- Diwali collection cards round 4 (PUSHED to Diwali only): grid quick add = new option "Choice + Add to cart + Buy now" (sections/main-collection-product-grid.liquid, snippets/card-product.liquid, NEW snippets/cho-card-buy.liquid). Replaces Dawn's quantity counter and "Choose options": products with variants get a styled pack dropdown; every card has Add to cart (adds in place, updates the header count) and Buy now (adds and goes to checkout, works without JS via return_to). Grid setting "Offer products" = collection single-products: those cards get a gold border + "3 for 15% off" tag (text editable). Cards now square images, titles 2 lines, buttons aligned at the bottom so combos and single products are the same height. CSS/JS in sections/collection-hero.liquid. templates/collection.json pulled first. Backups: dump/*.before-buy
- Diwali collection cards round 5 (PUSHED to Diwali only): long pack names cut with "..." (no more card overflow), "Sale" badge replaced by the real discount ("24% off", from MRP vs price, only on the collection grid; other card uses still say Sale), badge moved to the top left of the picture. New grid settings "Offer badge image" (image picker, replaces the text tag, top right of the picture) and "Offer badge size" (40-120px, default 72). Files: snippets/card-product.liquid, sections/main-collection-product-grid.liquid, sections/collection-hero.liquid. Backups: dump/*.before-badge
- Diwali announcement bar round 2 (PUSHED to Diwali only, sections/diwali-announcement.liquid): laptop offer now shows 1.2s after landing on the first page of a visit (sessionStorage flag), later pages keep the normal 6s; slide transition faster (.45s). FESTIVE15 pill always in the filled gold style (no hover change) with a soft light sweep twice each time the offer appears (off for reduced motion). Clicking it copies the code, shows "Code copied", then goes to the offer link (/collections/all) after 0.9s; on that page it just shows the message. Backup: dump/diwali-announcement.before-fast.liquid
- Diwali collection cards round 6 (PUSHED to Diwali only): Buy now on each card is now the Shiprocket (Fastrr) checkout button, same as the product page: layout/theme.liquid loads sr-checkout on collection pages too, snippets/cho-card-buy.liquid adds productUrl + <div class="shiprocket-headless" data-type="product">, collection-hero.liquid adds #fastrrCollectionPage and restyles the button to the card (maroon pill, "Buy now", payment icons + "Powered by" badge hidden in the card only). Our own Buy now stays as the fallback outside India / until Shiprocket loads. Discount badge moved to the top right and made smaller; offer products show no discount/Sale badge (the offer tag or badge image instead). Offer badge image default 60px. Badge file converted: C:\Users\Shivang\Downloads\diwali-offer-badge.webp (320px, transparent, 26 KB) - upload it in the grid section "Offer badge image". Backups: dump/*.before-sr
- Diwali collection cards round 7 (PUSHED to Diwali only): labels restyled from the user's mockup. Offer products (Style A): one quiet gold-brown text line above the title with a small diya, "Diwali: any 3 for 15% off" (editable), no badge, no gold card border; non-offer cards keep an empty line of the same height so titles line up. Discount (Style B, right side): flat sand tag flush with the photo's top-right corner, maroon text, only the bottom-left corner rounded. Grid settings: "Offer badge image" + "Offer badge size" removed, new "Offer line icon (diya)" image picker (empty = built-in diya). Template pulled first. Backups: dump/*.before-styleA
- Diwali collection cards round 8 (PUSHED to Diwali only): corner discount tag now flush with the photo's top edge; price line = struck MRP, sale price, "% off" in one row (₹ without .00), follows the pack picked in the dropdown; dropdown sand-filled with a maroon chevron; Add to cart / Buy now (incl. Shiprocket) as rounded rectangles (10px) instead of pills. Files: snippets/card-product.liquid, snippets/cho-card-buy.liquid, sections/collection-hero.liquid. Backups: dump/*.before-price
- Diwali: "Shop all" menu item REMOVED from sections/sehat-header.liquid (code + settings). Offer clicks no longer go anywhere: announcement bar offer text and FESTIVE15 pill, and the collection hero code pill, now copy the code, show "Copied" on the pill and a message box under the header (new snippets/offer-toast.liquid): "Code FESTIVE15 copied. Add any 3 individual products to your cart, then apply it at checkout for an extra 15% off." (editable "Message after copying" in both sections). offer_link setting removed. Collection hero pill now always filled gold (no hover). Backups: dump/*.before-nolink
- Diwali offer "code copied" message restyled (PUSHED to Diwali only, snippets/offer-toast.liquid): light white notification, bottom right just above the chat bubble (112px up; 96px on phones), slides in from the right edge, close (X) button, auto-hides after 10s.
- Offer toast animation softened: short 40px slide + fade over 0.8s (ease-out), one soft gold glow around the card after it lands; leaves in 0.4s.
- Diwali Shop by Category (sections/shop-category.liquid, PUSHED to Diwali only): phone dots under the swipe row (one per card, active one is a maroon pill, tap to jump), only shown when the row actually scrolls; hidden on tablet/laptop. Also "#..." card links are now lowercased/handleized the same way the shelves build their anchors, so Combos "Hormone balance" (#hormone-Kit) now reaches the shelf (#hormone-kit). Template not changed. Backup: dump/shop-category.diwali.before-dots.liquid
- Diwali product shelves: "View all ..." link text cleared (all_label = "") on every sehat-shelf in page.combos / page.for-her / page.for-him templates (pulled first). Section code unchanged, so typing a text back in the editor brings the link back. PUSHED to Diwali only. Backups: dump/shelf-before-noall/

- Home "Who are you gifting" (diwali-gifts): new per-person "View all link" setting (falls back to collection). Him -> /pages/for-him, Her -> /pages/for-her. Files: sections/diwali-gifts.liquid, templates/index.json (Diwali theme, pushed 2026-11-04).
- Home diwali-gifts: per-person "Products" product_list setting (max 8, picked order); empty falls back to the collection. View all shows if a link or collection is set. File: sections/diwali-gifts.liquid (Diwali, pushed 2026-11-04).
- Home diwali-lights: diyas get equal widths (Metabolism label no longer widens its diya); phones: lamp max 56px, wish 10.5px. File: sections/diwali-lights.liquid (Diwali, pushed 2026-11-04).
- health-doctors (Meet Our Medical Experts): desktop (>=1100px) photo box square + portrait 118% tall, less empty space beside doctors. File: sections/health-doctors.liquid (Diwali, pushed 2026-11-04).
- featured-in-custom: wrapper painted with the section background so the Diwali diya divider sits inside Featured In (not at the bottom of the founders section). File: sections/featured-in-custom.liquid (Diwali, pushed 2026-11-04).
- floating-product-video: grown bubble gets make-small button (top right), mute toggle, progress line; Esc shrinks it; hide (x) only on small bubble. Big player gets "keep watching in small player" button (resumes in bubble at same second). File: sections/floating-product-video.liquid (Diwali, pushed 2026-11-04).
- sehat-header phone menu: health-check card arrow is now a drawn SVG arrow (maroon on gold, 44px, nudges right on tap/hover) instead of the thin text arrow. File: sections/sehat-header.liquid (Diwali, pushed 2026-11-04).
- health-doctors: square photo + 118% portrait now on phones and tablets too (was desktop only).
- Floating chat + video wait for the second section on every page: new window.sehatAfterHero helper in layout/theme.liquid (fires after a scroll once the first section bottom passes mid-screen; 6s on unscrollable pages). snippets/sehatup-webchat.liquid and sections/floating-product-video.liquid use it. Floating video added site-wide in sections/footer-group.json (home video); it removes itself on pages whose template has its own (home, Health Score 360, products with a video). (Diwali, pushed 2026-11-04)
- diwali-gifts: product row scrolls horizontally on every screen (4.3 cards on laptops, 2.5 tablet, 64% phone) with gold prev/next arrows on laptops/tablets (hidden when all fit); product names clamp to 2 lines with ellipsis. File: sections/diwali-gifts.liquid (Diwali, pushed 2026-11-04).
- WhatsApp/phone number changed everywhere 93555 39355 -> 82870 06498 (wa.me links, header WhatsApp setting, footer + landing footer phone, thank-you page, SEO schema biz_phone in layout/theme.liquid and contact-form, questionnaire-engine*.js). 28 files; old copies in dump/wa-before/. (Diwali, pushed 2026-11-04). Live + draft still have the old number.
- CORRECTION to the number change: calling number stays 93555 39355 (footer phone, landing footer phone, thank-you page phone, Google business schema biz_phone in layout/theme.liquid + contact-form). Only WhatsApp links / "Chat on WhatsApp" (wa.me + header whatsapp setting) use 82870 06498. (Diwali, pushed 2026-11-04)
- sehat-shelf: no 4-product cap. Picked products ("Or pick products", now up to 50) all show; "Show these first" up to 12; collection shelves use "Products to show (collection only)" range now up to 48. All 11 shelves on Combos/For Her/For Him set to 48 (templates pulled first; backups dump/shelf-before-limit/). Files: sections/sehat-shelf.liquid, templates/page.combos.json, page.for-her.json, page.for-him.json (Diwali, pushed 2026-11-04).
- sehat-shelf: every shelf is now one horizontal scroll row (about 4.25 cards on laptops so the next peeks; phones swipe) with prev/next arrows that hide when all products fit. Intro panel still shows only when set (.ssf--intro). File: sections/sehat-shelf.liquid (Diwali, pushed 2026-11-04).
- For Him: "Kits for men" shelf switched on (P-E-E-D kit, Shakti Surge, Shilajit Sticks Energy kit, Weight Management Kit - Male). Shelves on For Him / For Her / Combos ordered by product count, most first. Home gifts (diwali-gifts): picked products all show (up to 50), collection range up to 48, home set to 48. Files: templates/page.for-him.json, page.for-her.json, page.combos.json, index.json, sections/diwali-gifts.liquid (Diwali, pushed 2026-11-04; backups dump/shelf-before-sort/).
- Combos shelves re-sorted after products were added: Stress and sleep (3) > Weight loss (2) > Performance (2) > Hormone (1). For Him and For Her already in order. (Diwali, pushed 2026-11-04)
- LIVE: Diwali theme 189487087919 is now the published (main) theme; pushes need --allow-live. sehat-related ("Often bought with this"): curated "Pairs (our picks)" textarea setting, one line per product (23 products), sold-out/self skipped, falls back to Shopify recommendations; card markup moved to snippets/sehat-related-card.liquid. Pushed to live 2026-11-04.
- LIVE fix: diwali-announcement overlap after switching tabs. Phone message rotation + laptop scene swap now set every item at once, cancel the last pending step, and snap to one clean message on visibilitychange/pageshow/width change. File: sections/diwali-announcement.liquid (pushed to live 2026-11-04).
- LIVE fix: black flash on load. Cause: sections printed their markup before their <style>, so on a slow/partial load the browser painted them unstyled (announcement bar gift/shield/stethoscope SVGs at full width in black + big text; 48 footer diya SVGs). Moved <style> before markup in sections/diwali-announcement, diwali-lights, diwali-gifts, collection-hero, snippets/diwali-footer-diyas (+ width/height on the footer diya SVG). Rule: style first in every section. Backups dump/stylefirst/. Pushed to live 2026-11-04.
- LIVE: home-guide ("What would you like help with?") 4K: .hgd__in added to the shared 90vw big-screen width rule in layout/theme.liquid (same as HS360), heading box 760->1100px so the heading is one line (4K: 3452px wide, 184px margins, 104px heading). home-integrated: circle photos load eager (were lazy) and the slide-out waits for them (max 2.5s), so circles never animate in empty. Backups dump/4k-hin/. Pushed to live 2026-11-05.

## Live theme 190038212911: questionnaire leave reminder (added 2026-11-18, PUSHED by user, tagline version confirmed live)
Source folder: questionnaire/live/live-web-2. Upload each file as a theme asset with the same name (assets/):
- assets/questionnaire-engine.js    <- _shared/public/questionnaire-engine.js   (leave reminder card: dynamic progress bar + one tagline, no research numbers)
- assets/questionnaire-test.css     <- _shared/public/questionnaire-test.css    (#exit-modal tagline card styles)
- assets/config-mens-health.js      <- mens-wellness/public/config-mens-health.js  (tagline: never recover)
- assets/config-mens-weight.js      <- mens-weight/public/config-mens-weight.js    (tagline: never lose the weight)
- assets/config-womens-health.js    <- womens-wellness/public/config-womens-health.js (tagline: never recover)
- assets/config-womens-weight.js    <- womens-weight/public/config-womens-weight.js   (tagline: never lose the weight)
Push all 6 together: the engine reads the exit-* text from the configs.
Tests: node test-exit-prompt.mjs (in live-web-2).

## Live theme 190038212911: questionnaire load order  PUSHED 2026-11-18 (by Claude, user asked)
- sections/mens-weight.liquid, mens-wellness.liquid, womens-weight.liquid, womens-wellness.liquid
  questionnaire-test.css moved above the Firebase SDKs, and the 3 SDK <script>s now defer.
  Fixes the quiz painting late / unstyled while ~475 KB of Firebase downloaded. Local mirror: live-web-2/*/views/index.liquid.

## Live theme 190038212911: questionnaire heading jump (added 2026-11-18, NOT pushed)
- assets/questionnaire-test.css: `#questionnaire .header { display: block; }`. The theme's site-header rule `.header { display: grid }` also hit the quiz title box, squeezing the heading to 2 lines until the engine set an inline style. Staged copy: scratchpad/qpush/assets/questionnaire-test.css (= live-web-2/_shared/public).

## Live theme 190038212911: search shows products only  PUSHED 2026-11-18 (by Claude, user asked)
Edited the fresh live pull, staged in C:\Users\Shivang\AppData\Local\Temp\claude\a6be562759aefa36\83236b94-8fd7-422a-89d1-dae6ee59372b\scratchpad\searchfix
- sections/sehat-header.liquid, sections/main-search.liquid, snippets/header-search.liquid, snippets/facets.liquid (3 forms)
  Added `<input type="hidden" name="type" value="product">` after every `options[prefix]` input, so /search returns products only (no blog posts or pages with their cropped banner images). Facet/sort forms keep it while filtering. Suggestions dropdown was already product-only.
- snippets/cho-listing.liquid (collection + search listings): pack picker on product cards was Diwali beige/gold (#fdedcf bg, #f2d9a6 border, red caret) -> white, #e8e0d9 border, charcoal caret, same as the For Him/For Her/Combos shelves; filter panel header line #f3e6cc -> #e8e0d9. PUSHED with the search change.
  Verified live: header search lands on /search?...type=product, 6 products and 0 blog cards for "shilajit" (was 8 incl. 2 blogs); picker computed white / rgb(232,224,217).

## Live theme 190038212911: "Blogs" row on search results  PUSHED 2026-11-18 (by Claude, user asked)
- sections/main-search.liquid: after the product results, a "Blogs" heading + up to 6 matching posts (Shopify predictive search, resources[type]=article) as 16:9 cards so the 16:9 blog banners show whole; title (2 lines) + date; "All blogs" -> /blogs/news. Laptop 3 per row, tablet 2, phones one swipe row with the next card peeking. Hidden when no post matches and on results page 2+. Pre-change copy: scratchpad/main-search.before-blogs.liquid.
  Verified live: "shilajit" = 6 products + 6 blog cards (374x210 at laptop, 281x158 on a 390px phone, no sideways page scroll).
- sections/main-search.liquid: search box clear (x) button centred (theme pinned it at top: 1px, 6px above centre) -> top 50% + translateY(-50%). PUSHED 2026-11-18, verified live: field centre 252.8 = icon centre 252.8.

## Live theme 190038212911: hero-healthcare-banner cleanup  PUSHED 2026-11-18 (by Claude, user asked; live checked on Home/For Him/For Her/Combos, phone + laptop)
- sections/hero-healthcare-banner.liquid (Home, For Him, For Her, Combos), edited in dump/work (= live copy):
  ai_gen_id removed. Classes ai-healthcare-hero__x-<id> -> hero__x, root -> .hero, hero-highlight -> hero__highlight;
  every CSS selector scoped to the section wrapper `#shopify-section-{{ section.id }}` (Dawn style, so two heroes on a page still never clash);
  <healthcare-hero-<id>> custom element -> <div>; the unused IntersectionObserver script (only added an unused .visible class) removed. 2007 -> 1972 lines.
  Tested on the live pages before editing (same rename applied in the browser, every computed style of all hero elements compared): 0 differences on Home / For Him / For Her / Combos at 390, 820, 1280, 1920, 3840 px (only unicode-bidi normal->isolate, a div default, no visual effect).
  Original: dump/hero-healthcare-banner.before-rename.liquid. Script: dump/rename-hero.js.

## Live theme 190038212911: hero doctors photo always bottom right  PUSHED 2026-11-18 (by Claude, user asked; live files = staged, pages checked)
- sections/hero-healthcare-banner.liquid: removed settings foreground_position_x / _y (all 4 heroes used right + bottom), the fg_x/fg_y/fg_tx/fg_ty variables and every left/center/top branch; photo is now just `right: <offset>%; bottom: <offset>%`. Offset settings relabelled "Distance from the right edge" / "Distance from the bottom". 107 settings (was 109), 1910 lines.
- templates/index.json, page.for-him.json, page.for-her.json, page.combos.json: the 2 saved values removed (8 lines, nothing else touched).
  Staged (section + fresh template pulls): scratchpad/fgfix. Templates MUST be re-pulled and the 2 keys removed again right before pushing if anything was saved in the theme editor after 2026-11-18 ~17:00.
  Tested on live pages: removing the only CSS line that changes (transform: translate(0, 0)) = 0 differences on all hero elements, Home 390/1280/1920, For Him 820, For Her 1280, Combos 390.

## Live theme 190038212911: hero overlay settings removed (added 2026-11-18, LOCAL ONLY, user reviewing in dump/work, NOT pushed)
- dump/work/sections/hero-healthcare-banner.liquid: removed settings Image opacity (background_overlay_opacity, 100% everywhere = opacity: 1), Overlay color, Overlay strength (0 everywhere, so its CSS was never printed), the ov / ov_alpha variables, the `if ov > 0` block and the opacity line. Overlay <div> kept (dark/light text fades use it). 104 settings, 1876 lines.
- dump/work/templates/index.json, page.for-him.json, page.for-her.json, page.combos.json: replaced with the live copies (they had the user's newer editor edits, e.g. doctor experience 7+/5+), then the 3 overlay values removed from each hero (12 lines).
  Re-pull the 4 templates and redo the removal before pushing if the theme editor saved anything in between.
  Tested on live pages: removing the opacity line (the only rendered change) = 0 differences, Home 390/1280, For Him 1280, For Her 390, Combos 1920.

## Live theme 190038212911: hero-healthcare-banner REBUILT (added 2026-11-18, LOCAL ONLY in dump/work, NOT pushed) - supersedes the "overlay settings removed" entry above
- dump/work/sections/hero-healthcare-banner.liquid: rewritten. 38 settings (was 109 this morning), 545 lines (was 2007). One "Text style" select (dark = white text on a dark photo, Home; light = dark text on a light photo, the rest) sets every colour through CSS variables (--hero-ink/body/accent/accent-hover/line/line-hover/shadow). Removed: other layout modes, white panel, split layout, mobile overrides, festive text, note, button style/colour/size settings, and every rule that was overridden at all widths (heading/subheading/button base sizes, button paddings). Section padding is one setting `padding_y`. Button 2 opens a new tab when its link is external (://), same result as before (only Home's WhatsApp).
- dump/work/templates/index.json, page.for-him.json, page.for-her.json, page.combos.json: hero settings rewritten to the new ids (text_style, padding_y + the kept ones); everything else in the files identical to live. Script: dump/rebuild-hero-templates.js. Originals: dump/hero-healthcare-banner.before-rebuild.liquid, dump/templates-before-rebuild/.
  Tested with `shopify theme dev` (hidden development theme 190204936495, never published) vs live: every hero element's position, size and ~55 computed styles compared on Home/For Him/For Her/Combos at 390, 820, 1280, 1920, 3840 px: no visible difference (only max-width 100%->none on .hero, the unused 1400px cap on the container below 1041px, and the wrapper text colour on the light pages, which no visible text inherits). 0 Liquid errors.
  BEFORE PUSH: re-pull the 4 templates, re-run rebuild-hero-templates.js on them (it maps old ids -> new), push section + 4 templates together.

## Live theme 190038212911: simple video landing page (added 2026-11-27, NOT PUSHED)
- sections/landing-simple-video.liquid   new section: video with full controls (schema video / YouTube-Vimeo), heading, line, button. Mobile single column, laptop two columns.
- templates/page.landing-simple.json     new page template (assign it to a page in Shopify admin).
TODO LATER: mobile popup. After X seconds (schema setting) a side popup "Claim offer" slides in on mobile only.

## Live theme 190038212911: Google Ads add-to-cart conversion (added 2026-11-27, NOT PUSHED)
- assets/add-to-cart-tracking.js   fires the AW-17286427346 add-to-cart conversion (value 1.0 INR) after each successful /cart/add (fetch and XHR).
- layout/theme.liquid: add ONE line before </body> (after the existing gtag snippet):
  <script src="{{ 'add-to-cart-tracking.js' | asset_url }}" defer="defer"></script>

## Live theme 190038212911: video landing flow TEST page  PUSHED 2026-11-27 (2 files, no errors; popup slider capped at 100s)
- sections/landing-video-flow.liquid     test flow: sticky top banner with close, full-width video with controls, popup at schema second (once, closable), video shrinks to top on end, CTAs (website, claim, YouTube, Instagram, LinkedIn). All links get utm_source=sehatup&utm_medium=landing_video&utm_campaign=<campaign>&utm_content=<place>.
- templates/page.landing-video-flow.json  test template. Upload a test video in the section settings.

## Video landing flow revision PUSHED 2026-11-27
- sections/landing-video-flow.liquid: full-screen video, thin top strip (sticky, closable), popup at set second, shrink on end, logo + CTAs + YouTube/Instagram/LinkedIn.
- layout/landing.liquid: footer hidden for template landing-video-flow only (other landing pages unchanged).
- templates/page.landing-video-flow.json: footer logo added.

## Video landing flow rebuild PUSHED 2026-11-27
- sections/landing-video-flow.liquid: matches "Ashwagandha Sample Flow.dc.html" (strip, card at 10s once per session, portrait shrink, replay, CTA with Follow us on, real social logos, logo picker).


## Discount landing page (added 2026-11-28, NOT PUSHED)
- sections/landing-discount-flow.liquid: copy of the video flow. Buttons copy the discount code (setting discount_code, default SAVE100), then open the product page (setting claim_link). Code shown on the offer card.
- templates/page.landing-discount-flow.json: test template. Set discount_code in admin before going live.

## Pushed 2026-11-28: landing-video-flow (spacing, smaller end card, border, back card in body) and landing-discount-flow + page.landing-discount-flow.json (new)

## Header search filter PUSHED 2026-11-28
- sections/sehat-header.liquid: header dropdown (JS, search/suggest.json) now skips products tagged sample-hidden. Needed because the live header does not use predictive-search.liquid.

## Cart redesign + payment note (added 2026-11-28, NOT PUSHED)
- live/sections/main-cart-footer.liquid: "You saved" hidden at ₹0; continue shopping under Checkout; payment note (prepaid free delivery, COD partial ₹150, trial pack ₹25 prepaid only when the variant 59055069626671 is in the cart).
- live/sections/main-cart-items.liquid: continue link removed from top; product image background, smaller image and quantity buttons, remove button right-aligned, summary box styles.
Admin still needed: set trial pack price to ₹25, and remove the ₹50 shipping rate for it (prepaid, no delivery charge).

## Trial pack pricing (2026-11-28): product stays Rs 0, sample delivery Rs 25 (replaces the Rs 25 product price and Rs 50 rate). Cart note updated and pushed.

## Live theme 190038212911: product page first photo = chosen pack  PUSHED 2026-12-01 (verified live: no-variant URL = Pack of 1 pouch first, 7 slides)
- sections/sehat-product.liquid (fresh live pull + 2-line fix, copy in dump/work): gallery used `product.selected_variant`, which is empty when the URL has no ?variant= (search, collections), so the pack photo was dropped and the video/other photo came first. Now uses `variant` (selected or first available pack). E.g. HormoniHerb from search now opens on the Pack of 1 pouch, same as clicking Pack of 1.

## Live theme 190038212911: hide sample-hidden products from collections + recommendations  PUSHED 2026-12-01 by Claude (user asked; verified: 0 trial-pack cards on /collections/all, ld+json valid, direct link 200)
Fresh live pulls + one skip line each (copies in dump/work and scratchpad/hidefix):
- sections/main-collection-product-grid.liquid: product grid and its SEO item list skip products tagged sample-hidden (the Rs 0 Ashwagandha Trial Pack showed on /collections/all). SEO list comma now uses a flag so a skipped first item can't leave a stray comma.
- sections/sehat-related.liquid, sections/related-products.liquid: "you may also like" recommendations skip sample-hidden.
Product page itself still opens by direct link (landing pages need it). Search, predictive search and header dropdown already skipped it.

## Quizzes: one set of risk bands everywhere (2026-12-02, NOT PUSHED)
- live/assets/config-mens-weight.js, config-womens-weight.js, config-womens-health.js (copied from questionnaire/live/live-web-2, which matched live before this change).
- Report title, report text, recommended products and timeline now use the same bands as the risk label: 0-30 Critical, 31-60 High, 61-84 Moderate, 85+ Low (before: below 25 / 25-60 / 61-80 / 81+). Shared helper `quizRiskBand` at the top of each file; timeline keys renamed critical/high/moderate/low.
- config-mens-weight.js also: sleep points corrected (less than 5 h = 10, 5-6 h = 6, 7-8 h = 1, more than 8 h = 3; was 1 / 10 / 6 / 3).
- Check: node questionnaire/live/live-web-2/test-risk-bands.mjs
- Quiz products now point at real store products (assets/product-database-common.js + all 4 configs). Before, 7 codes pointed at handles that do not exist, so those products never showed:
  - Men's weight tea: SLIMTOX_RELAX_TEA -> leanroutine (LeanRoutine). Women keep Slimtox Energy Tea.
  - THYROIDINUM -> thyrostatin-3x (Thyrostatin 3X).
  - Men's wellness: ED -> BOLDUP (boldup-50-mg). Both -> PERFORMANCE_KIT (p-e-e-d-integrated-kit). PE -> nothing extra (Ashwagandha + Shilajit only). Tadalafil and Dapoxetine codes removed.
  - Removed (not sold): Ignite, Metabolic Multi, Estrogen Balance, Valora, the old slimtox-tea entry.
  - Check: node questionnaire/live/live-web-2/test-product-codes.mjs (add --store to check handles live).
- Push: shopify theme push --store 0ec320-gj --theme 190038212911 --allow-live --only assets/config-mens-weight.js --only assets/config-mens-health.js --only assets/config-womens-weight.js --only assets/config-womens-health.js --only assets/product-database-common.js --nodelete

## Landing video pages: QR tracking + Clarity events (2026-12-03, PUSHED by Claude on user request, verified live)
Live theme 190038212911. Pages: /pages/ashwagandha-discount and /pages/ashwagandha-sample-video. Only the two section files change (templates untouched, so theme editor settings stay).
- Buttons keep the visitor's own utm_source / utm_medium (QR visitors stay qr / poster_qr) and add utm_content = which button. Visitors with no UTM still get sehatup / landing_video.
- YouTube / Instagram / LinkedIn icons no longer get UTM.
- Button taps were sent to window.gtag, which does not exist on these pages, so none were recorded. Now Clarity events: tap_cta_claim, tap_popup_claim, tap_strip_claim, tap_exit_guard_claim, tap_cta_website, tap_social_*, coupon_copy (discount page).
- Offer events to Clarity (pushed 2026-12-03, second push): popup_shown, popup_closed, strip_closed, exit_guard_shown.
- Video watch to Clarity: events video_play, video_sound_on, video_10, video_20 ... video_100 (every 10%, pushed 2026-12-04; was 25/50/75/100), and custom tag video_watched = furthest 10% step.
- Check after push: open a QR link, the claim button link should end with utm_source=qr&utm_medium=poster_qr&...&utm_content=cta_claim.
- Push: shopify theme push --store 0ec320-gj --theme 190038212911 --allow-live --only sections/landing-ashwagandha-sample.liquid --only sections/landing-discount-flow.liquid --nodelete

## Live theme 190038212911: blogs back in search product grid (REGRESSION)  PUSHED 2026-12-03 by Claude (user asked; verified: header search "shilajit" = 6 products, 0 blog cards in grid, Blogs row still there)
- sections/sehat-header.liquid: the 2026-11-18 `type=product` input was lost when the header was pushed from dump/work on 2026-11-28 (dump/work never got the 11-18 fix). Header search went to /search?q=..&options[prefix]=last, so 2 blog posts showed as cards inside the product grid (and again in the Blogs row). Re-added the hidden input, and "See all results" link now also carries &options[prefix]=last&type=product.
  Minimal staged copy (fresh live pull + these 2 lines only): C:\Users\Shivang\AppData\Local\Temp\claude\a6be562759aefa36\8d403a52-b7e1-4d3f-90bd-9f322f5bbe81\scratchpad\searchfix2
  dump/work/sections/sehat-header.liquid also fixed, but it carries other unpushed header changes (search input font, image tile, phone search row scroll) - don't push it by accident.
  dump/work/sections/main-search.liquid was stale (no type=product, no Blogs row): replaced with the live copy.
  Push (from the searchfix2 folder): shopify theme push --store 0ec320-gj --theme 190038212911 --allow-live --only sections/sehat-header.liquid --nodelete

## Checkout: Fastrr for every visitor (2026-12-04, PUSHED by Claude on user request, verified live)
Live theme 190038212911, layout/theme.liquid only.
- Before: Fastrr checkout showed only if the browser timezone was Asia/Kolkata or Asia/Calcutta; any other timezone got Shopify's own Checkout and Buy it now buttons. Order #2106 (4 Dec) went through Shopify's checkout this way, with no UTM and no Fastrr tags.
- Now: renderButton(true) for everyone (getUserTimezone and checkAndSetButtonVisibility removed).
- Backup of the live file before the change: shopify-theme/backups/2026-12-04-theme-liquid/layout/theme.liquid
  Restore: shopify theme push --store 0ec320-gj --theme 190038212911 --allow-live --only layout/theme.liquid --nodelete --path shopify-theme/backups/2026-12-04-theme-liquid
- The old local live/layout/theme.liquid was out of date (missing the sehatLater / sehatAfterHero loaders and newer head changes); it is kept as backups/2026-12-04-theme-liquid/theme.liquid.old-local-copy and live/layout/theme.liquid now equals the live file.

## Key ingredients update (2026-12-11), LIVE theme 190038212911  PUSHED 2026-12-11
Push these two files from dump/work (dump/work/sections/sehat-product.liquid has the newer pack-image code; do NOT push the shopify-theme/live copy of it):
- snippets/sehat-facts.liquid      full Key ingredients lists for 17 products from "SehatUP_Product_Catalogue (2).xlsx"; Thyrostatin gets a new `other` field
- sections/sehat-product.liquid    shows "Other ingredients: ..." under Key ingredients when a product has `other` (only Thyrostatin)
Push order: snippet first, then section.
Product descriptions were NOT changed. Backup of all 38 live descriptions: shopify-theme/backups/product-descriptions-2026-12-11/

## Reels section (2026-12-11), LIVE theme 190038212911  PUSHED 2026-12-11
- sections/sehat-reels.liquid  NEW "Reels" section: 9:16 videos from Files, one block per reel, product pill + link, arrows on/off, auto scroll on/off + speed, reels visible desktop/phone
- templates/page.for-him.json, templates/page.for-her.json  Reels added after shelf_kits with 5 empty reel blocks
Empty reels print nothing on the live store (placeholders only in the theme editor). Local copies: dump/work/sections + dump/work/templates.

## Floating video page rules (2026-12-11), LIVE theme 190038212911  PUSHED 2026-12-11
- sections/floating-product-video.liquid  PAGE RULES list at the top (fpv_reveal_at per page template suffix + fpv_footer selector). For Him / For Her: bubble waits until "Shop by category" scrolls into view.
Backup of the previous live file: shopify-theme/backups/floating-product-video.before-2026-12-11.liquid
Not done yet: landing pages still use the older copy sections/floating-product-video-pcod.liquid (1191 lines, no page rules).

## Product page disclaimer (2026-12-26), LIVE theme 190038212911  PUSHED 2026-12-26 by Claude (user asked; verified live: Orlistat note + link opens fold, Female kit shows Garcinia + Slimtox, Diaboglob shows none, phone 390px OK)
Push from dump/work (its sehat-product.liquid was a fresh live pull on 2026-12-26 + these changes only):
- snippets/sehat-disclaimer.liquid   NEW. Disclaimer text per product from the "Product Disclaimer" doc (finalised tab), with the team's changes: Slimtox = women, LeanRoutine = men, Thyrostatin for men too, Boldup + Orlistat = "Prescription medicine" (prescription packed with the order + sent on WhatsApp), Boldup also warns about nitrate medicines.
- sections/sehat-product.liquid      short disclaimer line under the buy buttons ("Read full disclaimer" opens the fold) + new "Disclaimer" fold after Delivery. Kits join their products' text; a kit with any product not in the doc shows nothing.
No disclaimer shows yet for: Diaboglob, Zencal D3K2, Aloezy, Shilajit Honey Sticks, Shilajit Resin, ShaktiSurge kit, Shilajit Sticks kit (not in the doc).
Backup of the live section before: shopify-theme/backups/2026-12-26-disclaimer/sections/sehat-product.liquid
Push order: snippet first, then section.
- Push: shopify theme push --store 0ec320-gj --theme 190038212911 --allow-live --path dump/work --only snippets/sehat-disclaimer.liquid --only sections/sehat-product.liquid --nodelete
Check after push: /products/orlistat-60-mg shows the line under Buy; the link opens Disclaimer. /products/diaboglob shows neither.
Styling (same push): note = stone panel (#faf7f4, hairline border, 14px radius) with bold label + red "Read full disclaimer" link and down chevron. Click opens the fold through the accordion (animated), waits 420 ms if another fold was open (it shuts and moves this one up), scrolls the fold to just under the sticky header, focuses its summary, short red ring flash. Fold: label as small heading, kit products split by hairlines, common paragraph smaller under a hairline.
No product metafield was reused: none free for text (Subtitle 9 products, Tagline 23, Product FAQs 22; only "Google: Custom Product" is unused and it is true/false). Text stays in snippets/sehat-disclaimer.liquid.
2026-12-26 follow-up PUSHED by Claude (user asked, verified live on Boldup 100): red ring flash removed (it looked like a focus box and left a peach line fading on the divider); focus moves to the fold only for keyboard use. Inner label heading gone: label is now bold inline at the start of the first paragraph ("Prescription medicine. Sold only with..."). Disclaimer body 14px muted; closing legal paragraph smaller, no extra line above it.
- LIVE layout/theme.liquid: IntelliTicks script added just before </head> (client 6b1cee2e82f6aeeef32de026_c). User added it in the live theme editor on 2026-12-28. Added to dump/work/layout/theme.liquid (the up-to-date copy) and shopify-theme/live/. Push layout/theme.liquid from dump/work ONLY: shopify-theme/live/ is older (missing the article keywords meta and the free-sample 1-per-cart script).
- LIVE sections/lead-popup.liquid (from dump/work): DPDP consent tickbox above the submit button (not pre-ticked, submit blocked until ticked, links the privacy policy, says 18 or older). Each lead now also saves consent, consentVersion, consentText, consentAt to popup_leads and the Sheet. Added 2026-12-29. PUSHED by user 2026-12-29, verified live.
- LIVE sections/lead-popup.liquid follow-up (2026-12-29, NOT PUSHED): tickbox drawn to match the inputs (18px, hairline border, 5px radius, brand red + white tick when ticked), letter-spacing normal, "I am 18 or older" and "Privacy Policy" kept on one line each. Old fine print "Your details are safe with us..." removed (markup, CSS and the Consent / fine print editor setting). Push: cd dump\work, shopify theme push --store 0ec320-gj.myshopify.com --theme 190038212911 --allow-live --only sections/lead-popup.liquid Also: whole popup fits one screen without scrolling (spacing tightens at max-height 900px, subheading hides at max-height 640px; tall screens unchanged), tickbox text shortened to 2 lines ("I agree to be contacted by call or WhatsApp about my health query, as per the Privacy Policy. I am 18 or older."), consentVersion 2026-12-29b. PUSHED by user 2026-12-29, verified live.
- LIVE sections/lead-popup.liquid (2026-12-29, NOT PUSHED): removed the "Please fix the highlighted field(s)" line under the button; each field shows its own error, so it was a duplicate (most visibly for the tickbox). Same push command as above.

## Quizzes: DPDP consent tickbox (2026-12-29, NOT PUSHED)
- Source: questionnaire/live/live-web-2 (engine matched live before this change, checked 2026-12-29). Copied to shopify-theme/live/assets.
- assets/questionnaire-engine.js: consent tickbox (EN + Hindi, not pre-ticked, links /policies/privacy-policy, says 18 or older) in the language popup, required before picking a language. Anyone who closed the popup gets the same tickbox under Start on the welcome screen; Start is blocked until ticked. Asked once per quiz per browser (localStorage su_consent_<quiz>).
- Proof saved as `consent` {given, at, version, where, language, text} on partial_submissions (popup lead, About You, every progress save) and, via the 4 configs, on questionnaire_submissions.
- The 4 config files also carry the UNPUSHED risk-band change above, so push both sections together.
- Push: shopify theme push --store 0ec320-gj --theme 190038212911 --allow-live --only assets/questionnaire-engine.js --only assets/config-mens-weight.js --only assets/config-mens-health.js --only assets/config-womens-weight.js --only assets/config-womens-health.js --only assets/product-database-common.js --nodelete
- Check after push: open a quiz in a private window, try a language without the tick (red error), tick and continue; the new partial_submissions doc has consent.
- LIVE sections/footer.liquid (from dump/work, 2026-12-29, NOT PUSHED): DPDP grievance line under the copyright: "Grievance Officer: Amit Singh Sandhu, support@sehatup.com" (small, muted, email is a mailto link). Push: cd dump\work, shopify theme push --store 0ec320-gj.myshopify.com --theme 190038212911 --allow-live --only sections/footer.liquid
