# EKEN V3 — Technology Stack Explained

Every dependency listed in `package.json`, browser Web API used by the source code, and commonly confused engineering concept explained specifically for this repository.

---

## 1. Technologies Present in `d:\eken-v3`

*(Note: TypeScript, Express, Next.js, Redux, Zustand, Axios, PostgreSQL, and MongoDB are **not** used in this project and are therefore omitted from the active stack below, though several appear in the "Alternatives" comparisons.)*

---

### HTML5 (`index.html`)

1. **What is it?** The structural markup language that every web browser parses to build the Document Object Model (DOM).
2. **Why is it used in this project?** React Single-Page Applications still begin with a single HTML document containing one empty `<div id="root"></div>` container plus Google Fonts stylesheets (`Playfair Display` and `Plus Jakarta Sans`).
3. **Where is it used?** [index.html](file:///d:/eken-v3/index.html) and inside React JSX templates compiled to HTML elements at runtime.
4. **How does it work?** The browser downloads `index.html`, loads the metadata and Google Fonts `<link>` tags, executes `<script type="module" src="/src/main.jsx"></script>`, and React mounts its UI tree inside `#root`.
5. **What role does it play?** The entry skeleton that bootstraps the entire JavaScript application and loads brand typography before JavaScript paints the page.
6. **What would happen if we did not use it?** Web browsers cannot boot an application purely from a `.jsx` file without an HTML host document.
7. **What alternatives could we use?** Server-rendered templates (EJS, Jinja, PHP) or Next.js/Remix HTML document wrappers.
8. **Why might those alternatives be better or worse?** Server templates help SEO on content sites with zero client complexity, whereas Next.js adds SSR server infrastructure that this purely static frontend does not need.

---

### CSS3 & Design Tokens ([index.css](file:///d:/eken-v3/src/index.css))

1. **What is it?** Cascading Style Sheets—the visual styling language controlling layout, typography, colors, animations, and responsive design.
2. **Why is it used in this project?** To define brand CSS custom properties (`--color-primary`, `--color-surface`, `--color-accent`), smooth scrolling, `:focus-visible` keyboard outlines, reduced-motion accessibility (`@media (prefers-reduced-motion: reduce)`), and the `@keyframes marquee-ltr` customer review ticker animation.
3. **Where is it used?** Imported globally once in [src/main.jsx](file:///d:/eken-v3/src/main.jsx) (`import './index.css'`).
4. **How does it work?** CSS rules inject Tailwind directives (`@tailwind base/components/utilities`) and browser-native custom properties onto `:root`, making them readable by both raw CSS and Tailwind theme classes.
5. **What role does it play?** Enforces visual consistency across all 9 pages and powers hardware-accelerated GPU transforms (`will-change: transform`) for the continuous review slider.
6. **What would happen if we did not use it?** Without global styles and `@tailwind`, utility classes wouldn't compile and semantic components would render unstyled browser-default HTML.
7. **What alternatives could we use?** CSS Modules (`*.module.css`), SCSS/Sass, or CSS-in-JS (Styled Components, Emotion).
8. **Why might those alternatives be better or worse?** SCSS adds preprocessor nesting/mixins, while CSS-in-JS adds runtime JavaScript overhead. Plain CSS + CSS variables integrates seamlessly with Tailwind without extra runtime weight.

---

### Tailwind CSS `^3.4.19` ([tailwind.config.js](file:///d:/eken-v3/tailwind.config.js), PostCSS `^8.5.31`, Autoprefixer `^10.6.1`)

1. **What is it?** A utility-first CSS framework that generates small single-purpose classes (`flex`, `gap-6`, `bg-[#FAF8F5]`, `aspect-[4/5]`) by scanning project source files at build time.
2. **Why is it used in this project?** Enables rapid, consistent UI styling directly inside JSX while reading EKEN's extended palette (`primary`, `secondary`, `surface`, `accent`), font families (`Playfair Display`, `Plus Jakarta Sans`), and custom aspect ratios (`4/5`, `1.618/1`) from [tailwind.config.js](file:///d:/eken-v3/tailwind.config.js).
3. **Where is it used?** In every file inside `src/pages/` and `src/components/`.
4. **How does it work?** During `npm run dev` or `npm run build`, PostCSS invokes Tailwind, which scans `./index.html` and `./src/**/*.{js,ts,jsx,tsx}` and outputs only the utility CSS classes actually referenced (producing a `39.79 kB` minified stylesheet, `7.64 kB` gzipped), while Autoprefixer adds vendor prefixes.
5. **What role does it play?** Serves as the complete design system engine without requiring dozens of separate component `.css` files.
6. **What would happen if we did not use it?** Developers would have to hand-write and maintain thousands of lines of custom CSS rules, responsive breakpoints (`sm:`, `md:`, `lg:`), and state variants (`hover:`, `focus-visible:`).
7. **What alternatives could we use?** Bootstrap, Material UI (MUI), Chakra UI, or vanilla BEM CSS.
8. **Why might those alternatives be better or worse?** Component kits like MUI save initial time for generic dashboards but make bespoke editorial layouts harder to customize. Tailwind gives exact pixel/token control.

---

### JavaScript (ES Modules, ES2020+)

1. **What is it?** The programming language of the browser (here configured with `"type": "module"` in `package.json`, using standard `import`/`export` ES modules).
2. **Why is it used in this project?** Implements all component behavior, client-side routing logic, catalog filtering/sorting, minor-unit arithmetic, Web Crypto hashing, and browser storage persistence.
3. **Where is it used?** Every `.js` and `.jsx` file in `src/` (and CommonJS `.cjs` for Node verification scripts in `scripts/verify-all.cjs`).
4. **How does it work?** Vite transpiles JSX syntax (`<ProductCard />`) and modern JavaScript modules into browser-compatible ES modules served over HTTP/bundler chunks.
5. **What role does it play?** The sole application programming language for both UI logic and business rules.
6. **What would happen if we did not use it?** Without JavaScript, the site would only display static HTML without state, interactivity, authentication, cart totals, or routing.
7. **What alternatives could we use?** **TypeScript** (a statically typed superset of JavaScript).
8. **Why might those alternatives be better or worse?** TypeScript catches field-name typos and null-shape bugs before runtime, which improves maintainability as a team scales. Plain JavaScript was chosen here to keep the setup lightweight with zero compile-time type boilerplate.

---

### React `^18.3.1` (`react`, `react-dom`)

1. **What is it?** A declarative JavaScript library for building user interfaces out of reusable functions called components.
2. **Why is it used in this project?** A marketplace shares repeating UI patterns (`ProductCard`, `SellerCard`, `ConfirmationModal`, `ToastContainer`) and updates dynamically when filters, carts, wishlists, or login status change.
3. **Where is it used?** All components under `src/pages/`, `src/components/`, `src/context/`, `src/hooks/`, and mounted via `createRoot` in [src/main.jsx](file:///d:/eken-v3/src/main.jsx).
4. **How does it work?** React tracks UI state via hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`). When state changes (such as adding `prod-01` to the cart), React computes the difference in its lightweight **Virtual DOM** and updates only the changed DOM nodes (such as the navbar badge count). `createPortal` is used in modals and toasts (`AccountModal`, `AuthPromptModal`, `ConfirmationModal`, `ToastContainer`) so overlays mount directly onto `document.body` above sticky headers.
5. **What role does it play?** Core UI rendering engine.
6. **What would happen if we did not use it?** Developers would rely on brittle manual DOM manipulation (`document.createElement`, `innerHTML`, manual event listener cleanup) that frequently introduces synchronization bugs between data and UI.
7. **What alternatives could we use?** Vue 3, Svelte, Angular, or SolidJS.
8. **Why might those alternatives be better or worse?** Angular imposes a heavy opinionated framework; Svelte compiles away framework overhead cleanly; React was selected for its massive ecosystem, Context API, and widespread industry/interview familiarity.

---

### Vite `^5.4.10` (`@vitejs/plugin-react` `^4.3.3`)

1. **What is it?** A modern frontend build tool and development server powered by native browser ES modules in dev and Rollup bundling in production.
2. **Why is it used in this project?** Provides sub-second Hot Module Replacement (HMR) while developing (`npm run dev`) and builds minified production assets into `dist/` (`npm run build`).
3. **Where is it used?** Configured via [vite.config.js](file:///d:/eken-v3/vite.config.js) and `package.json` scripts (`dev`, `build`, `preview`).
4. **How does it work?** Instead of bundling every file up front during development, Vite serves ES modules on demand over a local dev server (`http://localhost:5173`). During `vite build`, Rollup transforms all `1,618` modules into optimized `dist/assets/index-*.js` (`357.36 kB` raw / `95.65 kB` gzip) and copies static assets from `public/`.
5. **What role does it play?** Tooling, transpilation, local dev server, and production bundler.
6. **What would happen if we did not use it?** Browsers do not natively understand JSX syntax (`<div>...</div>` inside JS) or Tailwind directives, so you could not run or ship the codebase.
7. **What alternatives could we use?** Webpack, Parcel, Rspack, or Next.js's Turbopack.
8. **Why might those alternatives be better or worse?** Legacy Webpack configurations require extensive boilerplate and suffer slow rebuilds; Vite gives zero-config React performance out of the box.

---

### React Router DOM `^6.30.6`

1. **What is it?** The standard client-side routing library for React web applications.
2. **Why is it used in this project?** Enables multi-page navigation (`/`, `/products`, `/category/:slug`, `/product/:id`, `/cart`, `/wishlist`, `/sellers`, `/seller/:id`, and `*` 404) inside a single HTML page without reloading the browser, and preserves filter/sort query parameters in the URL.
3. **Where is it used?** `<BrowserRouter>`, `<Routes>`, `<Route>` in [src/App.jsx](file:///d:/eken-v3/src/App.jsx); `useParams` & `useSearchParams` in [ProductsPage.jsx](file:///d:/eken-v3/src/pages/ProductsPage.jsx), [CategoryPage.jsx](file:///d:/eken-v3/src/pages/CategoryPage.jsx), [ProductDetailPage.jsx](file:///d:/eken-v3/src/pages/ProductDetailPage.jsx), [SellerDetailPage.jsx](file:///d:/eken-v3/src/pages/SellerDetailPage.jsx); `useLocation` in [ScrollToTop.jsx](file:///d:/eken-v3/src/components/layout/ScrollToTop.jsx); `useNavigate` in [Navbar.jsx](file:///d:/eken-v3/src/components/layout/Navbar.jsx).
4. **How does it work?** Intercepts `<Link>` and `<NavLink>` clicks using the browser's HTML5 History API (`window.history.pushState`), updates the URL path/query string without fetching a new HTML page from a server, and renders the matching `<Route>` element.
5. **What role does it play?** Maps URLs to pages and holds shareable/back-button-safe filter & sort state (`?category=...&sort=...&tag=...`).
6. **What would happen if we did not use it?** Clicking products, categories, or the cart would either reload the entire page (wiping React state) or require manually parsing `window.location.pathname`.
7. **What alternatives could we use?** TanStack Router, Next.js App Router, or Wouter.
8. **Why might those alternatives be better or worse?** TanStack Router offers deep TypeScript search-param validation; Wouter is smaller (`~1.5 KB`) but lacks rich features. React Router v6 is the industry standard for pure React SPAs.

---

### React Context API (`AuthContext`, `CartContext`, `WishlistContext`, `NotificationContext`)

1. **What is it?** React's built-in dependency injection / global state-sharing mechanism (`createContext` + `Provider` + `useContext`).
2. **Why is it used in this project?** State such as "who is logged in", "what is in their cart/wishlist", and "what toast alert to display" is needed across distant components (`Navbar`, `ProductCard`, `ProductDetailPage`, `CartPage`, `WishlistPage`, `ToastContainer`) without passing props through every parent component ("prop drilling").
3. **Where is it used?** Defined in `src/context/` and consumed via wrapper hooks in `src/hooks/`.
4. **How does it work?** Providers wrap the component tree in [src/App.jsx](file:///d:/eken-v3/src/App.jsx). When a provider updates its state via `setState`, every descendant component calling `useAuth()`, `useCart()`, `useWishlist()`, or `useNotification()` automatically re-renders with the latest values.
5. **What role does it play?** Application-wide reactive state coordinator.
6. **What would happen if we did not use it?** We would have to pass `user`, `cartItems`, `addItem`, etc. down from `App` through `Layout`, `ProductsPage`, and `ProductCard`—making components tightly coupled and hard to refactor.
7. **What alternatives could we use?** Redux Toolkit, Zustand, Jotai, or MobX.
8. **Why might those alternatives be better or worse?** Redux Toolkit or Zustand offer dev-tools time-travel debugging and fine-grained selector subscriptions (reducing unnecessary re-renders in massive apps), whereas Context API adds **zero extra npm dependencies** and fits a 4-domain store cleanly.

---

### Lucide React `^0.460.0`

1. **What is it?** An open-source SVG icon library packaged as lightweight tree-shakable React components.
2. **Why is it used in this project?** Provides crisp, uniform line icons (`ShoppingBag`, `Heart`, `Search`, `User`, `MapPin`, `Phone`, `Mail`, `Star`, `AlertCircle`, etc.) whose stroke width, size, and color adapt cleanly via Tailwind classes.
3. **Where is it used?** Across `Navbar`, `ProductCard`, `SellerCard`, `CartPage`, `WishlistPage`, `AccountModal`, `AuthPromptModal`, `ConfirmationModal`, `ToastContainer`, and `CustomerReviewSection`.
4. **How does it work?** Only the specific icons imported (e.g., `import { Heart, ShoppingBag } from 'lucide-react'`) are included in the final Rollup bundle—unused icons are tree-shaken out.
5. **What role does it play?** Visual iconography and interactive action cues.
6. **What would happen if we did not use it?** We would need to hand-author or download dozens of raw `<svg>` markup files or load a heavy global icon font CSS sheet.
7. **What alternatives could we use?** Heroicons, Font Awesome, React Icons, or custom SVGs.
8. **Why might those alternatives be better or worse?** Font Awesome pulls large assets/scripts if not carefully configured; Lucide offers consistent stroke geometry and seamless React tree-shaking.

---

### Browser Web Storage (`localStorage` & `sessionStorage` via `userStorage.js`)

1. **What is it?** Client-side key-value storage built directly into every web browser (`window.localStorage` persists across tab closes; `window.sessionStorage` clears when the browser tab/session closes).
2. **Why is it used in this project?** Because there is no backend server or database, `localStorage` persists registered patron accounts (`eken_accounts_registry`), remembered login sessions (`eken_auth_session`), and per-user carts & wishlists (`eken_kv_v1::<host>::<userId>::cart|wishlist`) across page refreshes. Non-remembered logins use `sessionStorage`.
3. **Where is it used?** Wrapped inside [userStorage.js](file:///d:/eken-v3/src/utils/userStorage.js) and invoked by [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx), [CartContext.jsx](file:///d:/eken-v3/src/context/CartContext.jsx), and [WishlistContext.jsx](file:///d:/eken-v3/src/context/WishlistContext.jsx).
4. **How does it work?** Serializes JavaScript arrays/objects into JSON text strings (`JSON.stringify`) under deterministic strings (`buildUserKey`) and parses them back on mount (`JSON.parse`).
5. **What role does it play?** Local persistence layer simulating database storage for a single browser profile.
6. **What would happen if we did not use it?** Refreshing the page or logging out and back in would wipe registered accounts, carts, and wishlists cleanly back to zero.
7. **What alternatives could we use?** Browser `IndexedDB`, cookies, or a real backend database (PostgreSQL / MongoDB via REST/GraphQL).
8. **Why might those alternatives be better or worse?** `IndexedDB` supports much larger binary/structured datasets asynchronously but adds callback complexity; `localStorage` is synchronous, simple, and `~5–10 MB` is plenty for cart JSON—though **only a real backend database can sync across devices and secure secrets against browser inspection**.

---

### Web Crypto API (`SHA-256` in `authCrypto.js`)

1. **What is it?** A browser-native cryptographic API (`window.crypto.subtle.digest` and `crypto.randomUUID()`).
2. **Why is it used in this project?** Ensures patron passwords are never saved as plaintext in memory registries or `localStorage`, and generates unique reset tokens/user ID suffixes.
3. **Where is it used?** `hashPassword` in [authCrypto.js](file:///d:/eken-v3/src/utils/authCrypto.js); UUID token generation in [AuthContext.jsx](file:///d:/eken-v3/src/context/AuthContext.jsx).
4. **How does it work?** Converts the UTF-8 password string via `TextEncoder`, hashes it asynchronously with `subtle.digest('SHA-256', data)`, and maps each byte to a 2-character hex string. Falls back gracefully if running in an unencrypted context where `crypto.subtle` is absent.
5. **What role does it play?** Basic cryptographic hygiene on client-side credential storage and identifier generation.
6. **What would happen if we did not use it?** Plaintext passwords (`"Baithak@2026"`) would appear verbatim inside `eken_accounts_registry` in Chrome DevTools.
7. **What alternatives could we use?** Backend **Argon2id** or **bcrypt** with per-user random cryptographic salts.
8. **Why might those alternatives be better or worse?** Fast unsalted SHA-256 can be brute-forced offline if an attacker dumps hashes; slow salted server-side Argon2/bcrypt is strictly required in real production apps.

---

### Development & Quality Tooling (Node.js, ESLint `^9.13.0`, `verify-all.cjs`)

1. **What is it?** Node.js executes local CLI tooling (`vite`, `eslint`, and EKEN's custom automated test runner `scripts/verify-all.cjs`).
2. **Why is it used in this project?** `eslint .` catches React Hook dependency bugs, unused variables, and refresh boundary issues ([eslint.config.js](file:///d:/eken-v3/eslint.config.js)); `node scripts/verify-all.cjs` runs 64 automated integrity, business rule, asset, and security checks via `npm run test`.
3. **Where is it used?** Development workflow & CI verification (`npm run lint`, `npm run test`).
4. **What would happen if we did not use it?** React hook dependency mistakes, missing image files in `public/assets/`, or accidental regressions (like returning `<ScrollRestoration />` which crashes `BrowserRouter`) could slip into builds undetected.
5. **What alternatives could we use?** Vitest / Jest + React Testing Library + Playwright test suites for unit and integration coverage alongside ESLint + Prettier.

---

## 2. Commonly Confused Concepts Explained

| Pair | Key Difference in Simple Terms | How It Applies to EKEN V3 |
|---|---|---|
| **JavaScript vs. TypeScript** | JavaScript is dynamically typed (types are checked at runtime). TypeScript adds compile-time static types on top of JavaScript. | EKEN V3 uses plain **JavaScript** (`.js`/`.jsx`), so developers must carefully validate shapes at runtime (e.g., `typeof entry.product.id !== 'string'` in `sanitizeStoredCart`). |
| **React vs. Vite** | **React** is the UI library that turns components and state into DOM nodes. **Vite** is the build tool/dev server that transforms `.jsx` and bundles files for the browser. | React runs *in the user's browser*; Vite runs *on your computer in Node.js* to serve/bundle React. |
| **Library vs. Framework** | You call a **library** when needed (you control app structure). A **framework** controls flow and calls your code inside strict conventions. | React + React Router is a flexible library combination where **you** chose `src/context/`, `src/utils/`, etc. Next.js or Angular would be full frameworks. |
| **Frontend vs. Backend** | **Frontend** runs in the user's browser (UI, clicks, routing, local storage). **Backend** runs on a remote server (shared database, payment keys, real email sending, secret hashing). | EKEN V3 is **100% Frontend** right now—no server API exists. |
| **API vs. Database** | A **Database** stores structured persistent records on disk. An **API** is the interface/endpoint layer that validates requests and reads/writes that database. | Instead of calling `fetch('/api/products')` to a DB, EKEN imports static arrays from `src/data/*.js` and persists per-user carts in `localStorage`. |
| **Authentication vs. Authorization** | **Authentication** verifies *who* you are ("Sign in as Aditya"). **Authorization** verifies *what you are allowed to touch* ("Only Aditya can modify `::user-aditya-sharma::cart`"). | `AuthContext.signIn` performs **authentication**; `requireAuth()`, `getId(user)`, and `getOrdersByCustomerEmail()` enforce **authorization / data isolation**. |
| **`localStorage` vs. `sessionStorage`** | Both are browser key-value stores limited to `~5–10 MB`. `localStorage` survives closing the browser; `sessionStorage` vanishes as soon as that tab closes. | Carts, wishlists, and "Remember me" sessions go into `localStorage`. Unchecked "Remember me" sessions go into `sessionStorage` inside `AuthContext.signIn`. |
