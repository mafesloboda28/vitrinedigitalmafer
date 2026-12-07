// ================= CONFIGURAÇÃO DO WHATSAPP DA LOJA =================
// Substitua pelo número real da Dona Marta (DDI + DDD + Número, apenas dígitos)
const WHATSAPP_NUMBER = "5511999999999";

// ================= TABELA DE PREÇOS PARA CÁLCULO DO CARRINHO =================
const products = [
  { id: 1, name: "Cento de Brigadeiro Gourmet", price: 135.00 },
  { id: 2, name: "Bolo de Pote Ninho com Morango", price: 14.00 },
  { id: 3, name: "Pudim de Leite Condensado", price: 65.00 },
  { id: 4, name: "Cento de Coxinha de Frango", price: 95.00 },
  { id: 5, name: "Cento de Salgados Variados", price: 98.00 },
  { id: 6, name: "Empadinha Artesanal de Palmito", price: 45.00 },
  { id: 7, name: "Kit Festa Prática Completo", price: 260.00 },
  { id: 8, name: "Kit Café da Tarde Especial", price: 89.00 }
];

// ================= ESTADO DA APLICAÇÃO =================
let cart = [];

// ================= ELEMENTOS DO DOM =================
const filterButtons = document.querySelectorAll(".filter-btn");
const productItems = document.querySelectorAll(".product-item");
const cartBadge = document.getElementById("cartBadge");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartTotalEl = document.getElementById("cartTotal");
const sendWhatsappBtn = document.getElementById("sendWhatsappBtn");
const toastEl = document.getElementById("addedToast");
const toastMessageEl = document.getElementById("toastMessage");

// ================= FORMATAÇÃO DE MOEDA =================
function formatBRL(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// ================= FILTRO DE CATEGORIAS =================
function filterProducts(category = "todos") {
  productItems.forEach((item) => {
    const matches = category === "todos" || item.dataset.category === category;
    item.style.display = matches ? "block" : "none";
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filterProducts(btn.dataset.category);
  });
});

// Links do menu superior que já filtram o cardápio
document.querySelectorAll("[data-filter-link]").forEach((link) => {
  link.addEventListener("click", () => {
    const targetCategory = link.dataset.filterLink;
    const targetBtn = document.querySelector(`.filter-btn[data-category="${targetCategory}"]`);
    if (targetBtn) targetBtn.click();
  });
});

// ================= GERENCIAMENTO DO CARRINHO =================
function addToCart(productId, qty = 1) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += qty;
  } else {
    cart.push({ ...product, quantity: qty });
  }

  updateCartUI();

  if (toastEl && typeof bootstrap !== "undefined") {
    toastMessageEl.textContent = `"${product.name}" adicionado ao pedido!`;
    const bsToast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2000 });
    bsToast.show();
  }
}

function changeQuantity(productId, delta) {
  const itemIndex = cart.findIndex((item) => item.id === productId);
  if (itemIndex === -1) return;

  cart[itemIndex].quantity += delta;
  if (cart[itemIndex].quantity <= 0) {
    cart.splice(itemIndex, 1);
  }
  updateCartUI();
}

function updateCartUI() {
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalValue = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  cartBadge.textContent = totalItems;
  cartTotalEl.textContent = formatBRL(totalValue);
  sendWhatsappBtn.disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="text-center py-5 text-muted-custom">
        <i class="bi bi-bag-x fs-1 d-block mb-2"></i>
        <p class="mb-0">Sua sacola está vazia.</p>
        <small>Adicione doces, salgados ou kits do cardápio!</small>
      </div>
    `;
    return;
  }

  cartItemsContainer.innerHTML = cart.map((item) => `
    <div class="cart-item-row mb-2 d-flex justify-content-between align-items-center gap-2">
      <div>
        <strong class="d-block small">${item.name}</strong>
        <small class="text-muted-custom">${formatBRL(item.price)} cada</small>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button type="button" class="btn btn-sm btn-outline-secondary px-2 py-0" onclick="changeQuantity(${item.id}, -1)">-</button>
        <span class="fw-bold small">${item.quantity}</span>
        <button type="button" class="btn btn-sm btn-outline-secondary px-2 py-0" onclick="changeQuantity(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

// ================= INTEGRAÇÃO COM WHATSAPP =================
sendWhatsappBtn.addEventListener("click", () => {
  if (cart.length === 0) return;

  const customerName = document.getElementById("customerName").value.trim();
  const orderNotes = document.getElementById("orderNotes").value.trim();
  const totalValue = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  let message = `Olá, Dona Marta! Gostaria de fazer uma pré-encomenda pelo site:\n\n`;
  if (customerName) {
    message += `*Cliente:* ${customerName}\n\n`;
  }

  message += `*Itens do Pedido:*\n`;
  cart.forEach((item) => {
    const subtotal = formatBRL(item.price * item.quantity);
    message += `• ${item.quantity}x ${item.name} (${subtotal})\n`;
  });

  message += `\n*Total Estimado:* ${formatBRL(totalValue)}\n`;

  if (orderNotes) {
    message += `*Observações / Data:* ${orderNotes}\n`;
  }

  message += `\nAguardo confirmação de disponibilidade e taxa de entrega!`;

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

// ================= CALCULADORA DE FESTA =================
const guestCountInput = document.getElementById("guestCount");
const calcSalgadosEl = document.getElementById("calcSalgados");
const calcDocesEl = document.getElementById("calcDoces");
const calcCentosSalgadosEl = document.getElementById("calcCentosSalgados");
const calcCentosDocesEl = document.getElementById("calcCentosDoces");
const addSuggestedBtn = document.getElementById("addSuggestedBtn");

function updatePartyCalculator() {
  const guests = Math.max(1, parseInt(guestCountInput.value, 10) || 0);
  const salgados = guests * 10;
  const doces = guests * 5;
  const centosSalgados = Math.ceil(salgados / 100);
  const centosDoces = Math.ceil(doces / 100);

  calcSalgadosEl.textContent = `${salgados} un.`;
  calcDocesEl.textContent = `${doces} un.`;
  calcCentosSalgadosEl.textContent = `(${centosSalgados} ${centosSalgados === 1 ? "cento" : "centos"})`;
  calcCentosDocesEl.textContent = `(${centosDoces} ${centosDoces === 1 ? "cento" : "centos"})`;

  return { centosSalgados, centosDoces };
}

guestCountInput.addEventListener("input", updatePartyCalculator);

addSuggestedBtn.addEventListener("click", () => {
  const { centosSalgados, centosDoces } = updatePartyCalculator();
  addToCart(5, centosSalgados);
  addToCart(1, centosDoces);
});

// ================= MODO ESCURO / CLARO =================
const themeToggleBtn = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const htmlEl = document.documentElement;

function applyTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
  localStorage.setItem("sabores_marta_theme", theme);
  themeIcon.className = theme === "dark" ? "bi bi-sun-fill" : "bi bi-moon-stars-fill";
}

const savedTheme = localStorage.getItem("sabores_marta_theme") || "light";
applyTheme(savedTheme);

themeToggleBtn.addEventListener("click", () => {
  const nextTheme = htmlEl.getAttribute("data-theme") === "light" ? "dark" : "light";
  applyTheme(nextTheme);
});

// ================= INICIALIZAÇÃO =================
updateCartUI();
updatePartyCalculator();