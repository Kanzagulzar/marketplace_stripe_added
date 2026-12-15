# Marketplace Platform

## Complete Project Documentation

**Document status:** Client Shareable  
**Project:** Kanzagulzar/marketplace_stripe_added  
**Document date:** 15 December 2026  
**Technology:** React, Vite, Express, MongoDB, Stripe, and Cloudinary

---

## 1. Executive Summary

Marketplace is a full-stack e-commerce platform that connects independent sellers with buyers through a shared storefront experience. The application provides account registration and login, shopper and seller roles, Stripe seller onboarding, product catalog management, a cart, multi-vendor checkout, order tracking, delivery confirmation, buyer reviews, vendor payouts, dispute resolution, and administrative approval.

The platform is built around three principal user types:

- **Buyers**, who browse approved shops, purchase products, track orders, confirm delivery, raise disputes, and submit reviews.
- **Vendors**, who create shops, complete Stripe onboarding, receive administrative approval, list products, manage their catalog, fulfill orders, and receive payouts.
- **Administrators**, who approve or suspend vendors and resolve disputes.

A cart containing products from multiple stores is divided into separate vendor sub-orders. Each sub-order receives its own Stripe PaymentIntent. This allows the platform to represent one shopper checkout while keeping each seller's items and payout separate.

---

## 2. Project Objectives

The project is designed to provide:

- A professional marketplace rather than a single-vendor store.
- Separate buyer, seller, and administrator experiences.
- Approval-based seller participation.
- Secure Stripe payment processing.
- Vendor-specific catalog and order management.
- A clear order lifecycle.
- A delayed payout period for dispute handling.
- Public storefronts and searchable products.
- Cloud-hosted product images.
- Responsive account and marketplace interfaces.

---

## 3. Scope at a Glance

### Included

- Account registration and login
- Secure HTTP-only authentication sessions
- Buyer, vendor, and administrator roles
- Vendor shop creation
- Stripe Connect onboarding
- Country validation for supported Stripe markets
- Vendor member and shop administration roles
- Administrative shop approval and suspension
- Public storefronts
- Product categories and stock
- Cloudinary product image upload
- Session-based cart
- Multi-vendor checkout
- Stripe manual payment capture
- Buyer and vendor order views
- Shipping, delivery, and dispute workflows
- Ten percent platform fee calculation
- Seven-day escrow period
- Stripe payouts
- Stripe refund support
- Buyer product reviews
- Vendor rating recalculation
- Vercel frontend routing and API proxy configuration
- MongoDB Docker configuration for local development

### Not Currently Established as a Complete Production Feature

The following items are not fully proven or implemented across the repository and should be treated as outstanding work:

- Automated test suite
- Full buyer/seller dual-role account model
- Complete password recovery
- Email notifications
- Shipping-label or courier integration
- Tax calculation
- Product and order search with advanced filters
- Full inventory reservation across simultaneous checkouts
- Complete webhook event audit and retry policy
- Comprehensive Stripe transfer idempotency/reconciliation
- Production monitoring and alerting
- Customer support ticketing
- Formal administrative audit logs
- Return-management workflow
- Delivery tracking numbers
- Advanced analytics and reporting
- Internationalized content and currency support

---

## 4. System Architecture

### 4.1 High-Level Architecture

```text
Browser
  |
  | React/Vite application
  v
Axios API client
  |
  | HTTPS, cookies, CSRF headers
  v
Express API
  |
  +--> MongoDB / Mongoose
  +--> Stripe Payments and Connect
  +--> Cloudinary image storage
  +--> Stripe webhooks
  +--> Escrow release scheduler
```

### 4.2 Frontend

The frontend is a React single-page application built with Vite.

Principal frontend technologies:

- React
- React Router
- Axios
- React Context
- Stripe.js
- Stripe React Elements
- Browser `sessionStorage`
- Vite environment variables

Principal frontend concerns:

- Authentication state
- Role-aware navigation
- Route protection
- Cart state
- Stripe payment element rendering
- Product browsing
- Vendor dashboard management
- Order status presentation
- Review submission
- Administration interfaces

### 4.3 Backend

The backend is an Express application using Mongoose models and middleware.

Principal backend concerns:

- MongoDB connections
- HTTP authentication
- Role and shop authorization
- CSRF and origin protection
- Product and vendor CRUD operations
- Stripe checkout and onboarding
- Order state transitions
- Stripe webhooks
- Dispute resolution
- Escrow release
- Cloudinary uploads

### 4.4 Data Store

MongoDB is used as the primary persistent data store.

Core collections represented by Mongoose models:

- `users`
- `vendors`
- `vendor_memberships`
- `products`
- `orders`
- `reviews`

Local development uses the `mongo:7` Docker image. The Docker Compose configuration exposes MongoDB on port `27017` and stores data in the `mongo_data` volume.

### 4.5 External Services

#### Stripe

Stripe is used for:

- Checkout PaymentIntents
- Manual payment capture
- Seller account onboarding
- Seller payout readiness
- Payment refunds
- Vendor transfer payouts
- Signed webhook event verification

#### Cloudinary

Cloudinary is used for product image storage. Uploads arrive as in-memory Multer buffers and are streamed to Cloudinary.

#### Vercel

The frontend includes a Vercel configuration that:

- Proxies `/api/*` requests to the API deployment
- Falls back to `index.html` for React Router paths

---

## 5. Environment and Deployment Configuration

### 5.1 Frontend Environment Variables

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL, normally `/api` in Vercel deployments |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Browser-safe Stripe publishable key |

Example frontend configuration:

```text
VITE_API_URL=/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_or_live_value
```

### 5.2 Backend Environment Variables

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication cookies |
| `STRIPE_SECRET_KEY` | Stripe server secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CLIENT_URL` | Primary frontend origin |
| `FRONTEND_URL` | Additional frontend origin, if used |
| `NODE_ENV` | `development` or `production` |
| `PORT` | Local backend port |
| `CRON_SECRET` | Bearer secret for the protected escrow cron route |

Environment values must be supplied through deployment settings or local secret files. They must not be committed to source control or exposed in frontend code.

### 5.3 Stripe Setup for Local Testing

#### Select the correct Stripe account and mode

Use the marketplace's **platform** Stripe account for the application API keys. Do not use keys from an individual vendor's connected account; vendors connect to the platform through Stripe Connect onboarding.

For local development:

1. Sign in to the Stripe Dashboard and select the marketplace platform account and its **Test mode** or sandbox.
2. Open **Developers → API keys**.
3. Copy the platform's publishable test key (`pk_test_...`) and an active secret test key (`sk_test_...`) from that same account and mode.
4. Keep test keys for local testing. Use matching live keys only for a deliberate production deployment; live payments can move real money.

The `pk_...` and `sk_...` values must be from the same Stripe account and mode. Seeing a connected account in the Dashboard does not mean its account ID or credentials should be used as the platform API keys.

The publishable key can be copied from the Dashboard when needed. Stripe may show a secret key's full value only when it is created; if the full value is lost, create a new secret key for the same platform account and mode, update `STRIPE_SECRET_KEY`, verify the integration, and then deactivate the old key. If a key may have been exposed, revoke it immediately and rotate it rather than waiting.

#### Configure local environment files

Add or replace only the Stripe variables in the local environment files. Keep all other project variables already present:

`client/.env`:

```text
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_REPLACE_WITH_PLATFORM_PUBLISHABLE_KEY
```

`server/.env`:

```text
STRIPE_SECRET_KEY=sk_test_REPLACE_WITH_PLATFORM_SECRET_KEY
STRIPE_WEBHOOK_SECRET=whsec_REPLACE_WITH_LOCAL_WEBHOOK_SECRET
```

`VITE_` variables are included in browser code. Only a publishable (`pk_...`) key belongs in the client. Never put a secret (`sk_...`) or webhook signing (`whsec_...`) key in a client variable. Keep `.env` files out of version control. If a secret key is exposed in a `VITE_` variable, source control, a screenshot, or a chat, revoke/rotate it in Stripe and update the server environment.

Restart the client and server after changing environment variables. Return to the cart and start a fresh checkout so the PaymentIntent and its client secret are created using the current keys.

#### Configure local webhook forwarding

The backend accepts Stripe events at `/api/webhooks/stripe`. To forward test events to a local server listening on port 5000, use the Stripe CLI:

```powershell
stripe login
stripe listen --forward-to localhost:5000/api/webhooks/stripe
```

Copy the `whsec_...` value printed by the CLI into `STRIPE_WEBHOOK_SECRET` in `server/.env`, then restart the server. The CLI signing secret is for that local listener; a deployed webhook endpoint has a different signing secret.

#### Test a successful card payment

With test-mode API keys, use Stripe's test card `4242 4242 4242 4242`, any future expiry date, and any three-digit CVC. Do not use a real card for test-mode checkout. A successful authorization should mark the order paid in the marketplace.

#### Stripe troubleshooting

| Symptom | Likely cause and action |
|---|---|
| `The client_secret provided does not match any associated PaymentIntent on this account` | The client publishable key and server secret key are from different Stripe accounts or modes, or the checkout is using an old client secret. Use the same platform account/mode, restart both apps, and create a fresh checkout. |
| `You should not use your secret key with Stripe.js` | A secret `sk_...` key was placed in a `VITE_` variable. Replace it with the platform's `pk_...` key and rotate the exposed secret. |
| `elements should have a mounted Payment Element` | The Stripe Payment Element was not ready when submission was attempted. Wait for it to load; the Pay button should remain disabled until it is ready. |
| Payment form remains on `Loading payment form...` | Check the browser console for Stripe's load error, verify the key account and mode, and start a fresh checkout after correcting configuration. |
| Test card is declined | Use Stripe's documented successful test card above and confirm the account is in Test mode. |

### 5.4 Local MongoDB Configuration

When MongoDB is started with Docker and the backend runs directly on the host:

```text
mongodb://127.0.0.1:27017/marketplace
```

When both the backend and MongoDB run in the Docker Compose network:

```text
mongodb://mongo:27017/marketplace
```

The backend code caches MongoDB connections so that serverless invocations can reuse an existing connection where appropriate.

---

## 6. User Roles and Permission Model

### 6.1 Account Roles

The `User` model supports:

| Role | Main responsibilities |
|---|---|
| `buyer` | Shop, purchase, track orders, confirm delivery, dispute, and review |
| `vendor` | Create and manage a shop, products, and sales orders |
| `admin` | Approve/suspend shops and resolve disputes |

The backend registration logic only accepts `buyer` or `vendor` from the registration request. It prevents the caller from assigning themselves `admin`.

### 6.2 Vendor Membership Roles

Vendor membership is maintained separately from the primary account role:

| Membership role | Capabilities |
|---|---|
| `owner` | Complete Stripe onboarding, view profile, manage shop members, manage products, fulfill orders |
| `co-owner` | Manage products, fulfill orders, manage managers, limited member administration |
| `manager` | Manage products and fulfill orders; no ownership or sensitive Stripe profile access |

A shop owner can add co-owners and managers. A co-owner can add managers only. A manager cannot manage the shop owner or co-owner membership.

### 6.3 Buyer-and-Vendor Access

The current implementation allows vendor accounts and existing vendor profiles to use buyer-facing routes. Vendor users can:

- Browse all shops
- Open vendor storefronts
- Add products to a cart
- Checkout
- View buyer orders
- Confirm delivery
- Raise disputes
- Submit eligible reviews

The primary role remains singular in the current `User` model. Existing code partially represents dual capability through `hasVendorProfile` and `vendorRole`, but a complete additive buyer/seller account model should be implemented as a separate future enhancement.

---

## 7. Authentication and Session Management

### 7.1 Registration

Registration requires:

- Full name
- Email address
- Password of at least eight characters
- Account type: shopper or seller

The backend:

1. Normalizes the email.
2. Checks for an existing account.
3. Creates the user.
4. Hashes the password with bcrypt using cost 12.
5. Creates a seven-day JWT.
6. Stores the JWT in an HTTP-only cookie.
7. Returns basic serialized user data.

### 7.2 Login

Login requires an email and password. The backend returns an error for unknown users or incorrect passwords. Authentication does not return or expose the password hash.

The login cookie is HTTP-only, reducing access to the token by browser JavaScript.

### 7.3 Session Cookies

The token cookie has:

- HTTP-only storage
- Seven-day lifetime
- Secure behavior in production
- Cross-site `sameSite=none` behavior in production
- Strict `sameSite` behavior in development

The frontend calls `/api/auth/me` during startup to restore the current user.

### 7.4 Logout

Logout clears the authentication cookie and resets frontend context state.

### 7.5 Admin Access

No default administrator credentials are defined in source code. An administrator must be created or assigned using an authorized database process or future administrative provisioning workflow.

---

## 8. CSRF and Origin Protection

### 8.1 Origin Allowlist

The backend maintains an allowlist from:

- `CLIENT_URL`
- `FRONTEND_URL`
- Local ports `5173` and `5174` in non-production environments

Mutating API requests must come from an allowed origin.

### 8.2 CSRF Token

For state-changing requests, the frontend:

1. Requests a CSRF token from `/api/auth/csrf`.
2. Receives a tokfication.

---

## 9. Vendor Onboarding

### 9.1 Vendor Profile Creation

An account can create a shop by submitting:

- Store name
- Country

The system:

- Validates that the country is supported by the project's Stripe country list.
- Prevents duplicate ownership or membership.
- Creates a URL-friendly store slug.
- Prevents duplicate slugs by adding a numeric suffix.
- Creates a Stripe Connect account.
- Creates a `pending` vendor record.
- Stores the Stripe account ID.

### 9.2 Stripe Account Configuration

The vendor controller creates a Stripe account configured for recipient use and transfer capability. The account's return and refresh URLs lead to the frontend onboarding routes.

### 9.3 Onboarding Status

When an owner visits the onboarding completion page, the backend retrieves the Stripe account and updates:

- `payoutsEnabled`
- `bankDetailsVerified`

The frontend uses these fields to determine whether the shop can complete order fulfillment.

### 9.4 Administrative Approval

Vendor status is one of:

- `pending`
- `approved`
- `suspended`

Only approved vendors can create products. Suspended and pending shops cannot add products.

Admins can approve or suspend vendors through the admin interface.

### 9.5 Fulfillment Prerequisite

Before marking an order shipped, a vendor must:

- Own or belong to the order's shop
- Have Stripe payouts enabled
- Pass the order-state transition rules

---

## 10. Product and Storefront Management

### 10.1 Product Data

Each product contains:

- Vendor reference
- Title
- Description
- Price
- Stock quantity
- Images
- Category
- Status
- Creation and update timestamps

Prices and payouts are represented in integer cents. Display pages divide values by 100 before formatting for users.

### 10.2 Product Status

A product can be:

- `draft`
- `active`

Only active products are included in public product listings.

### 10.3 Product Creation

Vendor owners, co-owners, and managers can create products, subject to:

- Approved vendor status
- Valid vendor membership
- Successful Mongoose validation

### 10.4 Product Editing and Deletion

Owners, co-owners, and managers can edit or delete products only if the product belongs to their shop.

### 10.5 Categories

The frontend organizes products into category groups. Category data is free-form, rather than a separate database-controlled category collection.

### 10.6 Public Storefront

Public storefront URLs use:

```text
/store/:storeSlug
```

The public storefront endpoint exposes only approved vendors.

### 10.7 Public Product Data

Public product queries support:

- Category filtering
- Case-insensitive title search
- Vendor filtering

Public results include only active products.

### 10.8 Product Images

Product image upload rules:

- In-memory storage
- Image MIME type required
- Maximum file size of five megabytes
- Cloudinary folder: `marketplace-products`

The API returns the secure Cloudinary URL for storage in the product record.

---

## 11. Homepage and Marketplace Experience

The marketplace landing page:

- Greets the signed-in user
- Displays selected active products
- Groups featured products by shop
- Links to vendor storefronts
- Links to the product marketplace
- Links to buyer orders
- Displays a "Become a seller" call-to-action for eligible buyers
- Presents trust and shopping assurances

The shop directory lists approved vendors and shop ratings. A shopper can open a shop and browse that vendor's active products.

Vendor users can also see marketplace and shopping controls from the shared application header.

---

## 12. Cart Behavior

### 12.1 Storage

Cart items are stored in browser `sessionStorage` under `cart_items`. They persist across refreshes within the browser session but are not stored server-side.

### 12.2 Cart Item Data

Each cart item includes:

- Product ID
- Vendor ID
- Vendor name
- Title
- Price
- Quantity

### 12.3 Cart Operations

The cart supports:

- Adding a product
- Incrementing an existing product quantity
- Updating quantity
- Removing an item
- Clearing the entire cart
- Grouping items by vendor
- Vendor subtotal calculation
- Overall cart total calculation

### 12.4 Cart Limitations

The current cart:

- Does not reserve stock.
- Does not synchronize quantities with live database stock until checkout.
- Does not persist between browser sessions or devices.
- Does not perform server-side quantity validation until checkout.

---

## 13. Checkout Process

### 13.1 Checkout Request

Checkout accepts:

- Product IDs
- Quantities
- Shipping address

The shipping address includes:

- Address line
- City
- Postal code
- Country

### 13.2 Server Validation

Before creating payment records, the backend:

- Loads all submitted products.
- Confirms that each product exists.
- Confirms sufficient stock.
- Groups items by vendor.
- Generates a shared checkout group ID.

### 13.3 Multi-Vendor Sub-Orders

One checkout produces one sub-order per vendor.

For example, a cart containing products from three vendors creates:

- Three `Order` documents
- Three Stripe PaymentIntents
- One shared `checkoutGroupId`

This design allows separate vendor fulfillment and payout tracking.

### 13.4 Fee Calculation

The platform fee is currently 10 percent:

```text
platformFee = round(subtotal * 10%)
vendorPayout = subtotal - platformFee
```

Values are calculated in cents.

### 13.5 PaymentIntent Creation

Each sub-order creates a Stripe PaymentIntent with:

- Manual capture
- Subtotal amount
- USD currency
- Order ID metadata
- Checkout group metadata

Manual capture authorizes the buyer's card at checkout; it does not mean the authorization is held for the entire seven-day dispute window. When the vendor marks the order shipped, the backend captures the PaymentIntent. The captured funds remain with the marketplace platform until the order is eligible for the later vendor transfer.

### 13.6 Frontend Payment Elements

The checkout page renders a separate Stripe PaymentElement for each vendor sub-order.

The buyer must complete each sub-order payment. After every sub-order confirms authorization, the browser calls the backend confirmation endpoint and marks the sub-order paid.

The cart is cleared after all sub-orders are paid and the buyer chooses to view orders.

---

## 14. Payment Confirmation and Stripe Webhooks

### 14.1 Browser Confirmation

The frontend may call the backend confirmation endpoint after Stripe authorizes a PaymentIntent.

The backend:

- Confirms that the order belongs to the authenticated buyer.
- Retrieves the PaymentIntent from Stripe.
- Accepts `requires_capture` or `succeeded` status.
- Attempts an idempotent paid-state update.

### 14.2 Stripe Webhook

Stripe webhook events are processed at `/api/webhooks/stripe`.

The webhook:

- Reads the raw request body
- Retrieves the Stripe signature header
- Verifies the event using `STRIPE_WEBHOOK_SECRET`
- Processes relevant PaymentIntent events
- Calls the shared paid-order function

Relevant events include:

- `payment_intent.amount_capturable_updated`
- `payment_intent.succeeded`

### 14.3 Idempotent Paid State

The backend updates an order only when it is still `pending`. This prevents a webhook and browser confirmation from both decrementing stock.

When the order becomes paid:

- Stock is decremented for each item.
- Status history receives the `paid` status.
- Payment authorization is recorded.

---

## 15. Order Lifecycle

### 15.1 State Diagram

```text
pending
  |
  v
paid
  |
  v
processing
  |
  v
shipped
  |
  +--> delivered
  |
  +--> disputed

paid --> refunded
shipped/delivered --> disputed
disputed --> refunded or delivered
```

### 15.2 Status Definitions

| Status | Meaning |
|---|---|
| `pending` | Order created, payment not yet confirmed |
| `paid` | Payment authorized and stock updated |
| `processing` | Vendor is preparing the order |
| `shipped` | Vendor fulfilled the order and Stripe captured payment |
| `delivered` | Buyer confirmed receipt |
| `disputed` | Buyer requested review of the order |
| `refunded` | The payment was refunded |

### 15.3 Allowed Transitions

| Current status | Allowed next status |
|---|---|
| `pending` | `paid` |
| `paid` | `processing`, `refunded` |
| `processing` | `shipped` |
| `shipped` | `delivered`, `disputed` |
| `delivered` | `disputed` |
| `disputed` | `refunded`, `delivered` |

Invalid transitions are rejected by the order model and controller logic.

### 15.4 Status History

Every transition can append:

- Status name
- Timestamp
- Optional descriptive note

This provides a chronological record of payment, shipping, delivery, dispute, and refund events.

---

## 16. Fulfillment Workflow

### 16.1 Vendor Sales View

Vendor owners, co-owners, and managers can view orders assigned to their shop.

The vendor order view shows:

- Ordered products
- Quantities
- Order number
- Subtotal
- Current status
- Escrow release date, where applicable

### 16.2 Marking an Order Shipped

The vendor can mark a `paid` order shipped if:

- The order belongs to the shop.
- Stripe payouts are enabled.
- The status transition is valid.

The system:

1. Moves `paid` to `processing`.
2. Moves `processing` to `shipped`.
3. Sets the escrow release date to seven days after shipment.
4. Captures the Stripe PaymentIntent.
5. Records shipment status history.

### 16.3 Buyer Delivery Confirmation

The buyer can confirm delivery for the delivered order only after it reaches the shipped state.

The system:

- Verifies that the buyer owns the order.
- Moves the order to `delivered`.
- Records the confirmation.

### 16.4 Dispute Window

The escrow release date is set seven days after shipping. While the order is shipped or delivered, the buyer may dispute it subject to transition rules.

If the order becomes disputed, the payout remains held for administrative resolution.

---

## 17. Escrow and Vendor Payouts

### 17.1 Payout Status

Each order tracks payout status:

- `held`
- `released`
- `refunded`

The initial payout status is `held`.

### 17.2 Escrow Release Conditions

A release job evaluates orders that are:

- `delivered`
- Held
- Past their escrow release date

The vendor must also:

- Exist
- Have a Stripe account ID
- Have payouts enabled

### 17.3 Vendor Transfer

When eligible, the system creates a Stripe transfer for the stored `vendorPayout` amount.

The transfer uses:

- USD currency
- The vendor Stripe account as destination
- Checkout group ID as transfer group

If successful, the order payout status becomes `released`.

The buyer's PaymentIntent is created on the marketplace platform account, so funds first appear in the platform's Stripe balance. This is the intended escrow flow, not an immediate split to the vendor. After the order is delivered and its seven-day release date has passed, the escrow job transfers the vendor's share (currently 90% of the order subtotal) to the connected account; the platform retains its 10% fee. Stripe processing fees are separate and may also affect the platform balance. A transfer to a connected Stripe account is not the same as a payout from that account to the vendor's bank, which follows the connected account's Stripe payout schedule.

### 17.4 Release Scheduling

The application schedules a release job daily at midnight. A protected Vercel cron route also invokes the job daily according to `server/vercel.json`.

A protected manual endpoint is available for administrators.

### 17.5 Cron Security

The public cron endpoint requires an authorization header:

```text
Bearer <CRON_SECRET>
```

The manual escrow endpoint requires an authenticated administrator.

---

## 18. Dispute and Refund Handling

### 18.1 Buyer Dispute

A buyer who owns an eligible order can submit a problem reason.

The system:

- Changes the order to `disputed`
- Stores the reason in status history
- Keeps payout status at `held`

### 18.2 Administrator Resolution

Administrators can resolve an open dispute using either refund or release.

#### Refund

The system:

- Creates a Stripe refund against the PaymentIntent.
- Moves the order to `refunded`.
- Sets payout status to `refunded`.
- Records the resolution in status history.

#### Release

The system:

- Moves the order to `delivered`.
- Sets the escrow release date to the current date.
- Allows the normal payout job to release funds.
- Records the resolution in status history.

### 18.3 Dispute UI

The administrator disputes page:

- Displays only orders in the disputed state
- Shows the buyer's reason
- Offers refund or release actions
- Requires confirmation before resolution

---
en and stores it only in memory on the frontend.
3. Sends the token in the `X-CSRF-Token` header.
4. Sends the associated CSRF cookie.

The backend compares the cookie token and header token using a timing-safe comparison.

Stripe webhooks are explicitly excluded from frontend CSRF validation because they are server-to-server requests. Stripe webhook requests are instead authenticated through signature veri
## 19. Reviews and Vendor Ratings

### 19.1 Review Eligibility

A buyer can review a product only when:

- The buyer owns the order.
- The order is delivered.
- The product is in the order.
- A review for that order and product does not already exist.

### 19.2 Review Data

A review contains:

- Order reference
- Product reference
- Vendor reference
- Buyer reference
- Rating from one to five
- Optional comment up to 1,000 characters

### 19.3 Duplicate Prevention

A MongoDB compound unique index prevents duplicate reviews for the same order and product combination.

### 19.4 Vendor Rating

After a successful review, the system:

1. Loads all reviews for the vendor.
2. Calculates the average.
3. Rounds the average to one decimal place.
4. Updates the vendor rating.

Public storefront and product pages display positive vendor ratings.

---

## 20. API Surface

### 20.1 Authentication Routes

| Method | Route | Authentication | Purpose |
|---|---|---:|---|
| POST | `/api/auth/register` | No | Register a buyer or vendor |
| POST | `/api/auth/login` | No | Sign in |
| POST | `/api/auth/logout` | No | Clear authentication cookie |
| GET | `/api/auth/me` | Yes | Return current user |
| GET | `/api/auth/users` | Admin | List users |
| GET | `/api/auth/csrf` | No | Create CSRF token |

### 20.2 Product Routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/products` | Public | List active products |
| GET | `/api/products/:id` | Public | Get product detail |
| GET | `/api/products/vendor/mine` | Shop member | List own vendor products |
| POST | `/api/products` | Shop member | Create product |
| PATCH | `/api/products/:id` | Shop member/owner | Update product |
| DELETE | `/api/products/:id` | Shop member/owner | Delete product |
| POST | `/api/products/upload-image` | Shop member | Upload product image |

### 20.3 Vendor Routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/vendors` | Authenticated | Create vendor profile |
| GET | `/api/vendors/me` | Shop member | Get own vendor profile |
| GET | `/api/vendors/members` | Owner/co-owner | List shop members |
| POST | `/api/vendors/members` | Owner/co-owner | Add member |
| DELETE | `/api/vendors/members/:memberId` | Owner/co-owner | Remove member |
| GET | `/api/vendors/onboarding-link` | Owner | Create Stripe onboarding link |
| GET | `/api/vendors/onboarding-status` | Owner | Sync Stripe onboarding status |
| GET | `/api/vendors/stores` | Buyer/vendor | List public approved shops |
| GET | `/api/vendors/store/:slug` | Public | Get public storefront |
| GET | `/api/vendors/admin/store/:slug` | Admin | Get storefront with owner data |
| GET | `/api/vendors` | Admin | List all vendors |
| PATCH | `/api/vendors/:vendorId/status` | Admin | Approve or suspend vendor |

### 20.4 Order Routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/orders/checkout` | Buyer/vendor | Create sub-orders and PaymentIntents |
| POST | `/api/orders/:orderId/confirm-payment` | Buyer/vendor | Confirm browser payment |
| GET | `/api/orders/mine` | Buyer/vendor | List owned purchase orders |
| GET | `/api/orders/vendor/mine` | Shop member | List shop sales |
| GET | `/api/orders/:orderId` | Buyer/vendor/admin/shop | Get order detail |
| PATCH | `/api/orders/:orderId/ship` | Shop member | Mark paid order shipped |
| PATCH | `/api/orders/:orderId/confirm-delivery` | Buyer/vendor | Confirm delivery |
| PATCH | `/api/orders/:orderId/dispute` | Buyer/vendor | Raise dispute |
| PATCH | `/api/orders/:orderId/resolve-dispute` | Admin | Refund or release |
| GET | `/api/orders/admin/all` | Admin | List all orders |
| POST | `/api/orders/admin/run-escrow-release` | Admin | Run escrow release manually |

### 20.5 Review Routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/reviews` | Buyer/vendor | Submit review |
| GET | `/api/reviews/product/:productId` | Public | List product reviews |
| GET | `/api/reviews/order/:orderId/mine` | Buyer/vendor | List reviewed products |

### 20.6 Webhook and Cron Routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/webhooks/stripe` | Stripe signature | Process payment events |
| GET | `/api/cron/release-escrow` | Cron bearer secret | Run escrow release |

---

## 21. Frontend Routing

### Public and Authentication

| Route | Page |
|---|---|
| `/login` | Login |
| `/register` | Registration |
| `/unauthorized` | Unauthorized access |

### Shopper Routes

| Route | Page |
|---|---|
| `/` | Marketplace landing |
| `/products` | Shop directory |
| `/products/:id` | Product detail |
| `/store/:slug` | Vendor storefront |
| `/cart` | Cart |
| `/checkout` | Stripe checkout |
| `/orders` | Buyer order list |
| `/orders/:orderId` | Order detail and review |

### Vendor Routes

| Route | Page |
|---|---|
| `/vendor/dashboard` | Vendor dashboard |
| `/vendor/orders` | Sales orders |
| `/vendor/products/new` | Create product |
| `/vendor/products/:id/edit` | Edit product |
| `/vendor/onboarding` | Vendor profile setup |
| `/vendor/onboarding/complete` | Onboarding completion |
| `/vendor/onboarding/refresh` | Onboarding refresh |
| `/vendor/business-accounts` | Vendor members |

### Administrator Routes

| Route | Page |
|---|---|
| `/admin` | Admin dashboard |
| `/admin/vendors` | Vendor approval and suspension |
| `/admin/disputes` | Dispute resolution |

---

## 22. Data Model Reference

### 22.1 User

```text
name
email
password hash
role
shippingAddress
timestamps
```

Key rules:

- Email is unique and normalized.
- Password is required and at least eight characters.
- Password is hashed before save.
- Password is excluded from normal queries.
- Role is `buyer`, `vendor`, or `admin`.

### 22.2 Vendor

```text
owner user reference
storeName
storeSlug
country
stripeAccountId
payoutsEnabled
bankDetailsVerified
rating
status
timestamps
```

Key rules:

- One owner user has one vendor record.
- Store slug is unique.
- Status is pending, approved, or suspended.
- Country may not be changed after creation.

### 22.3 Vendor Membership

```text
vendor reference
user reference
role
addedBy
timestamps
```

Key rules:

- One user can belong to only one membership.
- Membership role is co-owner or manager.

### 22.4 Product

```text
vendor reference
title
description
price
stock
images
category
status
timestamps
```

Key rules:

- Price and stock cannot be negative.
- Status is active or draft.
- Product ownership is based on vendor reference.

### 22.5 Order

```text
checkoutGroupId
buyer reference
vendor reference
item snapshots
subtotal
platformFee
vendorPayout
status
statusHistory
paymentIntentId
payoutStatus
escrowReleaseDate
shippingAddress
timestamps
```

Key rules:

- One order belongs to one buyer and one vendor.
- Item product prices and titles are snapshotted.
- Platform fee is 10 percent.
- Payout status is held, released, or refunded.

### 22.6 Review

```text
order reference
product reference
vendor reference
buyer reference
rating
comment
timestamps
```

Key rules:

- Rating is one to five.
- The order/product combination is unique.
- The review is visible after a delivered purchase.

---

## 23. Security Considerations

### 23.1 Implemented Controls

- Password hashing
- HTTP-only authentication cookies
- JWT expiry
- Server-side role middleware
- Shop membership middleware
- Admin-only approval and dispute endpoints
- CSRF token validation
- Origin allowlisting
- Stripe webhook signature validation
- Password hash exclusion from normal queries
- Registration admin-role prevention
- Product and order ownership checks
- Vendor payout readiness checks
- Image MIME and size restrictions

### 23.2 Security Responsibilities for Deployment

The deployment owner must ensure:

- `.env` files and credentials are not committed.
- Production secrets are rotated periodically.
- MongoDB network access is restricted.
- Stripe live and test keys are not mixed.
- Stripe webhook endpoints use the production signing secret.
- TLS is enabled for frontend and backend domains.
- Cookies use HTTPS in production.
- Admin accounts are provisioned by authorized personnel.
- Cloudinary credentials and folders are restricted appropriately.
- Vercel and MongoDB access are assigned to authorized users only.

### 23.3 Security Gaps

Before a public production launch, consider adding:

- Account email verification
- Password reset with expiring links
- Login rate limiting
- API rate limiting
- Security logging
- Session revocation
- Two-factor authentication for administrators
- Enhanced input validation
- Stripe webhook event deduplication records
- Audit logs for vendor approvals and disputes
- Payout reconciliation records
- Dependency vulnerability scanning
- Automated security testing

---

## 24. Operational Workflows

### 24.1 Seller Onboarding Workflow

```text
Buyer or seller registers
  -> Creates store profile
  -> Country validated
  -> Stripe account created
  -> Stripe onboarding completed
  -> Admin approves vendor
  -> Vendor can create active/draft products
```

### 24.2 Buyer Purchase Workflow

```text
Buyer browses marketplace
  -> Opens shop or product
  -> Adds product to cart
  -> Checkout groups products by vendor
  -> PaymentIntent is created for each vendor
  -> Buyer authorizes payment
  -> Order becomes paid
  -> Stock decrements
  -> Vendor fulfills order
  -> Buyer confirms delivery
  -> Escrow release date is reached
  -> Vendor payout is released
```

### 24.3 Dispute Workflow

```text
Shipped or delivered order
  -> Buyer raises dispute
  -> Payout remains held
  -> Admin reviews order and reason
  -> Admin refunds buyer or releases payment
  -> Status history records the decision
```

### 24.4 Review Workflow

```text
Order is delivered
  -> Buyer opens order details
  -> Buyer chooses rating and comment
  -> Backend validates ownership and delivery
  -> Review is created
  -> Vendor average rating is recalculated
```

---

## 25. Deployment Guide

### 25.1 Local Prerequisites

Required software:

- Node.js
- npm
- Docker Desktop
- MongoDB container support
- Stripe account
- Cloudinary account

### 25.2 Start MongoDB

```powershell
docker compose up -d mongo
```

### 25.3 Start the Backend

```powershell
cd server
node server.js
```

Configure `server/.env` before starting.

### 25.4 Start the Frontend

```powershell
cd client
npm run dev
```

The frontend uses Vite and commonly runs on port `5173` or `5174`.

### 25.5 Build the Frontend

```powershell
cd client
npm run build
```

The build creates deployable frontend assets in the Vite output directory.

### 25.6 Frontend Deployment

The frontend should:

1. Be deployed from `client/`.
2. Receive the frontend environment variables.
3. Configure `/api` proxying to the backend deployment.
4. Use the SPA fallback for React routes.

### 25.7 Backend Deployment

The backend should:

1. Receive all required server environment variables.
2. Accept the frontend origin.
3. Use the production MongoDB URI.
4. Use live or test Stripe credentials consistently.
5. Register the Stripe webhook endpoint.
6. Schedule or configure escrow release.

### 25.8 Stripe Configuration

Production deployment should:

- Configure Stripe Connected Accounts.
- Set the frontend Stripe publishable key.
- Set the Stripe secret key on the backend.
- Configure a webhook endpoint for PaymentIntent events.
- Set `STRIPE_WEBHOOK_SECRET`.
- Configure a production return URL and refresh URL origin.
- Verify supported countries and payout requirements.

### 25.9 Vercel Cron

The server Vercel configuration includes a daily cron schedule for `/api/cron/release-escrow`.

The cron request must provide `CRON_SECRET`. The deployment environment must configure this value consistently in the backend.

---

## 26. Testing and Quality Status

### 26.1 Existing Validation

Based on the saved development sessions and repository inspection:

- Targeted frontend auth/API builds passed.
- Targeted frontend lint checks passed for modified files.
- The client production build passed during completed targeted sessions.
- Server route syntax and whitespace checks passed for the vendor-permission work.
- Docker, CORS, and CSRF issues were addressed through source changes.

### 26.2 Existing Test Coverage

The repository currently has:

- No detected frontend test files
- No detected backend test files
- A placeholder server test script
- No current test runner dependency

The backend package currently defines only a placeholder test command.

### 26.3 Recommended Test Suite

#### Unit Tests

- Password hashing and login
- Role checks
- Vendor membership checks
- Product validation
- Order transition rules
- Fee and payout calculations
- Review eligibility
- Vendor rating recalculation

#### Integration Tests

- Registration and login
- CSRF token flow
- Vendor onboarding
- Vendor approval
- Product creation and upload
- Cart checkout
- Stripe webhook paid state
- Stock decrement idempotency
- Shipping and capture
- Delivery confirmation
- Dispute resolution
- Refund handling
- Escrow release

#### End-to-End Tests

- Buyer registration and purchase
- Seller registration and onboarding
- Admin approval
- Product listing
- Multi-vendor checkout
- Shipping and delivery
- Review submission
- Dispute refund
- Dispute payout release
- Vendor suspension

#### Infrastructure Tests

- Docker MongoDB startup
- Vercel frontend route fallback
- Vercel API proxy
- Local HTTP and HTTPS cookie behavior
- Stripe webhook signature
- Cron authorization

---

## 27. Known Implementation Notes

### 27.1 Current Source Structure

The repository is separated by:

- `client/src/api` for API calls
- `client/src/components` for shared UI
- `client/src/context` for authentication and cart
- `client/src/pages` for route screens
- `server/controllers` for business logic
- `server/routes` for Express endpoints
- `server/models` for MongoDB schemas
- `server/middleware` for request authorization
- `server/jobs` for scheduled escrow processing

### 27.2 Naming and Compatibility

Deployment on Linux is case-sensitive. Imports must exactly match the filename:

- `User.js`
- `Vendor.js`
- `VendorMembership.js`
- `Product.js`
- `Order.js`
- `Review.js`

This must remain consistent across serverless and local deployment environments.

### 27.3 Tracked Client Environment

The repository contains `client/.env`. Real credentials must be removed or replaced before public distribution. `client/.env.example` provides variable names but not values.

### 27.4 Full-Project Lint

The full frontend lint suite may report existing issues outside targeted modified files. A release candidate should run and address the complete lint result, not just a targeted subset.

### 27.5 README Status

The root `README.MD` is currently empty and does not describe setup or operations. This document is intended to supplement or replace that file with client-ready information.

---

## 28. Risks and Outstanding Improvements

### 28.1 Inventory

Concurrent buyers can attempt to purchase the same stock before checkout is finalized. A production system should reserve stock or use transactional inventory updates.

### 28.2 Cart Persistence

The cart is browser-session-specific. It should be server-persistent for logged-in accounts if users are expected to retain carts across devices.

### 28.3 Dual Roles

The role model is singular but the experience increasingly supports combined seller/buyer capabilities. Implementing explicit roles or capabilities would reduce ambiguity.

### 28.4 Stripe Event Handling

Webhook handling should maintain event and transfer records to:

- Confirm exactly which events were processed
- Prevent duplicate side effects
- Reconcile missed or failed releases
- Provide operational reporting

### 28.5 Payout Reconciliation

Escrow release should track Stripe transfer IDs and protect against duplicate transfers if database updates fail after a successful Stripe operation.

### 28.6 Failure Handling

The current application logs many failures but has no centralized monitoring, notification, or recovery system.

### 28.7 Shipping Evidence

The order model does not currently include:

- Carrier name
- Tracking number
- Shipped timestamp separate from status history
- Proof of delivery

### 28.8 Tax and Currency

The platform currently calculates USD subtotal and payout values. It does not implement tax, shipping charges, currency conversion, or region-specific pricing.

### 28.9 Email and Notifications

The platform does not send email notifications for:

- Registration
- Vendor approval
- Stripe onboarding
- Payment authorization
- Shipment
- Delivery
- Dispute
- Refund
- Payout

### 28.10 Password Recovery

No forgot-password or reset-password workflow is included.

### 28.11 Admin Capabilities

Admin vendor status currently changes without a separate suspension reason or audit history. Dispute records rely on status history and do not include a formal case-management record.

---

## 29. Recommended Production Roadmap

### Phase 1: Production Readiness

1. Add automated backend and frontend tests.
2. Add environment validation at startup.
3. Remove committed `.env` credentials.
4. Implement password reset.
5. Add login/API rate limiting.
6. Add centralized logging and monitoring.
7. Add Stripe event and transfer audit records.
8. Add database backup and recovery procedures.
9. Complete full lint and build validation.

### Phase 2: Account and Commerce Maturity

1. Implement explicit multi-role buyer/seller accounts.
2. Add server-side cart persistence.
3. Add stock reservation.
4. Add tax and shipping calculations.
5. Add tracking numbers and carrier names.
6. Add return workflows.
7. Add seller and buyer notifications.
8. Add advanced search and filtering.
9. Add promotion and discount support.

### Phase 3: Operations and Scale

1. Add admin audit logs.
2. Add dispute case attachments and notes.
3. Add payout reconciliation reports.
4. Add fraud monitoring.
5. Add analytics dashboards.
6. Add two-factor authentication.
7. Add regionalized currency and language support.
8. Add vendor subscriptions or commissions if required.

---

## 30. Acceptance Criteria

The platform should be considered accepted for core operations when the following are demonstrable:

### Accounts

- A buyer can register, log in, and remain authenticated.
- A seller can register or become a seller.
- A user cannot assign themselves administrator privileges.
- Logout removes the active session.

### Vendor Onboarding

- A supported country can be selected.
- A Stripe account is created.
- Onboarding returns successfully.
- Payout readiness is reflected in the vendor profile.
- Admin approval allows product creation.

### Products

- Approved vendors can create, edit, and delete products.
- Images upload successfully to Cloudinary.
- Active products appear publicly.
- Draft products remain private.
- Out-of-stock items cannot be purchased.

### Checkout

- A multi-vendor cart creates separate sub-orders.
- A platform fee of ten percent is recorded.
- The vendor payout equals the subtotal minus the platform fee.
- Stripe PaymentElements authorize each sub-order.
- Stock decrements once per successful paid order.

### Fulfillment

- A vendor cannot ship until Stripe payouts are enabled.
- Shipping captures Stripe payment.
- Escrow is set to seven days after shipping.
- The buyer can confirm delivery.
- Status history is visible and accurate.

### Payout

- Eligible delivered orders are selected by the escrow job.
- Stripe transfers use the vendor payout amount.
- Payout status changes to released once.
- Failed releases remain visible for operational review.

### Disputes

- A buyer can raise an eligible dispute.
- An administrator can refund or release.
- Refunds update Stripe and order status.
- Release decisions allow normal payout processing.

### Reviews

- Only delivered order products can be reviewed.
- One review per order/product is enforced.
- Vendor ratings are recalculated correctly.

### Deployment

- Local MongoDB starts successfully.
- Frontend and backend origins are consistent.
- CSRF and authentication work in production.
- Stripe webhooks pass signature verification.
- Vercel frontend routes fall back correctly.
- Secrets are stored outside source control.

---

## 31. Documentation and Source References

Relevant project areas:

- Frontend entry: `client/src/App.jsx`
- Authentication context: `client/src/context/AuthContext.jsx`
- Cart context and hook: `client/src/context/CartContext.jsx`, `client/src/hooks/useCart.js`
- Shared marketplace header: `client/src/components/MarketplaceHeader.jsx`
- Protected routes: `client/src/components/ProtectedRoute.jsx`
- Backend entry: `server/server.js`
- Authentication controller: `server/controllers/auth.controller.js`
- Vendor controller: `server/controllers/vendor.controller.js`
- Product controller: `server/controllers/product.controller.js`
- Order controller: `server/controllers/order.controller.js`
- Review controller: `server/controllers/review.controller.js`
- Escrow job: `server/jobs/releaseEscrow.js`
- Stripe webhook route: `server/routes/webhook.routes.js`
- Mongoose models: `server/models/`
- Docker configuration: `docker-compose.yml`
- Frontend Vercel configuration: `client/vercel.json`
- Backend Vercel configuration: `server/vercel.json`
- Session and feature history: `PROJECT_HISTORY_AND_FEATURES.md`

---

## 32. Final Summary

The Marketplace project is a functioning multi-user commerce platform with the principal components required for buyer, vendor, and administrator operations.

Its strongest current capabilities are:

- Multi-role account access
- Vendor onboarding and approval
- Stripe Connect preparation
- Public storefronts
- Product catalog management
- Multi-vendor checkout
- Manual capture payments
- Order tracking
- Seven-day escrow
- Dispute refund/release decisions
- Reviews and vendor ratings
- Vercel deployment configuration

Before public launch, the client should prioritize:

- A complete dual buyer/seller role model
- Automated tests
- Secret cleanup
- Password recovery
- Inventory reservations
- Stripe event and transfer reconciliation
- Operational monitoring
- Email notifications
- Tracking numbers and shipping integration
- Administrative audit records

This document reflects the current repository and saved development history as of 15 December 2026. It should be reviewed before each release and updated as features, integrations, or operational procedures change.
