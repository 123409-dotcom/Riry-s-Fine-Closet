/* ==========================================================================
    riry.js — behaviour for Riry's Fine Closet

    What this file does:
        1. CONFIG      : shop settings you are most likely to change
        2. PRODUCTS    : the list of items for sale (edit or add your own)
        3. STATE       : what the page remembers (filter, sort, saved items, bag)
        4. HELPERS     : money formatting, garment drawings, saving to the browser
        5. RENDERING   : builds the filter chips, product cards and bag
        6. ACTIONS     : add to bag, save, change quantity, checkout
        7. EVENTS      : connects buttons and inputs to the actions above
        8. START       : runs everything once the page loads
   ========================================================================== */

"use strict";

/* 1. CONFIG --------------------------------------------------------------- */
const CONFIG = {
  currency: "KSh",            // shown before every price
  whatsapp: "+254764517359",   // Riry's number: country code + number, no "+" or spaces
    shopName: "Riry's Fine Closet"
};

/* 2. PRODUCTS ------------------------------------------------------------- */
/* Each product needs: id (unique), name, category, price (a number), color,
    size and note. Optional: badge ("New", "Last one") shows on the card.
   Category must be one of: Dresses, Tops, Bottoms, Outerwear, Accessories. */
const PRODUCTS = [
    { id: 1,  name: "Tote Bags",    category: "Bags",     price: 680, image: "", size: "S to L",     note: "Mostly good for women", badge: "New" },
    { id: 2,  name: "Two piece",  category: "Troouser",     price: 700, color: "#9db4a0", size: "M to XL",    note: "They are soft" },
    { id: 3,  name: "Water Bottles",   category: "Bottles",        price: 750, color: "#e8b4bc", size: "S to L",     note: "Cna keep both hot and cold water" },
    { id: 4,  name: "Two piece Short",    category: "Short",        price: 680, color: "#5b1f3a", size: "XS to M",    note: "Stretchy cotton blend" },
    { id: 5,  name: "Ladies Slide", category: "Shoes",    price: 210, color: "#3d3a4b", size: "28 to 36",   note: "" },
    { id: 6,  name: "Shoes", category: "Shoes",     price: 700, color: "#b88a44", size: "S ",     note: "Moves well, lined", badge: "Last one" },
    { id: 7,  name: "leather bags",  category: "Bags",   price: 680, color: "#c19a6b", size:    "All types",     note: "Water-resistant, belted" },
    { id: 8,  name: "Dolly Shoes", category: "Shoes", price: 320, color: "#5f7a99", size: "S to XL",    note: "Heavy denim, brass buttons" },
    { id: 9,  name: "Leather tote",       category: "Accessories", price: 800, color: "#6b3a2a", size: "All sizes",   note: "Fits a 14-inch laptop" },
    { id: 10, name: "S",    category: "Bottles", price: 750,  color: "#d9808f", size: "All types",   note: "90 cm square, hand rolled edges", badge: "New" },
    { id: 10, name: "Stanley mags",    category: "Bottles", price: 750,  color: "#d9808f", size: "All types",   note: "90 cm square, hand rolled edges", badge: "New" }
    
    
    
];

const CATEGORIES = ["Dresses", "Tops", "Bottoms", "Outerwear", "Accessories"];

/* 3. STATE ---------------------------------------------------------------- */
const state = {
  category: "All",        // current filter
  sort: "featured",       // current sort
  savedOnly: false,       // show only saved pieces?
  saved: new Set(),       // ids of saved pieces
  bag: {}                 // { productId: quantity }
};

/* 4. HELPERS -------------------------------------------------------------- */
const $ = (selector) => document.querySelector(selector);

const money = (n) => `${CONFIG.currency} ${n.toLocaleString("en-US")}`;

const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

/* Simple garment drawings, so the shop works before you have real photos.
   Replace these with <img> tags once you add photos to an images/ folder. */
const SHAPES = {
    Bags:     '<path d="M38 18 L50 26 L62 18 L68 38 L60 46 L76 112 L24 112 L40 46 L32 38 Z"/>',
    Trouser:        '<path d="M32 22 L50 30 L68 22 L90 44 L78 54 L68 48 L68 108 L32 108 L32 48 L22 54 L10 44 Z"/>',
    Bottle:     '<path d="M30 20 H70 L78 112 H56 L50 52 L44 112 H22 Z"/>',
    Short:   '<path d="M30 20 L50 28 L70 20 L92 48 L82 60 L72 54 L72 112 L28 112 L28 54 L18 60 L8 48 Z"/><path d="M50 28 V112" stroke="rgba(0,0,0,.25)" stroke-width="1.5" fill="none"/>',
    Shoes: '<path d="M26 52 H74 L80 112 H20 Z"/><path d="M38 52 C38 24 62 24 62 52" stroke="currentColor" stroke-width="3" fill="none"/>'
};

function garmentSVG(product) {
    return `<svg viewBox="0 0 100 120" role="img" aria-label="${product.name}" style="color:${product.color}">
    <path d="M50 4 C56 4 58 11 52 14 L50 18" stroke="#b88a44" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <g fill="${product.color}">${SHAPES[product.category]}</g>
    </svg>`;
}

/* The browser can block storage (private mode, strict settings), so every
   read and write is wrapped in try/catch and the site still works without it. */
function load() {
    try {
    const saved = JSON.parse(localStorage.getItem("riry.saved") || "[]");
    const bag = JSON.parse(localStorage.getItem("riry.bag") || "{}");
    state.saved = new Set(saved);
    // Drop anything in the bag that is no longer in PRODUCTS
    Object.keys(bag).forEach((id) => { if (findProduct(Number(id))) state.bag[id] = bag[id]; });
  } catch (e) { /* start fresh */ }
}

function persist() {
    try {
    localStorage.setItem("riry.saved", JSON.stringify([...state.saved]));
    localStorage.setItem("riry.bag", JSON.stringify(state.bag));
  } catch (e) { /* ignore */ }
}

let toastTimer;
function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* 5. RENDERING ------------------------------------------------------------ */
function visibleProducts() {
    let list = PRODUCTS.filter((p) => state.category === "All" || p.category === state.category);
    if (state.savedOnly) list = list.filter((p) => state.saved.has(p.id));

    const sorters = {
    low:  (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name)
    };
    if (sorters[state.sort]) list = [...list].sort(sorters[state.sort]);
    return list;
}

function renderFilters() {
    const all = ["All", ...CATEGORIES];
    $("#filters").innerHTML = all.map((c) =>
    `<button class="chip" data-category="${c}" aria-pressed="${state.category === c}">${c}</button>`
    ).join("");

  // Keep the hanging tags in the hero in sync with the filter
    document.querySelectorAll(".tag").forEach((t) =>
    t.classList.toggle("active", t.dataset.category === state.category));
}

function renderGrid() {
    const list = visibleProducts();
    const grid = $("#grid");

    $("#resultNote").textContent =
    `${list.length} ${list.length === 1 ? "piece" : "pieces"}` +
    (state.category !== "All" ? ` in ${state.category}` : "") +
    (state.savedOnly ? ", saved only" : "");

    if (!list.length) {
    grid.innerHTML = `<div class="empty">
        <p>${state.savedOnly ? "You have not saved any pieces here yet. Tap the heart on a piece to save it." : "Nothing in this category right now."}</p>
    </div>`;
    return;
        }

    grid.innerHTML = list.map((p) => {
    const saved = state.saved.has(p.id);
    return `<article class="card">
        <div class="card-art">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        <button class="save" data-save="${p.id}" aria-pressed="${saved}" aria-label="${saved ? "Remove" : "Save"} ${p.name}">${saved ? "&#9829;" : "&#9825;"}</button>
        ${garmentSVG(p)}
        </div>
        <div class="card-body">
        <h3>${p.name}</h3>
        <p class="card-meta">${p.note}</p>
        <p class="card-meta">Size: ${p.size}</p>
        <p class="price">${money(p.price)}</p>
        <button class="btn" data-add="${p.id}">Add to bag</button>
        </div>
    </article>`;
    }).join("");
}

function renderBag() {
    const ids = Object.keys(state.bag);
    const count = ids.reduce((sum, id) => sum + state.bag[id], 0);
  const total = ids.reduce((sum, id) => sum + findProduct(Number(id)).price * state.bag[id], 0);

    $("#cartCount").textContent = count;
    $("#cartTotal").textContent = money(total);
    $("#checkout").disabled = count === 0;
    $("#clearCart").hidden = count === 0;

    $("#cartList").innerHTML = ids.length ? ids.map((id) => {
    const p = findProduct(Number(id));
    return `<li>
        <div class="cart-thumb">${garmentSVG(p)}</div>
        <div>
        <h3>${p.name}</h3>
        <p>${money(p.price)} &middot; ${p.size}</p>
        <div class="qty">
            <button data-dec="${p.id}" aria-label="One less ${p.name}">&minus;</button>
            <span>${state.bag[id]}</span>
            <button data-inc="${p.id}" aria-label="One more ${p.name}">+</button>
        </div>
        </div>
      <strong>${money(p.price * state.bag[id])}</strong>
    </li>`;
    }).join("") : `<li class="cart-empty">Your bag is empty. Add a piece from the closet.</li>`;

    $("#wishlistCount").textContent = state.saved.size;
}

/* 6. ACTIONS -------------------------------------------------------------- */
function addToBag(id) {
    state.bag[id] = (state.bag[id] || 0) + 1;
    persist(); renderBag();
    toast(`${findProduct(id).name} added to your bag`);
}

function changeQty(id, delta) {
    state.bag[id] = (state.bag[id] || 0) + delta;
    if (state.bag[id] <= 0) delete state.bag[id];
    persist(); renderBag();
}

function toggleSave(id) {
    const name = findProduct(id).name;
    if (state.saved.has(id)) { state.saved.delete(id); toast(`${name} removed from saved`); }
    else { state.saved.add(id); toast(`${name} saved`); }
    persist(); renderGrid(); renderBag();
}

function setCategory(category) {
  // Clicking the active category again clears the filter
    state.category = (state.category === category && category !== "All") ? "All" : category;
    renderFilters(); renderGrid();
}

/* Builds a WhatsApp message listing the bag and opens it in a new tab. */
function checkout() {
    const ids = Object.keys(state.bag);
    if (!ids.length) return;
    const lines = ids.map((id) => {
    const p = findProduct(Number(id));
    return `- ${p.name} (${p.size}) x${state.bag[id]}: ${money(p.price * state.bag[id])}`;
    });
  const total = ids.reduce((sum, id) => sum + findProduct(Number(id)).price * state.bag[id], 0);
    const text = `Hello Riry, I would like to order from ${CONFIG.shopName}:\n${lines.join("\n")}\nTotal: ${money(total)}`;
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}

/* Drawer open and close, with focus handling for keyboard users */
function openCart() {
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    $("#scrim").hidden = false;
    $("#cartOpen").setAttribute("aria-expanded", "true");
    $("#cartClose").focus();
}
function closeCart() {
    $("#cartDrawer").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    $("#scrim").hidden = true;
    $("#cartOpen").setAttribute("aria-expanded", "false");
    $("#cartOpen").focus();
}

/* 7. EVENTS --------------------------------------------------------------- */
function bindEvents() {
  // One listener on the grid handles every card button (event delegation)
    $("#grid").addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    const save = e.target.closest("[data-save]");
    if (add) addToBag(Number(add.dataset.add));
    if (save) toggleSave(Number(save.dataset.save));
    });

    $("#filters").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-category]");
    if (chip) setCategory(chip.dataset.category);
    });

  // Hanging tags in the hero: filter and scroll to the shop
    document.querySelectorAll(".tag").forEach((tag) =>
    tag.addEventListener("click", () => {
        setCategory(tag.dataset.category);
        ("#shop").scrollIntoView({ behavior: "smooth" });
    }));

    $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });

    $("#wishlistToggle").addEventListener("click", (e) => {
    state.savedOnly = !state.savedOnly;
    e.currentTarget.setAttribute("aria-pressed", state.savedOnly);
    renderGrid();
    $("#shop").scrollIntoView({ behavior: "smooth" });
    });

    $("#cartOpen").addEventListener("click", openCart);
    $("#cartClose").addEventListener("click", closeCart);
    $("#scrim").addEventListener("click", closeCart);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

    $("#cartList").addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    if (inc) changeQty(Number(inc.dataset.inc), 1);
    if (dec) changeQty(Number(dec.dataset.dec), -1);
    });

    $("#clearCart").addEventListener("click", () => { state.bag = {}; persist(); renderBag(); });
    $("#checkout").addEventListener("click", checkout);
}

/* 8. START ---------------------------------------------------------------- */
function init() {
    load();
    $("#year").textContent = new Date().getFullYear();
    $("#contactLink").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Hello Riry, I have a question about a piece.")}`;
    renderFilters();
    renderGrid();
    renderBag();
    bindEvents();
}

document.addEventListener("DOMContentLoaded", init);
