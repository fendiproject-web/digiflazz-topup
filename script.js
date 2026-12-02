// Contoh data katalog sesuai struktur kolom spreadsheet & tangkapan layar Digiflazz
const KATALOG_PRODUK = [
  {
    kode_produk: "FF12",
    brand: "FREE FIRE",
    nama_produk: "Free Fire 12 Diamond",
    nama_seller: "Nekomon Topup",
    harga_awal: 1591,
    harga_jual: 2500,
    status: true
  },
  {
    kode_produk: "FF50",
    brand: "FREE FIRE",
    nama_produk: "Free Fire 50 Diamond",
    nama_seller: "Serisana Payment",
    harga_awal: 4840,
    harga_jual: 6500,
    status: true
  },
  {
    kode_produk: "FF70",
    brand: "FREE FIRE",
    nama_produk: "Free Fire 70 Diamond",
    nama_seller: "Serisana Payment",
    harga_awal: 7000,
    harga_jual: 9000,
    status: true
  },
  {
    kode_produk: "FF100",
    brand: "FREE FIRE",
    nama_produk: "Free Fire 100 Diamond",
    nama_seller: "Serisana Payment",
    harga_awal: 10000,
    harga_jual: 12500,
    status: true
  },
  {
    kode_produk: "FF140",
    brand: "FREE FIRE",
    nama_produk: "Free Fire 140 Diamond",
    nama_seller: "Serisana Payment",
    harga_awal: 13940,
    harga_jual: 16500,
    status: true
  },
  {
    kode_produk: "FF355",
    brand: "FREE FIRE",
    nama_produk: "Free Fire 355 Diamond",
    nama_seller: "Serisana Payment",
    harga_awal: 33500,
    harga_jual: 37500,
    status: true
  }
];

let selectedProduct = null;

const gameSelect = document.getElementById("gameSelect");
const userIdInput = document.getElementById("userIdInput");
const productGrid = document.getElementById("productGrid");
const sumGame = document.getElementById("sumGame");
const sumUserId = document.getElementById("sumUserId");
const sumProduct = document.getElementById("sumProduct");
const sumSku = document.getElementById("sumSku");
const sumPrice = document.getElementById("sumPrice");
const orderBtn = document.getElementById("orderBtn");
const orderResult = document.getElementById("orderResult");

function formatRupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

function renderProducts() {
  const activeBrand = gameSelect.value;
  const filtered = KATALOG_PRODUK.filter((item) => item.brand === activeBrand);

  productGrid.innerHTML = "";

  filtered.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "product-item";
    btn.disabled = !item.status;

    if (selectedProduct && selectedProduct.kode_produk === item.kode_produk) {
      btn.classList.add("active");
    }

    btn.innerHTML = `
      <div>
        <div class="product-name">${item.nama_produk}</div>
        <div class="product-meta">SKU: ${item.kode_produk} • ${item.status ? "Tersedia" : "Gangguan"}</div>
      </div>
      <div class="product-price">${formatRupiah(item.harga_jual)}</div>
    `;

    btn.addEventListener("click", () => {
      selectedProduct = item;
      renderProducts();
      updateSummary();
    });

    productGrid.appendChild(btn);
  });
}

function updateSummary() {
  sumGame.textContent = gameSelect.value;
  sumUserId.textContent = userIdInput.value.trim() || "-";

  if (selectedProduct) {
    sumProduct.textContent = selectedProduct.nama_produk;
    sumSku.textContent = selectedProduct.kode_produk;
    sumPrice.textContent = formatRupiah(selectedProduct.harga_jual);
  } else {
    sumProduct.textContent = "Belum dipilih";
    sumSku.textContent = "-";
    sumPrice.textContent = "Rp 0";
  }
}

userIdInput.addEventListener("input", updateSummary);
gameSelect.addEventListener("change", () => {
  selectedProduct = null;
  renderProducts();
  updateSummary();
});

orderBtn.addEventListener("click", () => {
  const userId = userIdInput.value.trim();

  if (!userId) {
    showResult("Masukkan User ID terlebih dahulu.", true);
    return;
  }

  if (!selectedProduct) {
    showResult("Pilih nominal diamond terlebih dahulu.", true);
    return;
  }

  const laba = selectedProduct.harga_jual - selectedProduct.harga_awal;

  // Payload contoh yang nantinya dikirim backend ke Digiflazz
  const payloadSimulasi = {
    buyer_sku_code: selectedProduct.kode_produk,
    customer_no: userId,
    ref_id: "TRX-" + Date.now()
  };

  showResult(
    `<strong>Simulasi Order Siap!</strong><br>
     Tujuan: <b>${userId}</b> | Item: <b>${selectedProduct.nama_produk}</b> (${selectedProduct.kode_produk})<br>
     Harga Jual: <b>${formatRupiah(selectedProduct.harga_jual)}</b> | Modal: ${formatRupiah(selectedProduct.harga_awal)} | Estimasi Laba: <b>${formatRupiah(laba)}</b><br>
     Data kirim ke backend: <code>${JSON.stringify(payloadSimulasi)}</code>`,
    false
  );
});

function showResult(html, isError) {
  orderResult.innerHTML = html;
  orderResult.classList.remove("hidden", "error");
  if (isError) {
    orderResult.classList.add("error");
  }
}

renderProducts();
updateSummary();
