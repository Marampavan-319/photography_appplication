# Application architecture

## 1. Application boundary
The product has exactly three portals: Customer, Ambassador, and Manufacturer. There is no separate Admin Portal. The frontend and backend are separate application areas and will communicate through documented API contracts once the backend is implemented.

## 2. Portal responsibilities

### Customer
- Browse public products and collections.
- Register, sign in, and manage their own profile and addresses.
- Maintain favourites and cart.
- Upload a reference photograph when an order requires one.
- Submit an order and view order history and status.
- Submit support enquiries and eligible reviews.

### Ambassador
- Apply and view application status.
- After approval, access a unique referral code/link.
- View permitted referred-customer and referred-order information.
- View commission records and payout history.
- Access only their own ambassador account and authorized referral data.

### Manufacturer
- Review customer orders and reference-photo requirements.
- Coordinate production, quality checks, packaging, and dispatch updates.
- Review ambassador applications and activate approved accounts.
- Assign referral codes/links and review attributed orders.
- Record commission calculations and payout status.
- View operational reports and customer enquiries needed for fulfilment.

The Manufacturer Portal catalogue view is read-only in the current requirements. Product catalogue changes are not performed through this portal.

## 3. Cross-portal workflows

### Order and fulfilment
Customer browses → selects product → provides required reference photograph → checks out → order is recorded → Manufacturer reviews it → production progresses → quality inspection → packaging/dispatch → Customer sees status updates.

### Ambassador referral
Applicant submits an application → Manufacturer reviews it → approved account is activated and receives a referral identity → customer arrives through the referral link/code → eligible order is attributed → commission eligibility is evaluated → Manufacturer records payout status → Ambassador views the resulting records.

### Support
Customer submits an enquiry → the responsible team reviews it → response and status are recorded → Customer can review the enquiry status.

## 4. Backend module boundaries
Authentication, Customers, Catalogue, Orders, Uploads, Ambassadors, Commissions, Manufacturing, Payments, Support, Notifications, and Reporting are separate domain modules. They may initially run inside one backend application (a modular monolith). Splitting them into independent services should wait until operational needs justify it.

## 5. Data ownership and security
- Customers can access only their own profile, addresses, orders, uploads, reviews, and support records.
- Ambassadors can access only their own profile, referral attribution, permitted referred-order fields, and commission records.
- Manufacturer users require explicit Manufacturer permissions and access only to operational data needed for their work.
- The server must enforce authentication, role checks, account status, ownership, and record-level authorization for every protected request.
- Referral codes are not proof of identity or permission.
- Reference photographs should be private by default and accessible only to authorized order participants.
- Payment credentials should be handled by the selected payment provider; store transaction references and statuses, not raw card details.
- Secrets belong in environment configuration, never source control.

## 6. Decisions still required
Backend framework and hosting, database and deployment topology, payment provider, refund policy, commission rate and eligibility, payout timing/method, courier provider, photograph-retention rules, and notification channels are not decided by this restructure.

## 7. Current implementation versus target
The existing frontend includes simulated workflows and browser-side persistence/sample data. This restructure does not turn those demos into server-backed features. Backend implementation, API contracts, database migrations, secure upload handling, and end-to-end tests remain future work.
