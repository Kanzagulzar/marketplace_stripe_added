# Marketplace Project History and Feature Reference

## Purpose

This document summarizes the marketplace project, including work completed across saved development sessions, the main business logic, implementation structure, and current integration/deployment considerations.

The project is a full-stack React, Express, MongoDB, Stripe, and Cloudinary marketplace. It supports buyers, vendors, and administrators, vendor payouts, cart and checkout flows, disputes, reviews, and role-based access.

## Repository Layout

- `client/`: React and Vite frontend
- `server/`: Express and MongoDB API
- `shared/stripeConnectCountries.json`: Stripe-supported country codes
- `docker-compose.yml`: local MongoDB container

The frontend and backend run as separate applications. The frontend uses Vite, React Router, Axios, Stripe Elements, and a context-based authentication/cart implementation.

---

## Session Timeline

### 2026-12-09: Initial Configuration and Environment Help

- Identified the correct local MongoDB URL:
  - `mongodb://localhost:27017/marketplace` for a backend running on the host
  - `mongodb://mongo:27017/marketplace` for a backend running in Docker
- Explained the required environment variables for MongoDB, JWT, Stripe, Cloudinary, frontend URLs, and server configuration.
- Opened an environment-variable reference covering private credential locations and local placeholders.

### 2026-12-10: Local Startup and Authentication Fixes

- Diagnosed `MongoDB connection error: getaddrinfo ENOTFOUND mongo` when `npm start` was run directly in PowerShell.
- Clarified that `mongo` is a Docker network hostname, not a host-resolvable database hostname.
- Documented starting MongoDB with `docker compose up -d mongo`.
- Explained that the application does not contain default admin credentials.
- Documented how to locate and promote an admin account for an authorized local database.
- Changed development guidance from client port `5173` to `5174`.
- Found and fixed CORS/CSRF failures caused by the frontend running on `5174` while the backend allowed `5173`.
- Updated allowed origins and CSRF request handling so registration and login work across supported local origins.
- Fixed the "Back to marketplace" behavior for roles redirected by `/`.
- Investigated a Vercel startup failure involving Linux filename casing and startup-time imports.
- Identified Stripe environment configuration and case-sensitive import issues as deployment risks.

### 2026-12-10: Vercel Frontend Preparation

Implemented frontend deployment preparation:

- Added environment-based API configuration.
- Defaulted API requests to `/api` for Vercel proxying.
- Added `client/vercel.json` with an API proxy before the SPA fallback.
- Added `client/.env.example`.
- Kept Stripe publishable-key configuration in the frontend environment.
- Noted that `client/.env` was already tracked and could continue being tracked despite ignore rules.
- Updated the frontend code to work with both direct backend URLs and proxied `/api` URLs.

### 2026-12-11: Authentication UI and Vendor Permissions

- Redesigned login and registration pages with a split, illustrated layout inspired by the supplied reference.
- Kept the existing authentication behavior while adapting the visual style to the marketplace theme.
- Created a shared `AuthLayout` component.
- Updated vendor permissions so a vendor can:
  - Browse the marketplace
  - View vendor shops
  - Add products to the cart
  - Checkout
  - View and track buyer orders
  - Submit eligible reviews
- Added "My orders" and "Sales orders" distinctions for vendor accounts.
- Preserved restricted permissions for vendor management and administrator operations.

### 2026-12-14: Buyer-to-Seller Account Model

Discussed three account models:

1. A prominent "Become a seller" action for existing buyers
2. A seller section inside account settings
3. A buyer/seller choice during registration

The recommended model is additive account access, allowing the same account to retain buyer capabilities while gaining vendor capabilities. The current implementation already partially supports this through `hasVendorProfile` and `vendorRole`, although the underlying primary `role` is still modeled as one of `buyer`, `vendor`, or `admin`.

---

## Authentication and Authorization

### Authentication

- Registration accepts `name`, `email`, `password`, and role.
- Clients cannot create an admin account through registration.
- Registration and login issue a signed JWT stored in an HTTP-only cookie.
- JWT cookies last seven days.
- Passwords are hashed with bcrypt.
- `/api/auth/me` restores the authenticated user and their vendor membership state.
- Logout clears the authentication cookie.
- Admin credentials must be created or assigned through an authorized database process.

### Roles

The main roles are:

- `buyer`: shopping and order participation
- `vendor`: marketplace selling and buyer shopping capabilities
- `admin`: vendor, order, and dispute administration

### Vendor Membership Roles

A vendor shop may be associated with:

- `owner`: shop owner and full Stripe/vendor profile access
- `co-owner`: shop administration access
- `manager`: sales-order access and operational management

Backend middleware validates:

- JWT authentication
- User role
- Vendor ownership
- Shop membership
- Shop-specific actions

Frontend protected routes also enforce role and vendor-role combinations.

---

## Vendor Onboarding

### Vendor Profile Creation

Creating a vendor shop requires:

- A store name
- A supported country
- A Stripe Connect account

The system:

- Removes unsupported characters from the store name
- Generates a unique URL slug
- Adds numeric suffixes when a slug already exists
- Creates a Stripe Connect account
- Creates a vendor record in MongoDB
- Starts the vendor with `pending` status

The country cannot be changed after vendor profile creation.

### Stripe Onboarding

- Vendors receive Stripe account-onboarding and refresh links.
- The onboarding completion page checks Stripe account status.
- `payoutsEnabled` and `bankDetailsVerified` are synchronized from Stripe.
- Vendors cannot fulfill orders until payouts are enabled.
- Approved vendors can list products.
- Pending and suspended vendors have restricted product capabilities.

### Vendor Members

The owner and co-owners can manage shop members:

- Owners can add co-owners or managers.
- Co-owners can add managers.
- Managers receive access to vendor operations but not sensitive Stripe account information.
- Existing accounts must register before they can be added to a shop.

---

## Products and Storefronts

### Product Model

Products contain:

- Title
- Description
- Price
- Stock
- Images
- Category
- Status
- Vendor reference

Product statuses are `active` or `draft`.

### Product Rules

- Only approved vendors can create products.
- Vendors can edit and delete only their own products.
- Public product listings expose only active products.
- Stock is decremented when payment is authorized and the order becomes paid.

### Storefronts

Each approved vendor has:

- A public storefront
- A unique store slug
- A shop rating
- A product catalog
- A public URL in the form `/store/:slug`

The homepage groups active products and approved shops.

### Image Uploads

- Product images are uploaded through Multer.
- Cloudinary handles image storage.
- Product creation includes server-side upload handling.

---

## Cart and Checkout

### Cart

The frontend uses `CartContext` and `useCart`:

- Items are stored in browser/application state.
- Cart quantities can be changed.
- Items are grouped by vendor.
- Cart totals are calculated per vendor and across the checkout.
- The header shows the current cart item count.

### Multi-Vendor Checkout

Checkout accepts product IDs and quantities.

The server:

1. Loads products and their vendors.
2. Verifies each product exists.
3. Verifies requested quantities against stock.
4. Groups cart items by vendor.
5. Creates a checkout-group ID shared by all sub-orders.
6. Creates one order and one Stripe PaymentIntent per vendor.
7. Applies a 10 percent platform fee.
8. Stores the vendor payout as subtotal minus the platform fee.

Each sub-order stores:

- Buyer
- Vendor
- Item snapshots
- Subtotal
- Platform fee
- Vendor payout
- Shipping address
- PaymentIntent ID
- Checkout-group ID
- Status history

### Payment Capture

PaymentIntents use manual capture:

- The buyer authorizes payment during checkout.
- Funds remain authorized, not yet captured.
- A paid order is created before the vendor fulfills it.
- Shipping causes the PaymentIntent to be captured.
- Stock is only decremented after authorization/payment confirmation.

Stripe webhooks and the browser confirmation endpoint are both able to mark an order paid, using an idempotent MongoDB update to avoid duplicate stock changes.

---

## Orders and Escrow

### Order Statuses

Orders move through:

`pending -> paid -> processing -> shipped -> delivered`

Additional states include:

- `disputed`
- `refunded`

### Status Transition Rules

- `pending` can become `paid`.
- `paid` can become `processing` or `refunded`.
- `processing` can become `shipped`.
- `shipped` can become `delivered` or `disputed`.
- `delivered` can become `disputed`.
- `disputed` can become `refunded` or `delivered`.

Status history records:

- New status
- Timestamp
- Optional explanation

### Shipping

A vendor can mark an order shipped only when:

- The order belongs to that vendor
- The vendor's Stripe payout account is enabled
- The status transition is valid

Shipping:

- Moves `paid` orders through `processing`
- Marks the order `shipped`
- Sets the escrow release date to seven days after shipping
- Captures the Stripe PaymentIntent

### Delivery

The buyer confirms delivery.

This:

- Validates the buyer owns the order
- Moves the order to `delivered`
- Records the buyer confirmation in status history

### Escrow and Payout Release

An escrow release job identifies delivered orders whose:

- Payout status is `held`
- Escrow release date has passed

For each eligible order:

- The vendor Stripe account must exist
- Payouts must be enabled
- A Stripe transfer is created for the stored vendor payout
- Payout status becomes `released`

Escrow release can run:

- Through the scheduled server job
- Through an administrator API endpoint
- Through a secured cron endpoint

---

## Reviews and Ratings

Reviews require:

- A buyer account
- A delivered order
- The product belonging to that order

The system prevents:

- Reviewing a product not purchased in the order
- Reviewing before delivery
- Submitting duplicate reviews

Each review has a unique order/product combination. Submitting a review recalculates the vendor's average rating.

---

## Dispute Handling

### Buyer

A buyer can raise a dispute for an owned order if the order permits the transition.

The dispute stores:

- `disputed` status
- A buyer reason
- Held payout status

### Administrator

An administrator can resolve a dispute:

- **Refund:** creates a Stripe refund, marks the order refunded, and marks the payout refunded.
- **Release:** marks the order delivered and releases it for vendor payout.

The frontend includes an admin disputes page for resolution actions.

---

## Frontend Routes

Public routes:

- `/login`
- `/register`
- `/unauthorized`

Buyer/vendor routes include:

- `/`
- `/products`
- `/products/:id`
- `/cart`
- `/orders`
- `/orders/:orderId`
- `/checkout`
- `/store/:slug`

Vendor routes include:

- `/vendor/dashboard`
- `/vendor/orders`
- `/vendor/products/new`
- `/vendor/products/:id/edit`
- `/vendor/onboarding`
- `/vendor/onboarding/complete`
- `/vendor/onboarding/refresh`
- `/vendor/business-accounts`

Admin routes include:

- `/admin`
- `/admin/vendors`
- `/admin/disputes`

The root route no longer redirects vendors back to their dashboard unconditionally. The login/registration flow still directs users to role-specific destinations after successful authentication.

---

## Backend API Areas

- `/api/auth`: registration, login, logout, current-user data, admin user listing
- `/api/products`: public listings, vendor products, CRUD operations, uploads
- `/api/vendors`: vendor profiles, Stripe onboarding, storefronts, memberships, admin status
- `/api/orders`: checkout, payment confirmation, buyer/vendor/admin order views, fulfillment, escrow, disputes
- `/api/reviews`: review creation and retrieval
- `/api/webhooks`: Stripe event handling

The API uses:

- Express
- Mongoose
- HTTP-only JWT cookies
- CORS allowlists
- CSRF protection
- Role middleware
- Vendor membership middleware
- Cloudinary
- Multer
- Stripe

---

## Local Development

Start MongoDB:

```powershell
docker compose up -d mongo
```

Use this MongoDB URI for a backend process running directly on Windows:

```text
mongodb://127.0.0.1:27017/marketplace
```

Use this URI only when the backend also runs inside the Docker Compose network:

```text
mongodb://mongo:27017/marketplace
```

Start the backend:

```powershell
cd server
npm start
```

Start the frontend:

```powershell
cd client
npm run dev
```

Frontend production build:

```powershell
cd client
npm run build
```

---

## Deployment

### Frontend

The Vite frontend is configured for Vercel:

- API calls default to `/api`.
- `client/vercel.json` proxies API traffic to the backend.
- Its SPA fallback serves `index.html` for frontend routes.
- Frontend environment variables use Vite's `VITE_` prefix.

Do not commit real frontend or backend `.env` secrets.

### Backend

The backend should be configured with:

- MongoDB connection URI
- JWT secret
- Stripe secret key
- Stripe webhook signing secret
- Cloudinary credentials
- Frontend URL/allowed origin
- Server port
- Production node environment
- Optional cron secret

Deployment on Linux requires exact filename capitalization for imports and models.

---

## Validation and Known Issues at the Time of the Sessions

- The marketplace frontend's production build passed in the completed targeted work sessions.
- Targeted lint checks for modified auth/API files passed.
- Full frontend lint continued to report existing errors in unrelated files.
- Server route syntax and `git diff --check` passed for the vendor-permission changes.
- Browser preview validation required the backend to be running for authentication API checks.
- A Vercel-only server startup failure should be confirmed through runtime logs because its generic response does not expose the original stack trace.
- The project should not store or expose real `.env` values.

---

## Recommended Future Work

### Account Model

- Implement an explicit multi-role or dual-capability model for buyer/seller accounts.
- Keep buyer permissions unchanged when a seller profile is created.
- Avoid overwriting one role with another.
- Decide whether seller activation should require Stripe onboarding before or after admin approval.

### Testing

- Add backend automated tests for role access, status transitions, checkout grouping, dispute resolution, and payout release.
- Add frontend tests for protected routes and cart totals.
- Add Stripe webhook fixtures and idempotency tests.
- Validate the full frontend lint suite and address unrelated existing diagnostics.

### Reliability

- Add centralized API error handling.
- Add retry/idempotency behavior for external Stripe operations.
- Strengthen product stock reservation during checkout.
- Add tests for Vercel and Docker networking configurations.
- Enforce exact environment-variable validation at startup.

### Operations

- Define a production Stripe webhook endpoint.
- Use a dedicated cron service or scheduler for escrow release.
- Add an audit trail for vendor approvals and dispute resolutions.
- Improve admin visibility for payout and webhook failures.

---

## Scope of Included Saved Sessions

The source sessions relevant to this repository were saved from 2026-12-09 through 2026-12-14. They cover:

- MongoDB and environment setup
- Authentication and role permissions
- CORS and CSRF
- Vercel deployment
- UI redesign
- Vendor/buyer capability expansion
- Stripe and escrow architecture
- Future buyer-to-seller account design

Other saved sessions in the local session store concern a separate Bridge Inspection repository and are not implementation history for this marketplace repository.
