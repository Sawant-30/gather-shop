/* =========================================================
   GATHER — script.js
   Product catalog, cart, wishlist, quick view, checkout.
   Cart + wishlist persist in localStorage.
   ========================================================= */

(() => {
  "use strict";

  /* ---------------------------------------------------
     1. DATA
  --------------------------------------------------- */
  const PRODUCTS = [
    { id: 1,  no: "014", title: "Ash-Glaze Mug",         category: "Kitchen",    price: 24, icon: "fa-mug-saucer",        desc: "Stoneware fired with a soft ash glaze — every mug comes out a slightly different grey.", variants: ["10oz","14oz"], badge: "new", stock: 12 },
    { id: 2,  no: "021", title: "Linen Tea Towel Set",   category: "Kitchen",    price: 32, icon: "fa-kitchen-set",       desc: "Two heavyweight linen towels that get softer with every wash. Sold as a pair.", variants: ["Natural","Slate"], stock: 20 },
    { id: 3,  no: "033", title: "Cast Iron Skillet",     category: "Kitchen",    price: 68, icon: "fa-fire-burner",       desc: "Pre-seasoned 10-inch skillet, the kind you hand down instead of throw out.", variants: ["10 in","12 in"], stock: 8 },
    { id: 4,  no: "047", title: "Olivewood Spoon",       category: "Kitchen",    price: 18, icon: "fa-utensils",         desc: "Carved from a single piece of olivewood. No two grains are alike.", variants: ["Standard"], stock: 30 },
    { id: 5,  no: "058", title: "Wool Throw Blanket",    category: "Home",       price: 89, icon: "fa-bed",              desc: "Heavy merino wool, woven on an old shuttle loom for a tighter, warmer weave.", variants: ["Charcoal","Oat"], badge: "new", stock: 6 },
    { id: 6,  no: "062", title: "Brass Candle Holder",   category: "Home",       price: 26, icon: "fa-fire",             desc: "Solid brass, hand-polished. Ages into a darker patina over time — that's the idea.", variants: ["Small","Tall"], stock: 15 },
    { id: 7,  no: "071", title: "Stoneware Vase",        category: "Home",       price: 44, icon: "fa-vihara",           desc: "A quiet, matte vase built for one good stem or a whole armful of grocery-store flowers.", variants: ["Standard"], stock: 0 },
    { id: 8,  no: "079", title: "Woven Storage Basket",  category: "Home",       price: 52, icon: "fa-basket-shopping",  desc: "Hand-woven seagrass, sturdy enough for firewood and soft enough for blankets.", variants: ["Small","Large"], stock: 10 },
    { id: 9,  no: "088", title: "Canvas Work Jacket",    category: "Apparel",    price: 118, icon: "fa-shirt",           desc: "12oz waxed canvas, built to break in rather than break down.", variants: ["S","M","L","XL"], badge: "new", stock: 14 },
    { id: 10, no: "094", title: "Wool Beanie",            category: "Apparel",    price: 28, icon: "fa-hat-cowboy",       desc: "Ribbed merino wool, doubled for warmth without the itch.", variants: ["One size"], stock: 25 },
    { id: 11, no: "101", title: "Selvedge Denim Apron",  category: "Apparel",    price: 54, icon: "fa-vest",             desc: "Cross-back apron in raw selvedge denim — for the kitchen or the workshop.", variants: ["Standard"], stock: 9 },
    { id: 12, no: "109", title: "Leather Work Gloves",   category: "Apparel",    price: 42, icon: "fa-mitten",           desc: "Full-grain leather palms that soften with use instead of wearing through.", variants: ["S/M","L/XL"], stock: 11 },
    { id: 13, no: "118", title: "Letterpress Notebook",  category: "Stationery", price: 16, icon: "fa-book",             desc: "192 pages of toothy paper, letterpress cover printed a few doors down from the warehouse.", variants: ["Ruled","Blank"], stock: 40 },
    { id: 14, no: "126", title: "Brass Desk Compass",    category: "Stationery", price: 22, icon: "fa-compass",          desc: "A working compass that also happens to be the nicest paperweight on your desk.", variants: ["Standard"], stock: 18 },
    { id: 15, no: "133", title: "Fountain Pen, Walnut",  category: "Stationery", price: 38, icon: "fa-pen-nib",          desc: "A turned walnut barrel around a smooth German nib. Comes with one ink cartridge.", variants: ["Fine","Medium"], badge: "new", stock: 7 },
    { id: 16, no: "140", title: "Wax Seal & Stamp Set",  category: "Stationery", price: 19, icon: "fa-stamp",            desc: "Because a letter deserves a proper close. Includes stamp, handle and two wax sticks.", variants: ["Standard"], stock: 22 },
  ];

  const CATEGORIES = ["All", "Kitchen", "Home", "Apparel", "Stationery"];

  const fmt = (n) => `$${n.toFixed(2)}`;

  /* ---------------------------------------------------
     2. STATE (persisted)
  --------------------------------------------------- */
  const load = (key, fallback) => {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
    catch (e) { return fallback; }
  };
  const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));

  let cart = load("gather-cart", []);       // [{id, qty, variant}]
  let wishlist = load("gather-wishlist", []); // [id]
  let activeCategory = "All";
  let activeSort = "featured";
  let searchQuery = "";

  const persistCart = () => save("gather-cart", cart);
  const persistWishlist = () => save("gather-wishlist", wishlist);

  /* ---------------------------------------------------
     3. DOM refs
  --------------------------------------------------- */
  const el = {
    grid: document.getElementById("productGrid"),
    chips: document.getElementById("categoryChips"),
    sort: document.getElementById("sortSelect"),
    search: document.getElementById("searchInput"),
    resultCount: document.getElementById("resultCount"),
    emptyState: document.getElementById("emptyState"),

    cartToggle: document.getElementById("cartToggle"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartClose: document.getElementById("cartClose"),
    cartItems: document.getElementById("cartItems"),
    cartCount: document.getElementById("cartCount"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    cartShipping: document.getElementById("cartShipping"),
    cartTotal: document.getElementById("cartTotal"),

    wishlistToggle: document.getElementById("wishlistToggle"),
    wishlistDrawer: document.getElementById("wishlistDrawer"),
    wishlistClose: document.getElementById("wishlistClose"),
    wishlistItems: document.getElementById("wishlistItems"),
    wishlistCount: document.getElementById("wishlistCount"),

    overlay: document.getElementById("overlay"),

    quickViewModal: document.getElementById("quickViewModal"),
    quickViewPanel: document.getElementById("quickViewPanel"),

    checkoutBtn: document.getElementById("checkoutBtn"),
    checkoutModal: document.getElementById("checkoutModal"),
    checkoutClose: document.getElementById("checkoutClose"),
    checkoutForm: document.getElementById("checkoutForm"),
    checkoutFormEl: document.getElementById("checkoutFormEl"),
    checkoutSuccess: document.getElementById("checkoutSuccess"),
    ckTotal: document.getElementById("ckTotal"),
    orderNumber: document.getElementById("orderNumber"),
    continueShoppingBtn: document.getElementById("continueShoppingBtn"),
  };

  /* ---------------------------------------------------
     4. RENDER: category chips
  --------------------------------------------------- */
  el.chips.innerHTML = CATEGORIES.map((c) =>
    `<button class="chip ${c === activeCategory ? "is-active" : ""}" data-cat="${c}">${c}</button>`
  ).join("");

  el.chips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    el.chips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === btn));
    renderGrid();
  });

  el.sort.addEventListener("change", () => { activeSort = el.sort.value; renderGrid(); });
  el.search.addEventListener("input", (e) => { searchQuery = e.target.value.trim().toLowerCase(); renderGrid(); });

  /* ---------------------------------------------------
     5. RENDER: product grid
  --------------------------------------------------- */
  function getFiltered() {
    let list = PRODUCTS.filter((p) => activeCategory === "All" || p.category === activeCategory);
    if (searchQuery) {
      list = list.filter((p) =>
        p.title.toLowerCase().includes(searchQuery) ||
        p.category.toLowerCase().includes(searchQuery) ||
        p.no.includes(searchQuery)
      );
    }
    if (activeSort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (activeSort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (activeSort === "new") list = [...list].filter((p) => p.badge === "new").concat(list.filter((p) => p.badge !== "new"));
    return list;
  }

  function renderGrid() {
    const list = getFiltered();
    el.resultCount.textContent = `${list.length} item${list.length === 1 ? "" : "s"} on the shelf`;
    el.emptyState.hidden = list.length !== 0;
    el.grid.innerHTML = list.map((p) => {
      const liked = wishlist.includes(p.id);
      const soldOut = p.stock === 0;
      return `
      <article class="card" data-id="${p.id}" role="button" tabindex="0" aria-label="View ${p.title}">
        <div class="card__hole"></div>
        <div class="card__top">
          <span class="card__no">No. ${p.no}</span>
          <button class="icon-btn card__like ${liked ? "is-liked" : ""}" data-wish="${p.id}" aria-label="Save ${p.title} for later" style="background:transparent;border:none;">
            <i class="fa-${liked ? "solid" : "regular"} fa-heart"></i>
          </button>
        </div>
        ${p.badge === "new" ? '<span class="card__badge">NEW ARRIVAL</span>' : ""}
        ${soldOut ? '<span class="card__badge card__badge--sold">SOLD OUT</span>' : ""}
        <div class="card__art"><i class="fa-solid ${p.icon}"></i></div>
        <div class="card__title">${p.title}</div>
        <div class="card__category">${p.category}</div>
        <div class="card__bottom">
          <span class="card__price">${fmt(p.price)}</span>
          <button class="card__add" data-quickadd="${p.id}" aria-label="Add ${p.title} to basket" ${soldOut ? "disabled" : ""}>
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      </article>`;
    }).join("");
  }

  el.grid.addEventListener("click", (e) => {
    const wishBtn = e.target.closest("[data-wish]");
    if (wishBtn) { toggleWishlist(Number(wishBtn.dataset.wish)); return; }

    const addBtn = e.target.closest("[data-quickadd]");
    if (addBtn) { addToCart(Number(addBtn.dataset.quickadd), 1); pulseCart(); return; }

    const card = e.target.closest(".card");
    if (card) openQuickView(Number(card.dataset.id));
  });

  /* ---------------------------------------------------
     6. WISHLIST
  --------------------------------------------------- */
  function toggleWishlist(id) {
    wishlist = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id];
    persistWishlist();
    renderGrid();
    renderWishlistDrawer();
    updateCounts();
  }

  function renderWishlistDrawer() {
    if (wishlist.length === 0) {
      el.wishlistItems.innerHTML = `<div class="receipt-empty">Nothing saved yet — tap the heart on anything you like.</div>`;
      return;
    }
    el.wishlistItems.innerHTML = wishlist.map((id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      return `
      <div class="receipt-item">
        <div class="receipt-item__name">${p.title}</div>
        <div class="receipt-item__line">
          <span>No. ${p.no}</span>
          <button class="receipt-item__remove" data-unwish="${p.id}">remove</button>
          <button class="receipt-item__remove" data-wishadd="${p.id}" style="color:var(--sage);">add to basket</button>
        </div>
        <div class="receipt-item__price">${fmt(p.price)}</div>
      </div>`;
    }).join("");
  }

  el.wishlistItems.addEventListener("click", (e) => {
    const un = e.target.closest("[data-unwish]");
    if (un) { toggleWishlist(Number(un.dataset.unwish)); return; }
    const add = e.target.closest("[data-wishadd]");
    if (add) { addToCart(Number(add.dataset.wishadd), 1); pulseCart(); }
  });

  /* ---------------------------------------------------
     7. CART
  --------------------------------------------------- */
  function addToCart(id, qty, variant) {
    const product = PRODUCTS.find((p) => p.id === id);
    variant = variant || product.variants[0];
    const existing = cart.find((c) => c.id === id && c.variant === variant);
    if (existing) existing.qty += qty;
    else cart.push({ id, qty, variant });
    persistCart();
    renderCartDrawer();
    updateCounts();
  }

  function updateQty(id, variant, delta) {
    const item = cart.find((c) => c.id === id && c.variant === variant);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((c) => c !== item);
    persistCart();
    renderCartDrawer();
    updateCounts();
  }

  function removeFromCart(id, variant) {
    cart = cart.filter((c) => !(c.id === id && c.variant === variant));
    persistCart();
    renderCartDrawer();
    updateCounts();
  }

  function cartSubtotal() {
    return cart.reduce((sum, c) => sum + PRODUCTS.find((p) => p.id === c.id).price * c.qty, 0);
  }

  function renderCartDrawer() {
    if (cart.length === 0) {
      el.cartItems.innerHTML = `<div class="receipt-empty">Your basket is empty. Go find something worth a catalog number.</div>`;
    } else {
      el.cartItems.innerHTML = cart.map((c) => {
        const p = PRODUCTS.find((x) => x.id === c.id);
        return `
        <div class="receipt-item">
          <div class="receipt-item__name">${p.title}</div>
          <div class="receipt-item__line">
            <span>${c.variant}</span>
            <div class="qty-control">
              <button data-qty-down="${c.id}" data-variant="${c.variant}" aria-label="Decrease quantity">−</button>
              <span>${c.qty}</span>
              <button data-qty-up="${c.id}" data-variant="${c.variant}" aria-label="Increase quantity">+</button>
            </div>
            <button class="receipt-item__remove" data-remove="${c.id}" data-variant="${c.variant}">remove</button>
          </div>
          <div class="receipt-item__price">${fmt(p.price * c.qty)}</div>
        </div>`;
      }).join("");
    }
    const subtotal = cartSubtotal();
    const shipping = subtotal === 0 || subtotal >= 75 ? 0 : 6;
    const total = subtotal + shipping;
    el.cartSubtotal.textContent = fmt(subtotal);
    el.cartShipping.textContent = shipping === 0 ? "Free" : fmt(shipping);
    el.cartTotal.textContent = fmt(total);
    el.ckTotal.textContent = fmt(total);
  }

  el.cartItems.addEventListener("click", (e) => {
    const up = e.target.closest("[data-qty-up]");
    const down = e.target.closest("[data-qty-down]");
    const rem = e.target.closest("[data-remove]");
    if (up) updateQty(Number(up.dataset.qtyUp), up.dataset.variant, 1);
    if (down) updateQty(Number(down.dataset.qtyDown), down.dataset.variant, -1);
    if (rem) removeFromCart(Number(rem.dataset.remove), rem.dataset.variant);
  });

  function updateCounts() {
    const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);
    el.cartCount.textContent = cartCount;
    el.wishlistCount.textContent = wishlist.length;
  }

  function pulseCart() {
    el.cartToggle.style.transform = "scale(1.15)";
    setTimeout(() => (el.cartToggle.style.transform = ""), 180);
  }

  /* ---------------------------------------------------
     8. DRAWERS open/close
  --------------------------------------------------- */
  function openDrawer(drawer) {
    closeAllDrawers();
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    el.overlay.classList.add("is-visible");
  }
  function closeAllDrawers() {
    [el.cartDrawer, el.wishlistDrawer].forEach((d) => { d.classList.remove("is-open"); d.setAttribute("aria-hidden", "true"); });
    el.overlay.classList.remove("is-visible");
  }

  el.cartToggle.addEventListener("click", () => { renderCartDrawer(); openDrawer(el.cartDrawer); });
  el.cartClose.addEventListener("click", closeAllDrawers);
  el.wishlistToggle.addEventListener("click", () => { renderWishlistDrawer(); openDrawer(el.wishlistDrawer); });
  el.wishlistClose.addEventListener("click", closeAllDrawers);
  el.overlay.addEventListener("click", () => { closeAllDrawers(); closeModal(el.quickViewModal); closeModal(el.checkoutModal); });

  /* ---------------------------------------------------
     9. QUICK VIEW MODAL
  --------------------------------------------------- */
  let qvState = { id: null, variant: null, qty: 1 };

  function openQuickView(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    qvState = { id, variant: p.variants[0], qty: 1 };
    renderQuickView(p);
    openModal(el.quickViewModal);
  }

  function renderQuickView(p) {
    const soldOut = p.stock === 0;
    el.quickViewPanel.innerHTML = `
      <button class="icon-btn modal__close" id="qvClose" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
      <div class="qv-art"><i class="fa-solid ${p.icon}"></i></div>
      <div>
        <div class="qv-no">No. ${p.no} — ${p.category}</div>
        <h2 class="qv-title">${p.title}</h2>
        <div class="qv-price">${fmt(p.price)}</div>
        <p class="qv-desc">${p.desc}</p>
        ${soldOut ? '<p style="color:var(--rust);font-family:var(--font-mono);font-size:0.85rem;margin-bottom:16px;">Currently sold out — join the mailing list to hear when it is back.</p>' : ""}
        <div class="qv-variants" id="qvVariants">
          ${p.variants.map((v, i) => `<button class="qv-variant ${i === 0 ? "is-selected" : ""}" data-variant="${v}">${v}</button>`).join("")}
        </div>
        <div class="qv-actions">
          <div class="qv-qty">
            <button id="qvQtyDown" aria-label="Decrease quantity">−</button>
            <span id="qvQtyValue">1</span>
            <button id="qvQtyUp" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn btn--primary" id="qvAdd" ${soldOut ? "disabled" : ""}>Add to basket <i class="fa-solid fa-bag-shopping"></i></button>
        </div>
      </div>
    `;

    el.quickViewPanel.querySelector("#qvClose").addEventListener("click", () => closeModal(el.quickViewModal));
    el.quickViewPanel.querySelector("#qvVariants").addEventListener("click", (e) => {
      const btn = e.target.closest(".qv-variant");
      if (!btn) return;
      qvState.variant = btn.dataset.variant;
      el.quickViewPanel.querySelectorAll(".qv-variant").forEach((b) => b.classList.toggle("is-selected", b === btn));
    });
    el.quickViewPanel.querySelector("#qvQtyUp").addEventListener("click", () => {
      qvState.qty++;
      el.quickViewPanel.querySelector("#qvQtyValue").textContent = qvState.qty;
    });
    el.quickViewPanel.querySelector("#qvQtyDown").addEventListener("click", () => {
      qvState.qty = Math.max(1, qvState.qty - 1);
      el.quickViewPanel.querySelector("#qvQtyValue").textContent = qvState.qty;
    });
    if (!soldOut) {
      el.quickViewPanel.querySelector("#qvAdd").addEventListener("click", () => {
        addToCart(qvState.id, qvState.qty, qvState.variant);
        pulseCart();
        closeModal(el.quickViewModal);
        renderCartDrawer();
        openDrawer(el.cartDrawer);
      });
    }
  }

  function openModal(modal) { modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false"); el.overlay.classList.add("is-visible"); }
  function closeModal(modal) { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); el.overlay.classList.remove("is-visible"); }

  /* ---------------------------------------------------
     10. CHECKOUT
  --------------------------------------------------- */
  el.checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    closeAllDrawers();
    el.checkoutForm.hidden = false;
    el.checkoutSuccess.hidden = true;
    renderCartDrawer();
    openModal(el.checkoutModal);
  });
  el.checkoutClose.addEventListener("click", () => closeModal(el.checkoutModal));

  el.checkoutFormEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const orderNo = `GA-${Math.floor(10000 + Math.random() * 89999)}`;
    el.orderNumber.textContent = `Order ${orderNo}`;
    el.checkoutForm.hidden = true;
    el.checkoutSuccess.hidden = false;
    cart = [];
    persistCart();
    updateCounts();
    renderCartDrawer();
    renderGrid();
  });

  el.continueShoppingBtn.addEventListener("click", () => {
    closeModal(el.checkoutModal);
    el.checkoutFormEl.reset();
  });

  /* ---------------------------------------------------
     11. Hero stamp micro-interaction
  --------------------------------------------------- */
  const heroStamp = document.getElementById("heroStamp");
  if (heroStamp) {
    document.querySelector(".hang-tag--hero")?.addEventListener("click", () => {
      heroStamp.style.transform = "rotate(-6deg) scale(1.15)";
      setTimeout(() => (heroStamp.style.transform = "rotate(-6deg) scale(1)"), 200);
    });
  }

  /* ---------------------------------------------------
     12. Mobile nav
  --------------------------------------------------- */
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("navLinks");
  burger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    burger.innerHTML = `<i class="fa-solid fa-${open ? "xmark" : "bars"}"></i>`;
  });
  navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    burger.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }));

  /* ---------------------------------------------------
     13. Newsletter (front-end demo)
  --------------------------------------------------- */
  document.getElementById("newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletterEmail").value;
    document.getElementById("newsletterNote").textContent = `You're on the list — restock notes will land in ${email}.`;
    e.target.reset();
  });

  /* ---------------------------------------------------
     14. Init
  --------------------------------------------------- */
  document.getElementById("year").textContent = new Date().getFullYear();
  renderGrid();
  renderCartDrawer();
  renderWishlistDrawer();
  updateCounts();
})();
