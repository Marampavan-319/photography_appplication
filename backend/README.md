# Backend foundation

This directory defines the intended backend boundaries. It deliberately does not select or install a backend framework, database driver, payment SDK, or cloud-storage SDK. Those choices must be finalized before implementation.

## Planned domain modules
- authentication — sign-in, sessions, password reset, role and account-status checks.
- customers — customer profiles and addresses.
- catalogue — product catalogue read operations and controlled catalogue maintenance outside the Manufacturer Portal.
- orders — order creation, status history, and cancellation eligibility.
- uploads — secure reference-photo upload and private access.
- ambassadors — applications, approvals, referral identities, and attribution.
- commissions — eligibility, calculation records, balances, and payout history.
- manufacturing — production progress, quality checks, and rework.
- payments — payment records, reconciliation, and refunds after provider decisions.
- support — enquiries, complaints, and response status.
- notifications and reporting — operational notifications, summaries, and exports.

## Security boundary
There are exactly three portals: Customer, Ambassador, and Manufacturer. A private URL is not authorization. Every protected operation must verify the authenticated account, role, account status, ownership, and record-level permissions on the server.

## Not implemented
There is no live API, database connection, real authentication, payment processing, file storage, courier integration, or commission transfer in this scaffold. Do not present browser-side demo state as production persistence.
