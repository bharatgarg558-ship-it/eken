# EKEN V3 — Data Flow, Storage Architecture & Technical Decisions Guide

How structured domain records are modeled, joined in JavaScript, isolated per user inside browser storage, and why key architectural choices (and trade-offs) were made.

---

## 1. Storage Architecture Overview ("No-Backend" SPA Reality)

EKEN V3 has **no remote database server** (no MySQL, PostgreSQL, or MongoDB) and **no HTTP REST API**. Instead, persistence splits cleanly across **four distinct browser layers**:

| Layer | Lifetime | Who Can See It? | Exact Data Held in EKEN V3 |
|---|---|---|---|
| **1. Static Bundled JS Modules (`src/data/*.js`)** | Permanent (baked into bundle) | Everyone | `products` (40), `sellers` (5), `categories` (5), `customerReviews` (9), `initialOrders` (3). |
| **2. React Memory State (`useState`, `useMemo`)** | Cleared on page refresh / close | Active tab in memory | Active `user`, derived `items` in Cart & Wishlist, live `notifications`, `pendingResetTokens`, modal visibility flags. |
| **3. URL Query Params (`useSearchParams`)** | Persists in Browser History / links | Anyone with the URL | `search`, `category`, `seller`, `tag`, `inStock`, `sort`. |
| **4. Web Storage (`localStorage` & `sessionStorage`)** | `localStorage`: survives browser restart. `sessionStorage`: cleared when tab closes | Same origin (`protocol + host + port`), browser profile only | `eken_accounts_registry`, `eken_auth_session`, `eken_customer_orders`, `eken_kv_v1::<host>::<user.id>::cart`, `eken_kv_v1::<host>::<user.id>::wishlist`. |

---

## 2. Complete Logical Schema & Entity Relationships

Even without SQL tables, EKEN models normalized entities linked by Primary Keys (`id`) and Foreign Keys (`sellerId`, `categoryId`, `userId`, `productId`, `customerEmail`).

### Entity-Relationship Diagram (ASCII)

```
+----------------+         1     owns     N         +------------------+
|    CATEGORIES  |--------------------------------->|     PRODUCTS     |
|  id (PK)       |                                  |  id (PK)         |
|  slug (Unique) |                                  |  categoryId (FK) |
+----------------+                                  |  sellerId (FK)   |
                                                    |  price (minor)   |
+----------------+         1   crafts     N         |  furnitureType   |
|    SELLERS     |--------------------------------->|  tags[]          |
|  id (PK)       |                                  +------------------+
|  featuredPiece |                                      ^          ^
+----------------+                                      |          |
                                           verifiedProd |          | savedProd
+----------------+         1   reviewed   N             |          |
|    REVIEWS     |--------------------------------------+          |
|  id (PK)       |                                                 |
|  productId(FK) |                                                 |
+----------------+                                                 |
                                                                   |
+------------------+       1   owns (via host+user.id)    N        |
|      USERS       |-----------------------------------------------+
|  id (PK)         |──────────────────────────────┐
|  email (Unique)  |                              │ 1 : N (cart & wishlist keys)
|  passwordHash    |                              ▼
+------------------+        +------------------------------------------+
         │                  | USER-SCOPED STORAGE (eken_kv_v1::...)    |
         │ 1 : N (email)    |  ::userId::cart     -> [{ product, qty }]|
         ▼                  |  ::userId::wishlist -> [{ product, at }] |
+------------------+        +------------------------------------------+
|     ORDERS       |
|  id (PK)         |
|  customerEmail   |
+------------------+
```

### Detailed Collection Definitions

#### A. `products` (`src/data/products.js` — 40 records)
- **Primary Key:** `id` (`'prod-01'` .. `'prod-40'`)
- **Foreign Keys:** `categoryId` (`'living-room'`, `'dining'`, `'bedroom'`, `'workspace'`, `'decor'`), `sellerId` (`'atelier-taru'`, `'veedhi-woodcraft'`, `'shilp-bengal'`, `'deccan-joinery'`, `'sahyadri-design'`)
- **Fields:** `title`, `slug`, `furnitureType`, `description`, `price` (integer minor units, paise), `originalPrice`, `currency` (`'INR'`), `images[]`, `dimensions { width, height, depth, unit }`, `materials[]`, `tags[]`, `leadTime`, `inStock` (boolean), `featured` (boolean), `popularity` (`0–100`), `roomType`.
- **Sample Record (`prod-01`):**
  ```js
  {
    id: 'prod-01',
    title: 'Eken Narmada Sideboard',
    furnitureType: 'Sideboard',
    price: 6200000, // Stored in paise -> displays as ₹62,000
    categoryId: 'living-room',
    sellerId: 'atelier-taru',
    tags: ['Sideboard', 'Sheesham Wood', 'Amber Walnut', 'Fluted Joinery', 'Brass Inlay', 'Living Room', 'Storage'],
  }
  ```

#### B. `sellers` (`src/data/sellers.js` — 5 records)
- **Primary Key:** `id` (e.g., `'atelier-taru'`)
- **Fields:** `name`, `location`, `state`, `establishedYear`, `specialty`, `bio`, `rating`, `reviewCount`, `coverImage`, `phone`, `email`, `featuredPiece` (matches a `products` `title` where `p.sellerId === seller.id`).

#### C. `categories` (`src/data/categories.js` — 5 records)
- **Primary Key:** `id` (`'living-room'`, etc.), URL Key: `slug`.

#### D. `reviews` (`src/data/reviews.js` — 9 records)
- **Primary Key:** `id` (`'rev-01'` .. `'rev-09'`), Foreign Key: `productId`.

#### E. `orders` (`src/data/orders.js` + `localStorage['eken_customer_orders']`)
- **Primary Key:** `id` (unique strings `'EKEN-8924'`, `'EKEN-8910'`, `'EKEN-8931'`)
- **Association Field:** `customerEmail` (matched case-insensitively by `getOrdersByCustomerEmail(ordersList, email)`).

#### F. Registered Users Registry (`localStorage['eken_accounts_registry']`)
- **Primary Key:** `id` (e.g. `'user-aditya-sharma'` or `'user-17...-...8'`)
- **Unique Key:** `email` (normalized lowercase)
- **Security Note:** Stores `passwordHash` (hex SHA-256 string), never plaintext passwords.

#### G. User-Scoped Cart & Wishlist Records (`src/utils/userStorage.js`)
- **Deterministic Key Format:**
  `eken_kv_v1::<host>::<user.id>::<key>` (e.g., `eken_kv_v1::localhost:5173::user-aditya-sharma::cart`)
- **Example Cart JSON Payload:**
  ```json
  [
    {
      "product": { "id": "prod-01", "title": "Eken Narmada Sideboard", "price": 6200000, "..." : "..." },
      "quantity": 2
    }
  ]
  ```
- **Example Wishlist JSON Payload:**
  ```json
  [
    {
      "product": { "id": "prod-05", "..." : "..." },
      "addedAt": "2026-12-11T07:15:00.000Z"
    }
  ]
  ```

---

## 3. Sample In-Browser "Queries" & Operations

| Relational Task | Actual Implementation in EKEN V3 | File |
|---|---|---|
| Join product with studio & category | `products.find((p) => p.id === id)` -> `sellers.find((s) => s.id === product.sellerId)` | [ProductDetailPage.jsx](file:///d:/eken-v3/src/pages/ProductDetailPage.jsx) |
| Filter orders belonging strictly to active customer | `ordersList.filter((o) => o.customerEmail.toLowerCase() === customerEmail.toLowerCase())` | [orders.js](file:///d:/eken-v3/src/data/orders.js) |
| Save item under isolated user key | `setValue(activeUserId, 'cart', nextItems)` -> `localStorage.setItem(buildUserKey(...))` | [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js) |
| Sanitize corrupted/tampered storage | `products.find((p) => p.id === entry.product.id)` (rejects missing IDs, restores authoritative `price`) | [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx) |

---

## 4. Exact Storage Lifecycle Step-by-Step

1. **User Registers (`signUp`):**
   - `AuthContext` hashes password -> appends record `{ id: 'user-...', fullName, email, passwordHash }` to `localStorage['eken_accounts_registry']` -> sets active React `user` -> writes `{ userId, email, signedInAt }` into `localStorage['eken_auth_session']`.
2. **User Logs In (`signIn`):**
   - Computes SHA-256 of entered password -> matches email + hash in `eken_accounts_registry` -> writes `eken_auth_session` to `localStorage` (if "Remember me") or `sessionStorage` -> `CartProvider` & `WishlistProvider` `useEffect([activeUserId])` load `eken_kv_v1::<host>::<user.id>::cart|wishlist`.
3. **User Adds a Product (`addItem`):**
   - `requireAuth` passes -> `validateCartQuantityAddition` verifies category limit (`5`/`10`/`15`) -> updates React `cartState` (`userId` tagged) and calls `setValue(activeUserId, 'cart', nextItems)`.
4. **Tampered Storage Defense (On Reload / Hydration):**
   - Suppose someone opens DevTools and sets `"price": 100` on `prod-01` or adds `"id": "prod-999-fake"`.
   - Next mount runs `sanitizeStoredCart(stored)`: `"prod-999-fake"` fails `products.find(...)` and is dropped; `prod-01` is replaced by authoritative `catalogProduct` (`price: 6200000`), and `setValue` writes the repaired array back cleanly.
5. **User Removes a Product (`removeItem`):**
   - `ConfirmationModal` confirms -> filters out `item.product.id !== productId` -> persists smaller array to user's `cart` key.
6. **User Logs Out (`signOut`):**
   - `AuthContext.signOut()` removes `eken_auth_session` and sets `user = null`.
   - `CartContext` & `WishlistContext` see `activeUserId === null`, clear visible React arrays to `[]`, and **do not delete** `eken_kv_v1::<host>::<user.id>::cart|wishlist` from `localStorage`.
   - When a *different* user logs in, they read only their own `user.id` namespace.
7. **Original User Logs In Again:**
   - `activeUserId` switches back to their `user.id` -> `getValue` hydrates their saved products and quantities seamlessly.

---

## 5. Major Architectural Decisions & Honest Trade-Offs (Phase 10)

| Decision | Why Used | Alternative | What If Not Used | Honest Trade-Offs |
|---|---|---|---|---|
| **Client-Only Data + Web Storage (No Backend)** | Zero server hosting cost, instant demo startup (`npm run dev`), offline-friendly static bundle (`dist/`). | Node/Express + PostgreSQL + HTTP-only cookies | Users would lose carts/accounts on every refresh unless backed by a DB. | **Pros:** Fast setup, zero infra cost. **Cons:** Data doesn't sync across devices; DevTools can inspect Web Storage; unsalted SHA-256 is weaker than server Argon2/bcrypt. |
| **React Context API over Redux/Zustand** | Built into React 18; only 4 focused domains (`Notification`, `Auth`, `Cart`, `Wishlist`). | Redux Toolkit or Zustand | Deep prop drilling through `App` -> `Layout` -> `ProductCard`. | **Pros:** Zero external state npm packages. **Cons:** Any provider value update re-renders all consumers of that context unless split cleanly. |
| **URL Query Params (`useSearchParams`) for Filters & Sort** | Preserves sort & filters across product detail navigation and Browser Back; makes links shareable. | Component `useState` inside `ProductsPage` | Navigating to `/product/prod-01` and hitting Back wiped selected sorting. | **Pros:** Native browser Back/Forward compatibility. **Cons:** Query strings grow long when stacking many parameters. |
| **Keying User Storage by `host` + immutable `user.id`** | Isolates accounts on shared machines even if two browsers reuse usernames, emails, or ports. | Single `eken_v3_cart` key or keying by username/password | Previous user's items bled into next account; storing by password leaks secrets. | **Pros:** Strong privacy isolation & safe relogin persistence. **Cons:** Clearing browser site data wipes user storage (unlike server DBs). |
| **Integer Minor Units (`paise`) for Currency (`formatPrice.js`)** | Exact integer math (`6200000 * qty`) prevents IEEE-754 floating-point drift (`0.1 + 0.2 !== 0.3`). | Floating-point rupees (`62000.50`) or third-party `dinero.js` | Subtle decimal rounding bugs on cart subtotals. | **Pros:** Zero rounding errors & zero extra deps. **Cons:** Developers must remember to multiply UI currency amounts by `100` in data files. |
| **Tailwind CSS Utility Styling + CSS Tokens** | Matches editorial luxury palette consistently with tiny compiled CSS (`7.64 kB` gzip). | Styled Components or Material UI | Hundreds of custom `.css` classes to maintain across 9 pages. | **Pros:** High styling speed & design token consistency. **Cons:** Dense `className` attribute strings inside JSX templates. |
| **Intentional Checkout Exclusion (`D-02`, `D-03`)** | Storefront is a direct-atelier showcase (`mailto:` / `tel:`) rather than a payment processor. | Stripe / Razorpay Checkout flow | Unconfigured payment buttons would throw errors or deceive users. | **Pros:** Honest scope & clean UX (`Continue Shopping`). **Cons:** Cannot place live automated e-commerce orders yet. |
