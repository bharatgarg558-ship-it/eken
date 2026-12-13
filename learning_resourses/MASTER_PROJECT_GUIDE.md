# EKEN V3 — Master Project Learning, Architecture & Implementation Guide

**Welcome!** This is your primary study roadmap for understanding **EKEN V3** (`d:\eken-v3`) from first principles as a second-year Computer Science Engineering student. Work through **"Understanding the Project From Zero"** below first, then dive into the linked deep-dive guides for code walkthroughs, architecture diagrams, database schemas, and viva preparation.

---

## 1. Library of Companion Guides (In Recommended Study Order)

1. **[PROJECT_OVERVIEW.md](file:///d:/eken-v3/PROJECT_OVERVIEW.md)** — What EKEN V3 is, why it exists, user journeys, high-level layer diagram, and honest frontend-only scope.
2. **[TECHNOLOGY_STACK_EXPLAINED.md](file:///d:/eken-v3/TECHNOLOGY_STACK_EXPLAINED.md)** — HTML5, CSS3, Tailwind CSS, JS ES6+, React 18, Vite 5, React Router v6, Context API, Lucide Icons, Web Storage, Web Crypto, ESLint + "Commonly Confused Terms".
3. **[COMPONENT_ARCHITECTURE_GUIDE.md](file:///d:/eken-v3/COMPONENT_ARCHITECTURE_GUIDE.md)** — Complete folder map, boot sequence from `index.html` to `App.jsx`, every component explained inside-out, and component communication diagrams.
4. **[FEATURE_IMPLEMENTATION_GUIDE.md](file:///d:/eken-v3/FEATURE_IMPLEMENTATION_GUIDE.md)** — Step-by-step trace of Authentication, Registration, Password Reset Simulator, Filtering, Persistent Sorting, Cart, Quantity Caps, Wishlist, Studio Emails, and Review Controls.
5. **[DATA_FLOW_AND_DATABASE_GUIDE.md](file:///d:/eken-v3/DATA_FLOW_AND_DATABASE_GUIDE.md)** — Logical database schema, ER diagram, Primary/Foreign keys, `localStorage`/`sessionStorage` key structure, tampering sanitization, and architectural trade-offs.
6. **[PROGRAMMING_CONCEPTS_GUIDE.md](file:///d:/eken-v3/PROGRAMMING_CONCEPTS_GUIDE.md)** — Arrow functions, destructuring, spread, `Map`/`Set`, `async`/`await`, hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`, `useContext`, custom hooks), Portals, and immutable updates in real project code.
7. **[VIVA_AND_INTERVIEW_QUESTIONS.md](file:///d:/eken-v3/VIVA_AND_INTERVIEW_QUESTIONS.md)** — **54 project-specific Q&As** across Basic, Intermediate, and Advanced difficulty levels.

---

## 2. UNDERSTANDING THE PROJECT FROM ZERO

*Assume you know loops, `if/else`, and functions in C++/Java/Python, and want to understand how a modern web application actually works using EKEN V3 as a live example.*

### Step 1: What is a Website?
A website is a collection of visual interfaces rendered by a browser (Chrome, Edge, Safari) from HTML (structure), CSS (visual styling), and JavaScript (interactive logic). In **EKEN V3**, everything you see—from the wooden credenza cards to the toast popups—is ultimately converted into HTML tags inside `<div id="root"></div>` of [index.html](file:///d:/eken-v3/index.html).

### Step 2: What is Frontend Development?
**Frontend** means all code that executes *on the user's own laptop or phone inside the browser*. Every button click, search filter, cart total (`₹62,000`), quantity check (`max 5`), and dropdown menu in EKEN V3 runs on the frontend (`src/`).

### Step 3: What is Backend Development (and Does EKEN Have One)?
**Backend** means software running on a remote company server (using Node/Express, Python/Django, Java/Spring, etc.) that protects secrets, validates payments, sends emails, and serves data over the internet.  
**Honest Project Fact:** EKEN V3 is **100% Frontend** right now—there is **no backend folder or server**. Instead of requesting furniture data over HTTP, EKEN bundles its catalog directly in JavaScript files (`src/data/`). That is also why EKEN displays an in-modal *"Reset Link Simulator"* rather than sending real password-reset emails, and omits real payment Checkout.

### Step 4: What is a Database (and How Does EKEN Store Data Without One)?
A **database** (PostgreSQL, MySQL, MongoDB) permanently stores shared multi-user tables on a server disk. Because EKEN has no server database, it separates data into two places:
1. **Read-Only Reference Catalog (`src/data/`):** `products.js` (`40` items), `sellers.js` (`5` ateliers), `categories.js` (`5` rooms), `reviews.js` (`9` reviews), and `orders.js` (`3` sample orders).
2. **User-Specific Mutable Data (`localStorage` / `sessionStorage`):** Registered accounts, active sessions, and each user's private Cart and Wishlist saved inside the browser (`userStorage.js`).

### Step 5: How Does React Work?
Instead of manually writing `document.querySelector('.badge').innerText = '3'` every time a user adds an item, React lets you describe **what the UI should look like given the current data**:
- *"Render a badge showing `{totalItems}` whenever `totalItems > 0`"* ([Navbar.jsx](file:///d:/eken-v3/src/components/layout/Navbar.jsx)).  
When data changes, React quickly compares its lightweight **Virtual DOM** snapshot against the previous one and updates only the exact elements that changed.

### Step 6: What Are Components?
Components are Lego bricks built as JavaScript functions returning JSX (HTML-like syntax inside `.jsx`). For instance, instead of copy-pasting card markup 40 times, [ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx) runs `sortedProducts.map((product) => <ProductCard key={product.id} product={product} />)`. Change [ProductCard.jsx](file:///d:/eken-v3/src/components/ui/ProductCard.jsx) once, and cards update on all 5 pages using it!

### Step 7: What Is State?
**State** is data owned by a component or context that changes over time while the user interacts—for example:
- Is the mobile menu open? (`[mobileMenuOpen, setMobileMenuOpen]` in `Navbar.jsx`)
- Which product photo thumbnail is selected? (`[selectedImageIndex, setSelectedImageIndex]` in `ProductDetailPage.jsx`)
- What items are in Aditya's shopping cart? (`cartState` inside `CartContext.jsx`)  
Updating state via its setter triggers React to re-render affected UI automatically.

### Step 8: What Are Props?
**Props** ("properties") are arguments passed down from a parent component to a child component, just like function parameters!  
Example in [CartPage.jsx](file:///d:/eken-v3/src/pages/CartPage.jsx): `<ConfirmationModal title="Remove this product?" confirmText="Yes, Remove" onConfirm={handleConfirmRemove} />` passes text and click handlers down cleanly.

### Step 9: What Are Hooks?
**Hooks** are special React functions starting with `use...` that give functional components superpowers:
- `useState` -> store reactive variables (`quantity` in `ProductDetailPage`).
- `useEffect` -> run side effects like loading from `localStorage` on login or cleaning up timers (`NotificationContext`).
- `useMemo` -> avoid re-filtering 40 products unnecessarily (`ProductsPage`).
- `useRef` -> hold live timer `Map`s or measure carousel DOM transforms (`CustomerReviewSection`).
- `useContext` + Custom Hooks (`useAuth`, `useCart`, `useWishlist`, `useNotification`) -> grab global shared data anywhere cleanly.

### Step 10: What Is an API?
An **API** (Application Programming Interface) is a contract allowing two pieces of software to talk:
- While EKEN has no backend HTTP REST API (`fetch('/api/...')`), it **does** consume built-in **Browser Web APIs**—specifically `window.localStorage`, `window.crypto.subtle` (SHA-256 hashing in [authCrypto.js](file:///d:/eken-v3/src/utils/authCrypto.js)), `navigator.clipboard` (copying studio emails), and the HTML5 History API inside React Router.

### Step 11: How Does Authentication Work Here?
1. When registering (`signUp`) or signing in (`signIn`), EKEN hashes the password using SHA-256 (`hashPassword`) so raw passwords are never written to storage (`authCrypto.js`).
2. Active credentials are saved in `eken_accounts_registry`; the logged-in token `{ userId, email, signedInAt }` goes into `localStorage` (if "Remember me") or `sessionStorage`.
3. `requireAuth()` blocks guests from mutating carts/wishlists and opens `AuthPromptModal`.
4. `AccountModal` clears password state immediately on sign-in submit, logout, and modal close so the next person on that browser never sees leftover characters.

### Step 12: How Is Data Stored Without Mixing Users?
Inside [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js), every cart and wishlist key includes the immutable `user.id` (never username or password):
```
eken_kv_v1::localhost:5173::user-aditya-sharma::cart
eken_kv_v1::localhost:5173::user-patron-default::cart
```
- When Aditya signs out, his React state clears (`[]`), but his `localStorage` key remains safe!
- When Meera signs in, React reads `::user-patron-default::cart` (isolated!).
- When storage is tampered with (fake IDs like `prod-999-fake` or altered prices), `sanitizeStoredCart` checks every item against [products.js](file:///d:/eken-v3/src/data/products.js) and purges bad entries automatically.

### Step 13: How Do Components Communicate?
Every action flows predictably through React's unidirectional tree (`App.jsx` providers down to pages and back via callbacks/state):
```
User clicks Quick Add on ProductCard
   ──► useAuth().requireAuth() checks user
   ──► useCart().addItem() checks quantityLimits.js (5/10/15) + saves to userStorage
   ──► useNotification().showNotification() pushes toast to ToastContainer
   ──► Navbar & CartPage automatically re-render updated totalItems badge & subtotal
```

### Step 14: How Does the Complete Application Work End-to-End?
Open [HomePage.jsx](file:///d:/eken-v3/src/pages/HomePage.jsx) (`/`), explore spaces (`CategoryPage`) or the filterable/URL-sorted catalog (`ProductsPage`), inspect atelier-crafted dimensions and click `mailto:` studio inquiries (`ProductDetailPage`), manage isolated per-user carts with safe minor-unit (`paise`) math and category purchase limits (`CartPage`), curate saved favorites (`WishlistPage`), browse all 5 woodworking guilds (`SellersPage` / `SellerDetailPage`), and read patron reviews (`CustomerReviewSection`)—all inside one responsive, tested Vite + React application!

---

## 3. Quick Code Navigation Map (Where Should I Look First?)

If an interviewer asks you to **show** where something happens in `d:\eken-v3`, jump straight here:

| To Inspect... | Open File |
|---|---|
| App provider hierarchy & URL routes | [src/App.jsx](file:///d:/eken-v3/src/App.jsx) |
| Brand design colors, tokens & slider CSS keyframes | [src/index.css](file:///d:/eken-v3/src/index.css), [tailwind.config.js](file:///d:/eken-v3/tailwind.config.js) |
| URL-persisted filtering, tag search & sorting | [src/pages/ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx), [src/utils/sortProducts.js](file:///d:/eken-v3/src/utils/sortProducts.js) |
| Centralized 5 / 10 / 15 quantity rules | [src/utils/quantityLimits.js](file:///d:/eken-v3/src/utils/quantityLimits.js) |
| Integer minor-unit currency arithmetic (`SHIPPING=0`, `TAX=0`) | [src/utils/formatPrice.js](file:///d:/eken-v3/src/utils/formatPrice.js) |
| Per-user storage isolation (`getId`, `getHost`, `getValue`, `setValue`) | [src/utils/userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js) |
| SHA-256 auth hashing, seed patrons, reset tokens & guest guards | [src/context/AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx), [src/utils/authCrypto.js](file:///d:/eken-v3/src/utils/authCrypto.js) |
| Cart & Wishlist catalog sanitization (anti-tampering) | [src/context/CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx), [src/context/WishlistContext.jsx](file:///d:/eken-v3/src/context/WishlistContext.jsx) |
| Confirmation dialogs (`alertdialog`) & Toast notifications | [ConfirmationModal.jsx](file:///d:/eken-v3/src/components/common/ConfirmationModal.jsx), [NotificationContext.jsx](file:///d:/eken-v3/src/context/NotificationContext.jsx) |
| Matrix-aware Customer Review Slider | [CustomerReviewSection.jsx](file:///d:/eken-v3/src/components/home/CustomerReviewSection.jsx) |
| Automated integrity & regression suite (64 assertions) | [scripts/verify-all.cjs](file:///d:/eken-v3/scripts/verify-all.cjs) |
