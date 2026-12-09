# Mindful Photography

Mindful Photography is a three-portal photography commerce application.

## Repository structure
- `frontend/` — the existing Next.js application, including the Customer experience and Ambassador and Manufacturer portal interfaces.
- `backend/` — backend domain boundaries and implementation scaffold.
- `docs/` — architecture notes and cross-portal workflows.

## Portals
1. **Customer** — browse the catalogue, manage an account, upload reference photographs where required, place demo orders, and view order information.
2. **Ambassador** — view referral information, referred orders, and commission records.
3. **Manufacturer** — review orders, coordinate production and fulfilment, manage ambassador applications, and record commission information.

There is no separate Admin Portal.

## Run the frontend
Open a terminal in `frontend/`:
```bash
npm install
npm run dev
```
Then visit http://localhost:3000.

## Current status
The frontend is currently a demonstration application. Some authentication, cart, profile, order, referral, and payment interactions use browser storage, hardcoded sample data, or simulated actions. They are not production backend services. The payment flow does not charge money.

The backend folder documents intended module boundaries; it does not yet contain a live API, database, real authentication, payment processing, or file storage. Payment provider, commission rules, payout timing, refunds, and courier integration remain undecided.

## Development rules
- Preserve the three portals and enforce their separate permissions.
- A private URL is not authorization; protected operations must be checked server-side.
- Keep uploaded customer photographs private when real uploads are implemented.
- Keep secrets out of source control.
- Replace demo persistence incrementally without breaking the existing frontend experience.
