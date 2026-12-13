# EKEN V3 — Project Overview & Architectural Introduction

**Audience:** Second-Year Computer Science & Engineering (CSE) Students  
**Repository:** `d:\eken-v3` (`eken-v3`, Vite + React Single-Page Application)

---

## 1. What Is This Project?

### What Does the Application Do?
**EKEN V3** is an artisanal Indian furniture marketplace web application built as a rich frontend storefront showcase. It presents **40 handcrafted furniture pieces** (`prod-01` to `prod-40`) created by **5 master woodworking ateliers** (`atelier-taru`, `veedhi-woodcraft`, `shilp-bengal`, `deccan-joinery`, and `sahyadri-design`) across **5 room categories** (`Living Room`, `Dining & Kitchen`, `Bedroom Sanctuary`, `Home Study & Office`, and `Decor & Lighting`).

A visitor can:
- Browse featured curations on the home page or explore all 40 pieces in the catalog.
- Search by keyword, filter by room space, woodworking studio, material/style tags, or stock status, and sort by featured rank, popularity, price, or title.
- Inspect high-resolution `4:5` furniture galleries, dimensions, lead times, and atelier stories.
- Contact any atelier directly via email (`mailto:`) or phone (`tel:`).
- Register or sign in to an account to maintain their own private **Shopping Cart** and **Wishlist**, guarded by category-based order quantity rules (maximum `5`, `10`, or `15` units per piece).

### What Problem Does It Solve?
Industrial e-commerce furniture platforms obscure where timber comes from, hide maker details, and treat handcrafted heirlooms like mass-produced flatpacks. EKEN V3 demonstrates a curator-first marketplace design that:
1. Gives direct visibility and contact paths (`mailto:` and `tel:`) to independent woodworking studios.
2. Uses exact integer currency units (**paise**, where `₹62,000` is stored as `6200000`) to eliminate floating-point rounding bugs.
3. Enforces realistic batch production caps (`5` for large sofas/beds/tables, `10` for accent/lounge chairs, `15` for dining chairs/stools).
4. Demonstrates complete user-scoped persistence in the browser so multiple patron accounts (`aditya@example.com`, `patron@example.com`, or newly registered accounts) stay strictly isolated on the same machine.

### Who Are Its Intended Users?
- **Interior Patrons & Homeowners:** Discovering custom-built solid wood furniture and inquiring directly with ateliers.
- **Designers & Architects:** Filtering furniture by wood type (`Sheesham Wood`, `Teak Wood`, `Mango Wood`, `Rattan Cane`) or room suitability for client spaces.
- **Engineering Learners (You):** Inspecting a clean React 18 SPA showcasing real-world state management, routing, storage isolation, form validation, accessibility, and defensive programming.

### Core Design Constraint (No Checkout / Frontend-Only Version)
Unlike a live production store connected to Razorpay or Stripe, EKEN V3 intentionally implements a **non-transactional showcase** (often noted in comments as `D-02` and `D-03`):
- There is **no backend server** and **no database server** (`Express`, `MongoDB`, `PostgreSQL` are **not** used).
- Shipping (`SHIPPING_MINOR_UNITS = 0`) and tax (`TAX_RATE = 0`) are fixed at zero with an explicit notice: *"Shipping and tax are not included in this version."*
- No payment checkout page exists; patrons contact ateliers directly or manage selections in their bag/wishlist.

---

## 2. How Does the Application Work? (Complete User Journey)

Trace a typical user session from opening the browser to signing back in later:

```
User opens http://localhost:5173 (HomePage)
   │
   ├─► Clicks "Explore All Pieces" ──► ProductsPage (/products)
   │      ├─ Applies category ("dining"), tag ("Teak Wood"), and sort ("price-asc")
   │      ├─ URL updates automatically: /products?category=dining&tag=Teak%20Wood&sort=price-asc
   │      └─ Opens "Eken Narmada Sideboard" (/product/prod-01)
   │            └─ Presses Browser Back ──► Sort & filters remain intact from the URL!
   │
   ├─► Clicks "Add to Cart" or Wishlist while signed out
   │      ├─ AuthContext.requireAuth() intercepts the click
   │      └─ AuthPromptModal opens: "Sign in to continue shopping."
   │            └─ Opens AccountModal ──► Signs In or Registers a new account
   │
   ├─► Authenticated as a specific user (e.g., user.id = "user-aditya-sharma")
   │      ├─ Adds piece to Cart (capped dynamically by quantityLimits.js: max 5 / 10 / 15)
   │      ├─ Saves piece to Wishlist (stored under user-specific localStorage key)
   │      ├─ Views CartPage (/cart) ──► Sees studio attribution & atelier mailto/tel links
   │      └─ Clicks "SIGN OUT"
   │            ├─ React state clears active cart/wishlist items immediately
   │            ├─ Password field clears from AccountModal
   │            └─ Saved items remain safely isolated in browser localStorage under user.id
   │
   └─► Signs back in later (same user OR different user)
          ├─ CartProvider & WishlistProvider read `eken_kv_v1::<host>::<user.id>::cart|wishlist`
          ├─ Validates every item ID against the 40-piece master catalog (purging tampered data)
          └─ Restores exact quantities & prices for that user alone
```

---

## 3. Project Architecture at a Glance

EKEN V3 is a **Browser-Resident Single-Page Application (SPA)** bundled by Vite and rendered entirely inside Chrome/Edge/Firefox on the user's device.

```
+-------------------------------------------------------------------------+
|                           WEB BROWSER (Client)                          |
|                                                                         |
|  index.html ──► src/main.jsx ──► src/App.jsx (Context Providers + UI)   |
|                                                                         |
|  +-------------------------------------------------------------------+  |
|  | Global State Layers (React Context API)                           |  |
|  |  1. NotificationProvider  (toast alerts & auto-dismiss timers)    |  |
|  |  2. AuthProvider          (session, SHA-256 auth, modals, orders) |  |
|  |  3. CartProvider          (user-isolated cart, qty rules, totals) |  |
|  |  4. WishlistProvider      (user-isolated saved pieces)            |  |
|  +-------------------------------------------------------------------+  |
|           │                                          │                  |
|           ▼                                          ▼                  |
|  +-------------------------+              +--------------------------+  |
|  | Layout + Pages + UI     |              | Domain Data & Utilities  |  |
|  | - Navbar & Footer       |              | - src/data/*.js (Static) |  |
|  | - Home / Products / PDP |              | - userStorage.js         |  |
|  | - Cart / Wishlist       |              | - quantityLimits.js      |  |
|  | - Sellers & Reviews     |              | - authCrypto.js          |  |
|  +-------------------------+              | - formatPrice.js         |  |
|                                           | - sortProducts.js        |  |
|                                           +--------------------------+  |
|                                                      │                  |
|                                                      ▼                  |
|                                           +--------------------------+  |
|                                           | Browser Web Storage      |  |
|                                           | - localStorage           |  |
|                                           | - sessionStorage         |  |
|                                           +--------------------------+  |
+-------------------------------------------------------------------------+
```

### How Information Flows Between Layers
1. **Static Catalog Layer (`src/data/`):** Plain JavaScript arrays (`products`, `sellers`, `categories`, `customerReviews`, `initialOrders`) act as read-only "in-memory tables" bundled directly with the application.
2. **Utility & Validation Layer (`src/utils/`):** Pure helper functions format currency (`formatPrice.js`), sort arrays (`sortProducts.js`), compute SHA-256 password digests (`authCrypto.js`), enforce category limits (`quantityLimits.js`), and build user-scoped storage keys (`userStorage.js`).
3. **Context State Layer (`src/context/`):** React contexts hold live reactive state in memory, respond to UI actions, validate payloads, and read/write browser storage whenever the active user or items change.
4. **Presentation Layer (`src/pages/` & `src/components/`):** Page components read route parameters (`useParams`, `useSearchParams`), subscribe to contexts via custom hooks (`useAuth`, `useCart`, `useWishlist`, `useNotification`), and render interactive Tailwind-styled UI.

---

## 4. What Is Actually Verified vs. Client-Simulated?

As an engineer reading this codebase, it is important to separate **genuine implemented frontend features** from **backend features that are intentionally simulated**:

| Capability | Reality in Codebase | Location |
|---|---|---|
| Product Filtering, URL Sorting & Search | Fully implemented in-browser | [ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx), [CategoryPage.jsx](file:///d:/eken-v3/src/pages/CategoryPage.jsx), [Navbar.jsx](file:///d:/eken-v3/src/components/layout/Navbar.jsx) |
| User Registration, Sign-In, Logout, Delete | Fully implemented client-side using Web Crypto SHA-256 + `localStorage` | [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx), [authCrypto.js](file:///d:/eken-v3/src/utils/authCrypto.js) |
| Password Recovery (`Forgot Password`) | Client-side **Reset Link Simulator** generating an in-memory UUID token (no email server sends real emails) | [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx), [AccountModal.jsx](file:///d:/eken-v3/src/components/auth/AccountModal.jsx) |
| Per-User Cart & Wishlist Isolation | Fully implemented client-side (`eken_kv_v1::<host>::<user.id>::cart\|wishlist`) with catalog validation | [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js), [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx), [WishlistContext.jsx](file:///d:/eken-v3/src/context/WishlistContext.jsx) |
| Studio Emails (`mailto:`) & Calls (`tel:`) | Valid HTML anchor links populated with atelier addresses; OS mail/phone app handles external launch | [ProductDetailPage.jsx](file:///d:/eken-v3/src/pages/ProductDetailPage.jsx), [CartPage.jsx](file:///d:/eken-v3/src/pages/CartPage.jsx), [SellerDetailPage.jsx](file:///d:/eken-v3/src/pages/SellerDetailPage.jsx) |
| Order History | Seeded mock orders (`orders.js`) filtered by authenticated user email; no live checkout exists | [orders.js](file:///d:/eken-v3/src/data/orders.js), [AccountModal.jsx](file:///d:/eken-v3/src/components/auth/AccountModal.jsx) |
