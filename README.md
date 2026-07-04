# GATHER — a live shopping website project

A complete front-end e-commerce site: a searchable/filterable/sortable
product catalog, a receipt-styled cart drawer with quantity controls, a
wishlist drawer, a product quick-view modal with variant + quantity
selection, and a full checkout flow that ends in an order confirmation.
Cart and wishlist persist across page reloads using `localStorage`.

## 📁 Project structure

```
gather-shop/
├── index.html          → all page markup (nav, hero, catalog, drawers, modals)
├── css/
│   └── style.css        → full design system + responsive layout
├── js/
│   └── script.js         → product data, cart/wishlist logic, checkout flow
└── README.md             → this file
```

Plain HTML/CSS/JavaScript — no build step, no framework, no npm install
required.

## ▶️ How to run it

### Option 1 — Just double-click it (fastest)
1. Unzip the project folder.
2. Open the `gather-shop` folder.
3. Double-click `index.html`. It opens in your browser, fully interactive.

> If cart persistence behaves oddly when opened straight from disk in your
> browser, use Option 2 or 3 below — they run a real local server.

### Option 2 — VS Code + Live Server (recommended)
1. Install [VS Code](https://code.visualstudio.com/).
2. Install the **Live Server** extension (by Ritwick Dey).
3. Open the `gather-shop` folder in VS Code.
4. Right-click `index.html` → **"Open with Live Server"**.

### Option 3 — Python's built-in server
1. Open a terminal inside the `gather-shop` folder.
2. Run: `python -m http.server 8000`
3. Open **http://localhost:8000** in your browser.

### Option 4 — Node.js `serve` package
1. In the project folder run: `npx serve .`
2. Open the URL it prints (usually `http://localhost:3000`).

## 🖱️ What to try once it's open
- Filter by category chip (Kitchen / Home / Apparel / Stationery), sort by
  price or new arrivals, or type into the search bar — everything filters live.
- Click any product card (or its **+** button) to add it straight to the
  basket, or open the card for a **quick view** with size/variant and
  quantity selection.
- Tap the heart on any card to save it to your **wishlist** (top-right icon).
- Open the basket (bag icon) — it's styled like a paper receipt, with
  quantity +/− controls, remove links, and a live subtotal/shipping/total.
  Free shipping automatically kicks in over $75.
- Click **Checkout** to fill in shipping/payment details (no real payment is
  processed — it's a front-end demo) and get a stamped order confirmation
  with a generated order number.
- Reload the page — your basket and wishlist are still there, thanks to
  `localStorage`.
- Resize the window or open on your phone — fully responsive, down to a
  slide-out mobile nav.

## 🎨 Customizing it
- **Change the products:** edit the `PRODUCTS` array at the top of
  `js/script.js` — add/remove items, change prices, categories, icons
  (any [Font Awesome](https://fontawesome.com/icons) icon name works),
  variants, stock, or the `badge: "new"` flag.
- **Change categories:** edit the `CATEGORIES` array in `js/script.js`
  (make sure any new category name also appears on at least one product).
- **Change colors/fonts:** edit the CSS custom properties at the top of
  `css/style.css` under `:root`.
- **Use real product photos instead of icons:** in `js/script.js`, replace
  the `<i class="fa-solid ${p.icon}">` markup in `renderGrid()` and
  `renderQuickView()` with an `<img src="...">` tag pointing at your own
  images (e.g. in a new `images/` folder).
- **Connect a real payment processor:** the checkout form in `index.html`
  (`#checkoutFormEl`) currently just simulates success — swap the `submit`
  handler in `js/script.js` for a call to your payment provider's API
  (e.g. Stripe Checkout) and a real backend/order database.

## 🌐 Deploying it for free
Fully static — drag the `gather-shop` folder into any of these:
- **Netlify Drop** — netlify.com/drop
- **Vercel** — vercel.com (import as a static project)
- **GitHub Pages** — push to a repo, enable Pages in Settings

No server-side code or database required to view and use the storefront
as-is (note: without a real backend, orders aren't actually stored or
emailed anywhere — see "Connect a real payment processor" above for
turning this into a production store).

---
Built with HTML5, CSS3 (custom properties, grid/flexbox, animations),
vanilla JavaScript, and `localStorage`. Fonts: Bricolage Grotesque, Inter,
IBM Plex Mono (Google Fonts). Icons: Font Awesome 6 (via CDN).
