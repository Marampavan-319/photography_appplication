# Session 1 — Core Product Catalogue and Portal Access

## Scope
Session 1 establishes one shared source for the standalone products listed in the Mindful Memories Pricing & Exclusive Combo Collections catalogue. The Customer, Ambassador and Manufacturer experiences import the same product list through `@/data/catalogue`.

## Standalone product master
- Albums: A4, A3 Premium and Signature, each with 80, 100, 150 and 200 photo variants (12 catalogue entries).
- Frames: 12 × 8 and 12 × 18.
- Calendars: 3-page and 6-page.
- Polaroids: 10-photo pack.
- Journey Book.
- Album add-ons: Mixing Sheets and Suitcase-Type Album. The 6-page calendar is represented by the same standalone calendar item, not a duplicate item.

The listed catalogue prices are preserved. Journey Book, Mixing Sheets and Suitcase-Type Album are marked `priceOnRequest`; their numeric placeholder is not a selling price and must not be used for checkout. Combo packages and combo upgrade rules are reserved for Sessions 2 and 3.

## Portal access policy

| Capability | Visitor | Customer | Ambassador | Manufacturer |
|---|---:|---:|---:|---:|
| Browse published catalogue | Yes | Yes | Yes | Yes |
| View product details and catalogue prices | Yes | Yes | Yes | Yes |
| Place an order | No | Yes | No | No |
| View own profile, cart and orders | No | Yes | No | No |
| View own referral activity and permitted attributed orders | No | No | Yes | Operational access only |
| Manage product availability and stock | No | No | No | Yes |
| Change official product content or prices | No | No | No | No |

## Authentication status and security boundary
This repository is currently a frontend demonstration, not a production identity system:
- Customer sign-in and registration are handled in browser-side application state/LocalStorage.
- Ambassador sign-in and session state are also browser-side. The dashboard checks for an Ambassador session and redirects to the Ambassador sign-in page when it is absent.
- Manufacturer dashboard pages have a server-side session-cookie check, but the current credentials and signing secret are demo constants in source code.
- Browser-side route checks and LocalStorage records can be modified by a user and must not be treated as security boundaries.
- The current repository has no persistent shared account database or completed production authentication service.

Therefore, the access matrix above is the intended role policy, while the current login flows remain demo-only. Production enforcement requires server-side identity verification and authorization on every protected data operation. Do not expose customer addresses, uploaded photographs, payment details or unrelated customer records to Ambassadors.

## Catalogue data notes
- Product images currently reuse existing local catalogue artwork as placeholders. Replace them with approved product-specific assets when supplied.
- The PDF does not provide inventory quantities. Current seeded quantities are demo-only and are not real stock statements.
- No unlisted product specifications, materials, photo upload counts or production promises have been inferred.
- Price-on-request items must not be added to cart or checked out at a zero price.
- All portal views must continue to respect the existing paused/out-of-stock visibility rules.

## Deferred to later sessions
- Session 2: themed combo collections and their included components.
- Session 3: combo options, album upgrades, add-ons and price calculation rules.
- Session 4: end-to-end availability, order snapshots, referral attribution and fulfilment integration.
