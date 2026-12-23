const whatsappNumber = "+20XXXXXXXXXX";
const whatsappMessage = "مرحباً، أود الاستفسار عن منتجات وطلبات الجملة.";

const grid = document.querySelector("#product-grid");
const flavorList = document.querySelector("#flavor-list");
const filters = document.querySelectorAll(".filter-button");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#site-nav");

function makeWhatsAppUrl() {
  return `https://wa.me/${whatsappNumber.replace(/^\+/, "")}?text=${encodeURIComponent(whatsappMessage)}`;
}

function renderProducts(products, filter = "all") {
  const visibleProducts = filter === "all"
    ? products
    : products.filter((product) => product.category === filter);

  if (!visibleProducts.length) {
    grid.innerHTML = '<p class="empty-message">لا توجد منتجات في هذا القسم حالياً.</p>';
    return;
  }

  grid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image" style="--product-bg: ${product.background}">
        <span class="product-illustration" aria-hidden="true">${product.illustration}</span>
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <span class="product-photo-placeholder">مساحة الصورة</span>
      </div>
      <div class="product-info">
        <div><h3>${product.name}</h3><p>${product.description}</p></div>
        <span class="product-category">${product.categoryLabel}</span>
      </div>
    </article>
  `).join("");
}

function renderFlavors(flavors) {
  flavorList.innerHTML = flavors.map((flavor) => `
    <li>
      <span class="flavor-item-name"><span class="flavor-dot" style="--flavor-color: ${flavor.color}"></span>${flavor.name}</span>
      <span class="flavor-description">${flavor.description}</span>
    </li>
  `).join("");
}

filters.forEach((button) => {
  button.addEventListener("click", () => {
    filters.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    if (window.factoryCatalog) renderProducts(window.factoryCatalog.products, button.dataset.filter);
  });
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "فتح القائمة" : "إغلاق القائمة");
  nav.classList.toggle("is-open", !isExpanded);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "فتح القائمة");
    nav.classList.remove("is-open");
  });
});

document.querySelectorAll("#wholesale-whatsapp, #contact-whatsapp, #floating-whatsapp")
  .forEach((link) => { link.href = makeWhatsAppUrl(); });
document.querySelector("#current-year").textContent = new Date().getFullYear();

fetch("./products.json")
  .then((response) => {
    if (!response.ok) throw new Error(`تعذّر تحميل المنتجات (${response.status})`);
    return response.json();
  })
  .then((catalog) => {
    if (!Array.isArray(catalog.products) || !Array.isArray(catalog.flavors)) {
      throw new Error("ملف المنتجات لا يحتوي على بيانات المنتجات والنكهات المطلوبة.");
    }
    window.factoryCatalog = catalog;
    renderProducts(catalog.products);
    renderFlavors(catalog.flavors);
  })
  .catch((error) => {
    console.error(error);
    grid.innerHTML = '<p class="empty-message">تعذّر تحميل المنتجات الآن. يرجى تحديث الصفحة أو مراجعة ملف المنتجات.</p>';
    flavorList.innerHTML = '<li class="empty-message">تعذّر تحميل النكهات الآن.</li>';
  });
