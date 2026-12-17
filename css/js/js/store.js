const API_URL = "https://fakestoreapi.com";

const productsContainer = document.getElementById("products-container");
const skeletonContainer = document.getElementById("skeleton-container");
const resultsStatus = document.getElementById("results-status");
const categoryFilter = document.getElementById("category-filter");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const pagination = document.getElementById("pagination");
const emptyState = document.getElementById("empty-state");
const errorState = document.getElementById("error-state");

const productDialog = document.getElementById("product-dialog");
const productDetails = document.getElementById("product-details");
const cartDialog = document.getElementById("cart-dialog");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

let products = [];
let currentPage = 1;
const productsPerPage = 8;
let searchTerm = "";
let selectedCategory = "all";
let sortOrder = "default";

let cart = JSON.parse(localStorage.getItem("novasoft-cart") || "[]");

const money = value => `$${Number(value).toFixed(2)}`;

function saveCart() {
  localStorage.setItem("novasoft-cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function showLoading(show) {
  skeletonContainer.hidden = !show;
  productsContainer.hidden = show;
  resultsStatus.textContent = show ? "Loading products..." : "";
}

async function loadStore() {
  showLoading(true);
  errorState.hidden = true;
  emptyState.hidden = true;

  try {
    const [productsResponse, categoriesResponse] = await Promise.all([
      fetch(`${API_URL}/products`),
      fetch(`${API_URL}/products/categories`)
    ]);

    if (!productsResponse.ok || !categoriesResponse.ok) {
      throw new Error("Could not load store data");
    }

    products = await productsResponse.json();
    const categories = await categoriesResponse.json();

    categoryFilter.innerHTML = '<option value="all">All categories</option>';

    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      categoryFilter.appendChild(option);
    });

    showLoading(false);
    renderProducts();
  } catch (error) {
    console.error("[store] loading failed:", error);
    showLoading(false);
    productsContainer.hidden = true;
    errorState.hidden = false;
    resultsStatus.textContent = "Unable to load products.";
  }
}

function getFilteredProducts() {
  let result = [...products];

  if (selectedCategory !== "all") {
    result = result.filter(product => product.category === selectedCategory);
  }

  if (searchTerm) {
    result = result.filter(product =>
      `${product.title} ${product.description} ${product.category}`
        .toLowerCase()
        .includes(searchTerm)
    );
  }

  if (sortOrder === "asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortOrder === "desc") {
    result.sort((a, b) => b.price - a.price);
  }

  return result;
}

function renderProducts() {
  const filtered = getFilteredProducts();
  const totalPages = Math.ceil(filtered.length / productsPerPage);

  if (currentPage > totalPages && totalPages > 0) {
    currentPage = totalPages;
  }

  const start = (currentPage - 1) * productsPerPage;
  const pageProducts = filtered.slice(start, start + productsPerPage);

  productsContainer.innerHTML = "";
  emptyState.hidden = filtered.length !== 0;
  pagination.innerHTML = "";

  if (filtered.length === 0) {
    resultsStatus.textContent = "No matching products.";
    return;
  }

  resultsStatus.textContent =
    `Showing ${start + 1}–${Math.min(start + productsPerPage, filtered.length)} of ${filtered.length} products`;

  pageProducts.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.title;
    image.loading = "lazy";

    const title = document.createElement("h3");
    title.textContent = product.title;

    const price = document.createElement("p");
    price.textContent = money(product.price);

    const category = document.createElement("p");
    category.textContent = product.category;

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.textContent = "View details";
    detailsButton.addEventListener("click", () => openProductDetails(product));

    card.append(image, title, price, category, detailsButton);
    productsContainer.appendChild(card);
  });

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  pagination.innerHTML = "";

  function addButton(label, page, disabled = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.disabled = disabled;
    button.addEventListener("click", () => {
      currentPage = page;
      renderProducts();
    });
    pagination.appendChild(button);
  }

  addButton("Previous", currentPage - 1, currentPage === 1);

  for (let page = 1; page <= totalPages; page++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = page;
    button.setAttribute("aria-current", page === currentPage ? "page" : "false");
    button.addEventListener("click", () => {
      currentPage = page;
      renderProducts();
    });
    pagination.appendChild(button);
  }

  addButton("Next", currentPage + 1, currentPage === totalPages);
}

function openProductDetails(product) {
  productDetails.innerHTML = "";

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.title;

  const title = document.createElement("h2");
  title.id = "detail-title";
  title.textContent = product.title;

  const price = document.createElement("p");
  price.textContent = money(product.price);

  const category = document.createElement("p");
  category.textContent = `Category: ${product.category}`;

  const description = document.createElement("p");
  description.textContent = product.description;

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.textContent = "Add to cart";
  addButton.addEventListener("click", () => {
    addToCart(product);
    addButton.textContent = "Added!";
    setTimeout(() => {
      addButton.textContent = "Add to cart";
    }, 1200);
  });

  productDetails.append(image, title, price, category, description, addButton);
  productDialog.showModal();
}

function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }

  saveCart();
  console.log(`[cart] added product ${product.id}`);
}

function renderCart() {
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.textContent = "Your cart is empty.";
  }

  cart.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-item";

    const title = document.createElement("p");
    title.textContent = `${item.title} — ${money(item.price)}`;

    const quantity = document.createElement("p");
    quantity.textContent = `Quantity: ${item.quantity}`;

    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Decrease quantity of ${item.title}`);
    decrease.addEventListener("click", () => changeQuantity(item.id, -1));

    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Increase quantity of ${item.title}`);
    increase.addEventListener("click", () => changeQuantity(item.id, 1));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      cart = cart.filter(cartItem => cartItem.id !== item.id);
      saveCart();
      renderCart();
    });

    row.append(title, quantity, decrease, increase, remove);
    cartItems.appendChild(row);
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = `Total: ${money(total)}`;
}

function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === id);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  saveCart();
  renderCart();
}

let searchTimer;

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    searchTerm = searchInput.value.trim().toLowerCase();
    currentPage = 1;
    console.log(`[search] running for "${searchTerm}"`);
    renderProducts();
  }, 300);
});

categoryFilter.addEventListener("change", () => {
  selectedCategory = categoryFilter.value;
  currentPage = 1;
  console.log(`[filter] category = ${selectedCategory}`);
  renderProducts();
});

sortSelect.addEventListener("change", () => {
  sortOrder = sortSelect.value;
  currentPage = 1;
  renderProducts();
});

document.getElementById("clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "all";
  sortSelect.value = "default";
  searchTerm = "";
  selectedCategory = "all";
  sortOrder = "default";
  currentPage = 1;
  renderProducts();
});

document.getElementById("retry-button").addEventListener("click", loadStore);

document.getElementById("open-cart").addEventListener("click", () => {
  renderCart();
  cartDialog.showModal();
});

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    document.getElementById(button.dataset.close).close();
  });
});

[productDialog, cartDialog].forEach(dialog => {
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
});

const gridButton = document.getElementById("grid-view");
const listButton = document.getElementById("list-view");

function setView(view) {
  productsContainer.classList.toggle("list-view", view === "list");
  gridButton.setAttribute("aria-pressed", String(view === "grid"));
  listButton.setAttribute("aria-pressed", String(view === "list"));
  localStorage.setItem("novasoft-view", view);
}

gridButton.addEventListener("click", () => setView("grid"));
listButton.addEventListener("click", () => setView("list"));

const savedView = localStorage.getItem("novasoft-view");
setView(savedView === "list" ? "list" : "grid");

const themeButton = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
  localStorage.setItem("novasoft-theme", theme);
}

const savedTheme = localStorage.getItem("novasoft-theme");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

applyTheme(savedTheme || (systemDark ? "dark" : "light"));

themeButton.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme;
  applyTheme(current === "dark" ? "light" : "dark");
});

updateCartCount();
loadStore();
