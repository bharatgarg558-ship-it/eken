# EKEN V3 — Programming Concepts & Methods Guide

Every core JavaScript (ES6+), React 18, and Data-Handling concept explained in plain language and tied directly to real code in `d:\eken-v3`.

*(Note: TypeScript interfaces/types and backend Express/SQL concepts do **not** appear because this project uses plain ES Modules JavaScript on a frontend-only SPA architecture.)*

---

## 1. JavaScript (ES6+) Concepts Used in `src/`

### 1.1 `const`, `let`, and Immutability
- **Simple Definition:** `const` binds a variable reference that cannot be reassigned; `let` binds a variable whose value may change later.
- **Why Used:** React state helpers never mutate arrays directly—instead they create new arrays using `const`.
- **Where in Project:** [sortProducts.js](file:///d:/eken-v3/src/utils/sortProducts.js):
  ```js
  export function sortProducts(items, sortBy = 'featured') {
    const list = [...items];
    // ...
  }
  ```
- **Without It:** `items.sort(...)` directly would scramble the original imported catalog array in memory.

### 1.2 Arrow Functions (`=>`) & Array Methods (`.filter`, `.map`, `.find`, `.some`, `.reduce`)
- **Simple Definition:** Concise function syntax (`(p) => p.id === id`) heavily paired with array transformations.
- **Where in Project:** [formatPrice.js](file:///d:/eken-v3/src/utils/formatPrice.js) & [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx):
  ```js
  export function calculateSubtotal(items) {
    return items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }
  ```
  - *Line-by-line:* Starts accumulator `sum` at `0`, multiplies each line item's integer minor-unit `price` by `quantity`, and returns the exact total.
- **Without It:** We would write verbose `for` loops everywhere, mixing iteration counters with JSX layout code.

### 1.3 Destructuring & Default Parameters
- **Simple Definition:** Unpacking fields out of objects or arrays (`const { items, addItem } = useCart()`) and providing safe defaults (`sortBy = 'featured'`).
- **Where in Project:** Every component prop header, e.g. [ProductCard.jsx](file:///d:/eken-v3/src/components/ui/ProductCard.jsx): `export const ProductCard = ({ product }) => { ... }`.
- **Without It:** Code would repeat `props.product.title`, `props.product.price`, cluttering JSX readability.

### 1.4 Spread Operator (`...`)
- **Simple Definition:** Expands array items or object properties into a fresh shallow copy (`[...currentItems, newItem]`).
- **Where in Project:** [CustomerReviewSection.jsx](file:///d:/eken-v3/src/components/home/CustomerReviewSection.jsx) (`const displayReviews = [...customerReviews, ...customerReviews];`) creates two consecutive copies for seamless marquee looping. [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx) clones cart rows immutably so React detects reference changes and re-renders.

### 1.5 `Map` & `Set` Collections
- **Simple Definition:** `Set` guarantees unique entries with `O(1)` lookup (`.has()`); `Map` maps arbitrary keys cleanly to values or timer IDs.
- **Where in Project:**
  - `Set` prevents duplicate product IDs in `sanitizeStoredCart` (`seenIds = new Set()`) and validates allowed URL sort strings (`VALID_SORT_VALUES` in [ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx)).
  - `Map` stores active toast timeout handles keyed by notification ID in `timersRef = useRef(new Map())` ([NotificationContext.jsx](file:///d:/eken-v3/src/context/NotificationContext.jsx)) and counts product tag frequencies (`availableTags`).

### 1.6 `Promise`, `async` / `await` & `try` / `catch` Error Handling
- **Simple Definition:** `async`/`await` pauses execution cleanly while waiting for asynchronous operations (`subtle.digest` hashing or simulated auth delays) inside `try { ... } catch (err) { ... }` safety blocks.
- **Where in Project:** [authCrypto.js](file:///d:/eken-v3/src/utils/authCrypto.js) (`hashPassword` awaits `subtle.digest('SHA-256', data)`) and [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx) (`signIn`, `signUp`, `requestPasswordReset`, `resetPassword` catch validation/credential errors and surface UI `error` strings without crashing React).
- **Without It:** An invalid JSON payload in `localStorage` (`userStorage.getValue`) or wrong password would throw an uncaught `SyntaxError`/`Error`, blanking the entire browser tab.

### 1.7 ES Modules (`import` / `export`)
- **Simple Definition:** Splits code into clean single-responsibility files imported explicitly only where needed.
- **Where in Project:** Named exports like `export function formatPrice` and `export const ProductCard` across all `src/` folders (enabling Vite/Rollup tree-shaking).

---

## 2. React 18 Concepts Used in `src/`

### 2.1 Functional Components & JSX
- **Simple Definition:** Functions returning XML-like UI descriptions (`<Link to="/cart">`) compiled into `React.createElement` calls.
- **Where in Project:** All components in `src/pages/` and `src/components/`.

### 2.2 State (`useState`) vs. Memoization (`useMemo`, `useCallback`)
- **Simple Definition:**
  - `useState`: stores local component data that triggers a re-render when updated (`[searchOpen, setSearchOpen]`).
  - `useMemo`: caches expensive computed arrays (`filteredProducts`, `sortedProducts`, `totalItems`, `subtotal`) so they only recompute when dependencies change.
  - `useCallback`: stabilizes function references (`addItem`, `dismissNotification`, `requireAuth`) so child `useEffect` dependencies don't re-run infinitely.
- **Where in Project:** [ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx) memoizes filtering/sorting across 40 products; [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx) stabilizes CRUD callbacks.

### 2.3 Side Effects & Cleanup (`useEffect`)
- **Simple Definition:** Runs synchronization code after render (reading `localStorage`, attaching `keydown` listeners, resetting state on `:id` route changes) and returns a cleanup function on unmount.
- **Where in Project:** [NotificationContext.jsx](file:///d:/eken-v3/src/context/NotificationContext.jsx):
  ```jsx
  useEffect(() => {
    const timersMap = timersRef.current;
    return () => {
      timersMap.forEach((timerId) => clearTimeout(timerId));
      timersMap.clear();
      setNotifications([]);
    };
  }, []);
  ```
  - *Why Important:* Cancels pending timers when the provider unmounts so memory never leaks and stale timers never call `setState` on destroyed components.
- **Also Seen In:** `AccountModal.jsx`, `AuthPromptModal.jsx`, and `ConfirmationModal.jsx` all attach `window.addEventListener('keydown', handleKeyDown)` for `Escape` closing and clean them up in `return () => window.removeEventListener(...)`.

### 2.4 DOM Refs (`useRef`)
- **Simple Definition:** Mutable container persisting values/DOM elements across renders **without** triggering re-renders.
- **Where in Project:**
  - [CustomerReviewSection.jsx](file:///d:/eken-v3/src/components/home/CustomerReviewSection.jsx): `scrollContainerRef` & `trackRef` measure `scrollWidth` and live CSS `transform` matrices when clicking Prev/Next buttons.
  - [ConfirmationModal.jsx](file:///d:/eken-v3/src/components/common/ConfirmationModal.jsx): `cancelBtnRef.current.focus()` shifts keyboard focus safely onto the non-destructive `"Cancel"` button when opened.

### 2.5 Context API & Custom Hooks (`useContext`)
- **Simple Definition:** Context broadcasts shared values down the tree; custom hooks (`useAuth`, `useCart`, `useWishlist`, `useNotification`) wrap `useContext` + add a defensive null check.
- **Actual Code ([src/hooks/useCart.js](file:///d:/eken-v3/src/hooks/useCart.js)):**
  ```js
  export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
      throw new Error('useCart must be used within a CartProvider');
    }
    return context;
  }
  ```

### 2.6 Portals (`createPortal`), Conditional Rendering & Lists with `key`
- **Simple Definition:**
  - `createPortal(..., document.body)` renders modals/toasts cleanly at the top DOM level outside sticky container stacking contexts ([AccountModal.jsx](file:///d:/eken-v3/src/components/auth/AccountModal.jsx), [ToastContainer.jsx](file:///d:/eken-v3/src/components/common/ToastContainer.jsx)).
  - Lists render uniquely keyed rows (`key={item.product.id}`) so React reconciles additions/removals accurately without mix-ups.
  - Conditional guards (`if (!isOpen) return null;`, `if (!product) return <PieceNotFound />;`) implement early exits cleanly.

---

## 3. Data Handling & Architecture Patterns Used

| Concept | Actual Implementation in EKEN V3 | File |
|---|---|---|
| **Local CRUD Operations** | Create (`addItem`, `signUp`), Read (`getValue`, `getItemQuantity`), Update (`updateQuantity`, `resetPassword`), Delete (`removeItem`, `clearCart`, `deleteAccount`) | `CartContext.jsx`, `WishlistContext.jsx`, `AuthContext.jsx` |
| **Input & Storage Validation** | Email regex, password `>= 8` check, clamping invalid cart quantities `[1, maxQty]`, rejecting catalog-missing IDs | `authCrypto.js`, `quantityLimits.js`, `CartContext.jsx` |
| **Multi-Field Search & Filtering** | Single query string checked case-insensitively across 8 product/seller properties, stacked with URL category/seller/tag/stock filters | `ProductsPage.jsx` |
| **Pure Immutable Sorting** | Switch-based comparator returning sorted clone for 5 modes (`featured`, `popularity`, `price-asc`, `price-desc`, `name`) | `sortProducts.js` |
| **State Synchronization Across Tabs/Users** | `CartProvider` & `WishlistProvider` watch `activeUserId = getId(user)` via `useEffect`, re-hydrating or clearing visible arrays immediately on user switch/logout | `CartContext.jsx`, `WishlistContext.jsx` |
