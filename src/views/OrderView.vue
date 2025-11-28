<template>
  <div>
    <MyNavbar />
    <div class="page-container">
      <div class="page-header">
        <h1><i class="fas fa-shopping-cart"></i> Pemesanan Bahan Ajar</h1>
        <p>Pilih dan pesan bahan ajar yang Anda butuhkan</p>
      </div>

      <div class="order-layout">
        <div class="order-main">
          <div class="filter-section">
            <div class="filter-group">
              <label><i class="fas fa-filter"></i> Filter</label>
              <select v-model="selectedUpbjj" class="filter-select">
                <option value="">Semua UPBJJ</option>
                <option v-for="upbjj in upbjjList" :key="upbjj" :value="upbjj">
                  {{ upbjj }}
                </option>
              </select>
            </div>

            <div class="filter-group">
              <label><i class="fas fa-tags"></i> Kategori</label>
              <select v-model="selectedKategori" class="filter-select">
                <option value="">Semua Kategori</option>
                <option v-for="kategori in kategoriListFiltered" :key="kategori" :value="kategori">
                  {{ kategori }}
                </option>
              </select>
            </div>

            <div class="filter-group">
              <label><i class="fas fa-sort"></i> Urutkan</label>
              <select v-model="sortBy" class="filter-select">
                <option value="">Urutkan</option>
                <option value="judul">Judul A-Z</option>
                <option value="harga">Harga Terendah</option>
                <option value="qty">Stok Terbanyak</option>
              </select>
            </div>

            <div class="filter-group filter-button-group">
              <label style="opacity: 0; pointer-events: none;"><i class="fas fa-redo"></i> Reset</label>
              <button @click="resetFilter" class="btn btn-outline filter-reset-btn">
                <i class="fas fa-redo"></i> Reset
              </button>
            </div>
          </div>

          <div class="materials-grid">
            <div
              v-for="item in filteredData"
              :key="item.kode"
              class="material-card"
              :class="{ 'out-of-stock': item.qty === 0 }"
            >
              <div class="material-header">
                <span class="material-code">{{ item.kode }}</span>
                <span :class="['status-badge', getStatusClass(item)]">
                  {{ getStatusText(item) }}
                </span>
              </div>

              <div class="material-body">
                <h3>{{ item.judul }}</h3>
                <div class="material-info">
                  <span><i class="fas fa-tag"></i> {{ item.kategori }}</span>
                  <span><i class="fas fa-map-marker-alt"></i> {{ item.upbjj }}</span>
                  <span><i class="fas fa-box"></i> Rak: {{ item.lokasiRak }}</span>
                </div>
                <div class="material-stock">
                  <i class="fas fa-cubes"></i>
                  Stok: <strong>{{ item.qty }}</strong> unit
                </div>
                <div class="material-price">
                  <span class="price-label">Harga</span>
                  <span class="price-value">Rp {{ formatCurrency(item.harga) }}</span>
                </div>
              </div>

              <div class="material-footer">
                <div class="quantity-control" v-if="item.qty > 0">
                  <button @click="decreaseQuantity(item)" class="qty-btn" :disabled="getCartQuantity(item) === 0">
                    <i class="fas fa-minus"></i>
                  </button>
                  <span class="qty-display">{{ getCartQuantity(item) }}</span>
                  <button @click="increaseQuantity(item)" class="qty-btn" :disabled="getCartQuantity(item) >= item.qty">
                    <i class="fas fa-plus"></i>
                  </button>
                </div>
                <button
                  v-if="item.qty > 0"
                  @click="addToCart(item)"
                  class="btn btn-primary add-cart-btn"
                >
                  <i class="fas fa-cart-plus"></i> Tambah
                </button>
                <button v-else class="btn btn-danger" disabled>
                  <i class="fas fa-times"></i> Stok Habis
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="cart-sidebar">
          <div class="cart-header">
            <h2><i class="fas fa-shopping-bag"></i> Keranjang</h2>
            <span class="cart-count">{{ cartItems.length }} item</span>
          </div>

          <div class="cart-body" v-if="cartItems.length > 0">
            <div v-for="(item, index) in cartItems" :key="index" class="cart-item">
              <div class="cart-item-info">
                <h4>{{ item.judul }}</h4>
                <p class="cart-item-code">{{ item.kode }}</p>
                <p class="cart-item-price">Rp {{ formatCurrency(item.harga) }} x {{ item.quantity }}</p>
              </div>
              <div class="cart-item-actions">
                <button @click="removeFromCart(index)" class="btn-remove">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>

          <div class="cart-empty" v-else>
            <i class="fas fa-shopping-bag"></i>
            <p>Keranjang kosong</p>
          </div>

          <div class="cart-footer" v-if="cartItems.length > 0">
            <div class="cart-total">
              <div class="total-row">
                <span>Subtotal</span>
                <span>Rp {{ formatCurrency(subtotal) }}</span>
              </div>
              <div class="total-row total-final">
                <span><strong>Total</strong></span>
                <span><strong>Rp {{ formatCurrency(subtotal) }}</strong></span>
              </div>
            </div>
            <button @click="checkout" class="btn btn-primary checkout-btn">
              <i class="fas fa-check"></i> Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import Swal from "sweetalert2";
import MyNavbar from "../components/MyNavbar.vue";
import { getAllData, getStok, reduceStok, generateNomorDO, addTracking, initializeData } from "../utils/dataManager";

// Initialize data
initializeData();
const dataBahanAjar = getAllData();

const upbjjList = ref(dataBahanAjar.upbjjList || []);
const kategoriList = ref(dataBahanAjar.kategoriList || []);
const stok = ref([...getStok()]);

const selectedUpbjj = ref("");
const selectedKategori = ref("");
const sortBy = ref("");
const cartItems = ref([]);

const kategoriListFiltered = computed(() => {
  // Jika UPBJJ dipilih, tampilkan kategori dari UPBJJ tersebut
  if (selectedUpbjj.value) {
    const filtered = stok.value
      .filter((i) => i.upbjj === selectedUpbjj.value)
      .map((i) => i.kategori);
    return [...new Set(filtered)];
  }
  // Jika tidak ada UPBJJ yang dipilih, tampilkan semua kategori yang tersedia
  const allCategories = stok.value.map((i) => i.kategori);
  return [...new Set(allCategories)];
});

const filteredData = computed(() => {
  let data = [...stok.value];

  if (selectedUpbjj.value) {
    data = data.filter((i) => i.upbjj === selectedUpbjj.value);
  }

  if (selectedKategori.value) {
    data = data.filter((i) => i.kategori === selectedKategori.value);
  }

  if (sortBy.value === "judul") {
    data.sort((a, b) => a.judul.localeCompare(b.judul));
  } else if (sortBy.value === "harga") {
    data.sort((a, b) => a.harga - b.harga);
  } else if (sortBy.value === "qty") {
    data.sort((a, b) => b.qty - a.qty);
  }

  return data;
});

const subtotal = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.harga * item.quantity, 0);
});

const getStatusText = (item) => {
  if (item.qty === 0) return "Habis";
  if (item.qty < item.safety) return "Menipis";
  return "Tersedia";
};

const getStatusClass = (item) => {
  if (item.qty === 0) return "badge-danger";
  if (item.qty < item.safety) return "badge-warning";
  return "badge-success";
};

const getCartQuantity = (item) => {
  const cartItem = cartItems.value.find((ci) => ci.kode === item.kode);
  return cartItem ? cartItem.quantity : 0;
};

const increaseQuantity = (item) => {
  const cartItem = cartItems.value.find((ci) => ci.kode === item.kode);
  if (cartItem) {
    if (cartItem.quantity < item.qty) {
      cartItem.quantity++;
    }
  }
};

const decreaseQuantity = (item) => {
  const cartItem = cartItems.value.find((ci) => ci.kode === item.kode);
  if (cartItem && cartItem.quantity > 0) {
    cartItem.quantity--;
    if (cartItem.quantity === 0) {
      removeFromCart(cartItems.value.indexOf(cartItem));
    }
  }
};

const addToCart = (item) => {
  const existingItem = cartItems.value.find((ci) => ci.kode === item.kode);
  
  if (existingItem) {
    if (existingItem.quantity < item.qty) {
      existingItem.quantity++;
      Swal.fire({
        icon: "success",
        title: "Ditambahkan",
        text: `${item.judul} ditambahkan ke keranjang`,
        timer: 1500,
        showConfirmButton: false,
      });
    } else {
      Swal.fire({
        icon: "warning",
        title: "Stok Tidak Cukup",
        text: "Jumlah yang dipesan melebihi stok tersedia",
      });
    }
  } else {
    cartItems.value.push({
      ...item,
      quantity: 1,
    });
    Swal.fire({
      icon: "success",
      title: "Ditambahkan",
      text: `${item.judul} ditambahkan ke keranjang`,
      timer: 1500,
      showConfirmButton: false,
    });
  }
};

const removeFromCart = (index) => {
  cartItems.value.splice(index, 1);
};

const resetFilter = () => {
  selectedUpbjj.value = "";
  selectedKategori.value = "";
  sortBy.value = "";
};

const checkout = async () => {
  if (cartItems.value.length === 0) {
    Swal.fire({
      icon: "warning",
      title: "Keranjang Kosong",
      text: "Tambahkan item ke keranjang terlebih dahulu",
    });
    return;
  }

  // Validasi stok sebelum checkout
  for (const item of cartItems.value) {
    const stockItem = stok.value.find((s) => s.kode === item.kode);
    if (!stockItem || stockItem.qty < item.quantity) {
      Swal.fire({
        icon: "error",
        title: "Stok Tidak Cukup",
        text: `Stok ${item.judul} tidak mencukupi. Stok tersedia: ${stockItem?.qty || 0} unit`,
      });
      return;
    }
  }

  const { value: formData } = await Swal.fire({
    title: "Informasi Pengiriman",
    width: 600,
    html: `
      <div style="text-align: left; margin-bottom: 24px; padding: 16px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #1b6dc1;">
        <p style="margin: 0; color: #6b7280; font-size: 14px;">Total Pesanan: <strong style="color: #1b6dc1; font-size: 18px;">Rp ${formatCurrency(subtotal.value)}</strong></p>
      </div>
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">NIM <span style="color: #ef4444;">*</span></label>
        <input id="nim" class="swal2-input" placeholder="Masukkan NIM" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Nama Lengkap <span style="color: #ef4444;">*</span></label>
        <input id="nama" class="swal2-input" placeholder="Masukkan Nama Lengkap" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Alamat Lengkap <span style="color: #ef4444;">*</span></label>
        <input id="alamat" class="swal2-input" placeholder="Masukkan Alamat Lengkap" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">No. Telepon <span style="color: #ef4444;">*</span></label>
        <input id="telepon" class="swal2-input" placeholder="Masukkan No. Telepon" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 8px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Ekspedisi <span style="color: #ef4444;">*</span></label>
        <select id="ekspedisi" class="swal2-select" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; background-color: white;">
          <option value="">Pilih Ekspedisi</option>
          <option value="Reguler (3-5 hari)">Reguler (3-5 hari)</option>
          <option value="Ekspres (1-2 hari)">Ekspres (1-2 hari)</option>
        </select>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: "Pesan Sekarang",
    cancelButtonText: "Batal",
    confirmButtonColor: "#1b6dc1",
    cancelButtonColor: "#6b7280",
    customClass: {
      popup: 'swal2-popup-custom',
      htmlContainer: 'swal2-html-container-custom'
    },
    didOpen: () => {
      // Add focus styles
      const inputs = document.querySelectorAll('.swal2-input, .swal2-select');
      inputs.forEach(input => {
        input.addEventListener('focus', function() {
          this.style.borderColor = '#1b6dc1';
          this.style.boxShadow = '0 0 0 3px rgba(27, 109, 193, 0.1)';
        });
        input.addEventListener('blur', function() {
          this.style.borderColor = '#e5e7eb';
          this.style.boxShadow = 'none';
        });
      });
    },
    preConfirm: () => {
      const nim = document.getElementById("nim").value.trim();
      const nama = document.getElementById("nama").value.trim();
      const alamat = document.getElementById("alamat").value.trim();
      const telepon = document.getElementById("telepon").value.trim();
      const ekspedisi = document.getElementById("ekspedisi").value;

      if (!nim || !nama || !alamat || !telepon || !ekspedisi) {
        Swal.showValidationMessage('Semua field wajib diisi!');
        return false;
      }

      return {
        nim,
        nama,
        alamat,
        telepon,
        ekspedisi,
      };
    },
  });

  if (formData) {
    try {
      // Generate nomor DO
      const nomorDO = generateNomorDO();
      
      // Kurangi stok untuk setiap item di cart
      const itemsDetail = [];
      for (const item of cartItems.value) {
        const result = reduceStok(item.kode, item.quantity);
        if (!result.success) {
          Swal.fire({
            icon: "error",
            title: "Gagal Checkout",
            text: result.message || "Terjadi kesalahan saat mengurangi stok",
          });
          return;
        }
        
        // Update stok di state lokal
        const stockIndex = stok.value.findIndex((s) => s.kode === item.kode);
        if (stockIndex !== -1) {
          stok.value[stockIndex].qty -= item.quantity;
        }
        
        itemsDetail.push({
          kode: item.kode,
          judul: item.judul,
          quantity: item.quantity,
          harga: item.harga,
        });
      }

      // Buat data tracking
      const trackingData = {
        nim: formData.nim,
        nama: formData.nama,
        alamat: formData.alamat,
        telepon: formData.telepon,
        status: "Dalam Proses",
        ekspedisi: formData.ekspedisi,
        tanggalKirim: new Date().toISOString().split("T")[0],
        items: itemsDetail, // Simpan detail items yang dipesan
        total: subtotal.value,
        perjalanan: [
          {
            waktu: new Date().toLocaleString("id-ID"),
            keterangan: "Pesanan dibuat dan sedang diproses",
          },
        ],
      };

      // Simpan tracking
      addTracking(nomorDO, trackingData);

      Swal.fire({
        icon: "success",
        title: "Pesanan Berhasil!",
        html: `
          <p>Terima kasih atas pesanan Anda</p>
          <p><strong>Nomor DO: ${nomorDO}</strong></p>
          <p><strong>Total: Rp ${formatCurrency(subtotal.value)}</strong></p>
          <p>Pesanan akan segera diproses dan dapat dilacak di halaman Tracking</p>
        `,
        confirmButtonText: "OK",
      }).then(() => {
        cartItems.value = [];
      });
    } catch (error) {
      console.error("Error during checkout:", error);
      Swal.fire({
        icon: "error",
        title: "Terjadi Kesalahan",
        text: "Gagal memproses checkout. Silakan coba lagi.",
      });
    }
  }
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("id-ID").format(value);
};

// Reload stok dari localStorage saat component mount
onMounted(() => {
  stok.value = [...getStok()];
});
</script>

<style scoped>
.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 36px;
  background: linear-gradient(135deg, var(--primary-color), #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}

.page-header p {
  color: var(--text-secondary);
  font-size: 16px;
}

.order-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 30px;
}

.filter-section {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
  flex-wrap: wrap;
  align-items: flex-end;
}

.filter-section .filter-group {
  display: flex;
  flex-direction: column;
}

.filter-group {
  flex: 1;
  min-width: 150px;
}

.filter-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--text-primary);
  font-size: 14px;
}

.filter-select {
  width: 100%;
  box-sizing: border-box;
  height: 44px;
  padding: 12px 16px;
  margin: 0;
}

.filter-button-group {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 150px;
}

.filter-reset-btn {
  width: 100%;
  padding: 12px 16px;
  height: 44px;
  min-height: 44px;
  max-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  margin: 0;
  box-sizing: border-box;
  border: 2px solid var(--primary-color);
  border-radius: var(--radius-md);
  line-height: 1;
}

.materials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.material-card {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.material-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.material-card.out-of-stock {
  opacity: 0.6;
}

.material-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.material-code {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
}

.material-body h3 {
  font-size: 18px;
  margin-bottom: 12px;
  color: var(--text-primary);
  min-height: 54px;
}

.material-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
  font-size: 13px;
  color: var(--text-secondary);
}

.material-info span i {
  margin-right: 6px;
  color: var(--primary-color);
}

.material-stock {
  margin-bottom: 16px;
  font-size: 14px;
  color: var(--text-secondary);
}

.material-stock i {
  margin-right: 6px;
  color: var(--info-color);
}

.material-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  margin-bottom: 16px;
}

.price-label {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}

.price-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--primary-color);
}

.material-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--bg-secondary);
  padding: 8px 12px;
  border-radius: var(--radius-md);
}

.qty-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: var(--primary-color);
  color: white;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.qty-btn:hover:not(:disabled) {
  background: var(--primary-dark);
  transform: scale(1.1);
}

.qty-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.qty-display {
  min-width: 30px;
  text-align: center;
  font-weight: 600;
}

.add-cart-btn {
  flex: 1;
}

.cart-sidebar {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 24px;
  height: fit-content;
  position: sticky;
  top: 100px;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--bg-tertiary);
}

.cart-header h2 {
  font-size: 20px;
  margin: 0;
}

.cart-count {
  background: var(--primary-color);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.cart-body {
  max-height: 400px;
  overflow-y: auto;
  margin-bottom: 24px;
}

.cart-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  margin-bottom: 12px;
}

.cart-item-info h4 {
  font-size: 14px;
  margin-bottom: 4px;
  color: var(--text-primary);
}

.cart-item-code {
  font-size: 11px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.cart-item-price {
  font-size: 13px;
  font-weight: 600;
  color: var(--primary-color);
}

.btn-remove {
  background: var(--danger-color);
  color: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.btn-remove:hover {
  background: #dc2626;
  transform: scale(1.1);
}

.cart-empty {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-secondary);
}

.cart-empty i {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.3;
}

.cart-footer {
  border-top: 2px solid var(--bg-tertiary);
  padding-top: 20px;
}

.cart-total {
  margin-bottom: 20px;
}

.total-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
}

.total-final {
  font-size: 18px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
}

.checkout-btn {
  width: 100%;
  padding: 16px;
  font-size: 16px;
}

@media (max-width: 1024px) {
  .order-layout {
    grid-template-columns: 1fr;
  }

  .cart-sidebar {
    position: static;
  }
}

@media (max-width: 768px) {
  .materials-grid {
    grid-template-columns: 1fr;
  }

  .filter-section {
    flex-direction: column;
  }
}
</style>

