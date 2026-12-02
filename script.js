// Ganti URL ini dengan URL Backend/Server perantara kamu (misalnya Node.js / PHP / Cloudflare Worker)
// yang sudah terhubung ke API DigiFlazz
const BACKEND_TOPUP_URL = "";

// Daftar produk contoh (sesuaikan buyer_sku_code dengan daftar harga di akun DigiFlazz kamu)
const FF_PRODUCTS = [
  { sku: "ff5", name: "5 Diamonds", price: 1200 },
  { sku: "ff12", name: "12 Diamonds", price: 2300 },
  { sku: "ff50", name: "50 Diamonds", price: 7800 },
  { sku: "ff70", name: "70 Diamonds", price: 10500 },
  { sku: "ff140", name: "140 Diamonds", price: 20500 },
  { sku: "ff355", name: "355 Diamonds", price: 50500 }
];

const openFfOrderBtn = document.getElementById("openFfOrder");
const orderPanel = document.getElementById("orderPanel");
const closeOrderBtn = document.getElementById("closeOrderBtn");
const playerIdInput = document.getElementById("playerId");
const nominalGrid = document.getElementById("nominalGrid");
const selectedItemNameEl = document.getElementById("selectedItemName");
const selectedSkuEl = document.getElementById("selectedSku");
const selectedPriceEl = document.getElementById("selectedPrice");
const submitOrderBtn = document.getElementById("submitOrderBtn");
const topupForm = document.getElementById("topupForm");
const orderResultEl = document.getElementById("orderResult");

let selectedProduct = null;

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

function renderNominals() {
  nominalGrid.innerHTML = "";

  FF_PRODUCTS.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nominal-item";
    btn.innerHTML = `
      <span class="nominal-name">${item.name}</span>
      <span class="nominal-price">${formatRupiah(item.price)}</span>
    `;

    btn.addEventListener("click", () => {
      document.querySelectorAll(".nominal-item").forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
      selectedProduct = item;
      selectedItemNameEl.textContent = item.name;
      selectedSkuEl.textContent = item.sku;
      selectedPriceEl.textContent = formatRupiah(item.price);
      validateForm();
    });

    nominalGrid.appendChild(btn);
  });
}

function validateForm() {
  const hasId = playerIdInput.value.trim().length >= 5;
  submitOrderBtn.disabled = !(hasId && selectedProduct);
}

openFfOrderBtn.addEventListener("click", () => {
  orderPanel.classList.remove("hidden");
  orderPanel.setAttribute("aria-hidden", "false");
  orderPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  playerIdInput.focus();
});

closeOrderBtn.addEventListener("click", () => {
  orderPanel.classList.add("hidden");
  orderPanel.setAttribute("aria-hidden", "true");
});

playerIdInput.addEventListener("input", validateForm);

topupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!selectedProduct) return;

  const customerNo = playerIdInput.value.trim();
  const refId = `FF-${Date.now()}`;

  orderResultEl.classList.remove("hidden", "error");
  orderResultEl.textContent = "Memproses pesanan...";
  submitOrderBtn.disabled = true;

  // Mode simulasi lokal jika BACKEND_TOPUP_URL belum diisi
  if (!BACKEND_TOPUP_URL) {
    setTimeout(() => {
      orderResultEl.textContent =
        `Simulasi Order Siap! ID: ${customerNo} | Item: ${selectedProduct.name} (${selectedProduct.sku}) | Ref: ${refId}. Hubungkan BACKEND_TOPUP_URL untuk menembak API DigiFlazz.`;
      submitOrderBtn.disabled = false;
    }, 500);
    return;
  }

  try {
    const response = await fetch(BACKEND_TOPUP_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        buyer_sku_code: selectedProduct.sku,
        customer_no: customerNo,
        ref_id: refId
      })
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Gagal memproses transaksi");
    }

    orderResultEl.textContent = `Status: ${result.status || "Diproses"} | Ref ID: ${refId}`;
  } catch (err) {
    orderResultEl.classList.add("error");
    orderResultEl.textContent = `Terjadi kesalahan: ${err.message}`;
  } finally {
    validateForm();
  }
});

renderNominals();
