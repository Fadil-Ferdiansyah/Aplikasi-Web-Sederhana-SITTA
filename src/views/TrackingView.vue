<template>
  <div>
    <MyNavbar />
    <div class="page-container">
      <div class="page-header">
        <h1><i class="fas fa-truck"></i> Tracking Pengiriman</h1>
        <p>Lacak status pengiriman pesanan Anda</p>
      </div>

      <div class="tracking-layout">
        <div class="tracking-form-section">
          <div class="card">
            <h2><i class="fas fa-plus-circle"></i> Tambah DO Baru</h2>
            
            <form @submit.prevent="submitDO" class="do-form">
              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-barcode"></i> Nomor DO</label>
                  <input type="text" v-model="newDO.nomorDO" disabled class="input-disabled" />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-id-card"></i> NIM</label>
                  <input type="text" v-model="newDO.nim" required placeholder="Masukkan NIM" />
                </div>
                <div class="form-group">
                  <label><i class="fas fa-user"></i> Nama</label>
                  <input type="text" v-model="newDO.nama" required placeholder="Masukkan Nama" />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-truck"></i> Ekspedisi</label>
                  <select v-model="newDO.ekspedisi" required>
                    <option value="">Pilih Ekspedisi</option>
                    <option v-for="exp in pengirimanList" :key="exp.kode" :value="exp.nama">
                      {{ exp.nama }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label><i class="fas fa-box"></i> Paket Bahan Ajar</label>
                  <select v-model="newDO.paket" required>
                    <option value="">Pilih Paket</option>
                    <option v-for="p in paketList" :key="p.kode" :value="p.kode">
                      {{ p.kode }} - {{ p.nama }}
                    </option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-calendar"></i> Tanggal Kirim</label>
                  <input type="date" v-model="newDO.tanggalKirim" required />
                </div>
              </div>

              <div v-if="selectedPaket" class="paket-detail">
                <h4><i class="fas fa-info-circle"></i> Detail Isi Paket:</h4>
                <ul>
                  <li v-for="(item, i) in selectedPaket.isi" :key="i">
                    <i class="fas fa-check"></i> {{ item }}
                  </li>
                </ul>
                <div class="paket-total">
                  <strong>Total Harga: Rp {{ formatCurrency(selectedPaket.harga) }}</strong>
                </div>
              </div>

              <button type="submit" class="btn btn-primary submit-btn">
                <i class="fas fa-save"></i> Simpan DO
              </button>
            </form>
          </div>
        </div>

        <div class="tracking-list-section">
          <div class="card">
            <h2><i class="fas fa-list"></i> Daftar Tracking DO</h2>
            
            <div class="search-section">
              <div class="form-group search-group">
                <label><i class="fas fa-search"></i> Pencarian</label>
                <div class="search-input-wrapper">
                  <i class="fas fa-search search-icon"></i>
                  <input
                    type="text"
                    v-model="searchQuery"
                    @keyup.enter="handleSearch"
                    @keyup.esc="clearSearch"
                    placeholder="Cari berdasarkan Nomor DO atau NIM..."
                    class="search-input"
                  />
                  <button
                    v-if="searchQuery"
                    @click="clearSearch"
                    class="search-clear-btn"
                    title="Clear (Esc)"
                  >
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              </div>
              <div class="form-group search-button-group">
                <label style="opacity: 0; pointer-events: none;"><i class="fas fa-search"></i> Cari</label>
                <button @click="handleSearch" class="btn btn-primary search-btn">
                  <i class="fas fa-search"></i> Cari
                </button>
              </div>
            </div>

            <div v-if="Object.keys(filteredTrackingList).length === 0 && !searchQuery" class="empty-state">
              <i class="fas fa-inbox"></i>
              <p>Belum ada data tracking</p>
            </div>

            <div v-else-if="Object.keys(filteredTrackingList).length === 0 && searchQuery" class="empty-state">
              <i class="fas fa-search"></i>
              <p>Tidak ada hasil pencarian untuk "{{ searchQuery }}"</p>
              <button @click="clearSearch" class="btn btn-outline mt-2">
                <i class="fas fa-redo"></i> Reset Pencarian
              </button>
            </div>

            <div v-else class="tracking-list">
              <div
                v-for="(item, key) in filteredTrackingList"
                :key="key"
                class="tracking-item"
              >
                <div class="tracking-header">
                  <div class="tracking-number">
                    <i class="fas fa-barcode"></i>
                    {{ key }}
                  </div>
                  <span :class="['status-badge', getStatusClass(item.status)]">
                    {{ item.status }}
                  </span>
                </div>

                <div class="tracking-body">
                  <div class="tracking-info">
                    <div class="info-item">
                      <i class="fas fa-user"></i>
                      <span><strong>Nama:</strong> {{ item.nama }}</span>
                    </div>
                    <div class="info-item">
                      <i class="fas fa-id-card"></i>
                      <span><strong>NIM:</strong> {{ item.nim }}</span>
                    </div>
                    <div class="info-item">
                      <i class="fas fa-truck"></i>
                      <span><strong>Ekspedisi:</strong> {{ item.ekspedisi }}</span>
                    </div>
                    <div class="info-item">
                      <i class="fas fa-box"></i>
                      <span><strong>Paket:</strong> {{ item.paket }}</span>
                    </div>
                    <div class="info-item">
                      <i class="fas fa-calendar"></i>
                      <span><strong>Tanggal Kirim:</strong> {{ item.tanggalKirim }}</span>
                    </div>
                    <div class="info-item">
                      <i class="fas fa-money-bill-wave"></i>
                      <span><strong>Total:</strong> Rp {{ formatCurrency(item.total) }}</span>
                    </div>
                    <div v-if="item.alamat" class="info-item">
                      <i class="fas fa-map-marker-alt"></i>
                      <span><strong>Alamat:</strong> {{ item.alamat }}</span>
                    </div>
                    <div v-if="item.telepon" class="info-item">
                      <i class="fas fa-phone"></i>
                      <span><strong>Telepon:</strong> {{ item.telepon }}</span>
                    </div>
                  </div>

                  <div v-if="item.items && item.items.length > 0" class="tracking-items">
                    <h4><i class="fas fa-box-open"></i> Detail Items:</h4>
                    <div class="items-list">
                      <div v-for="(orderItem, idx) in item.items" :key="idx" class="item-detail">
                        <span class="item-code">{{ orderItem.kode }}</span>
                        <span class="item-title">{{ orderItem.judul }}</span>
                        <span class="item-qty">Qty: {{ orderItem.quantity }}</span>
                        <span class="item-price">Rp {{ formatCurrency(orderItem.harga) }}</span>
                      </div>
                    </div>
                  </div>

                  <div v-if="item.perjalanan && item.perjalanan.length > 0" class="tracking-timeline">
                    <h4><i class="fas fa-route"></i> Riwayat Pengiriman:</h4>
                    <div class="timeline">
                      <div
                        v-for="(step, index) in item.perjalanan"
                        :key="index"
                        class="timeline-item"
                      >
                        <div class="timeline-marker"></div>
                        <div class="timeline-content">
                          <div class="timeline-time">{{ step.waktu }}</div>
                          <div class="timeline-desc">{{ step.keterangan }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import Swal from "sweetalert2";
import MyNavbar from "../components/MyNavbar.vue";
import { getAllData, getTracking, generateNomorDO, addTracking, initializeData } from "../utils/dataManager";

// Initialize data
initializeData();
const dataBahanAjar = getAllData();

const pengirimanList = ref(dataBahanAjar.pengirimanList || []);
const paketList = ref(dataBahanAjar.paket || []);
const trackingList = ref(getTracking());
const searchQuery = ref("");

const newDO = ref({
  nomorDO: "",
  nim: "",
  nama: "",
  ekspedisi: "",
  paket: "",
  tanggalKirim: "",
  total: 0,
});

const selectedPaket = computed(() => {
  return paketList.value.find((p) => p.kode === newDO.value.paket);
});

const nextNomorDO = computed(() => {
  const year = new Date().getFullYear();
  const existingKeys = Object.keys(trackingList.value);
  const nextSeq = existingKeys.length + 1;
  const nomor = String(nextSeq).padStart(4, "0");
  return `DO${year}-${nomor}`;
});

const filteredTrackingList = computed(() => {
  if (!searchQuery.value.trim()) {
    return trackingList.value;
  }

  const query = searchQuery.value.trim().toLowerCase();
  const filtered = {};

  Object.keys(trackingList.value).forEach((key) => {
    const item = trackingList.value[key];
    // Cari berdasarkan Nomor DO atau NIM
    const nomorDO = key.toLowerCase();
    const nim = item.nim ? item.nim.toLowerCase() : "";

    if (nomorDO.includes(query) || nim.includes(query)) {
      filtered[key] = item;
    }
  });

  return filtered;
});

watch(selectedPaket, (newVal) => {
  if (newVal) newDO.value.total = newVal.harga;
  else newDO.value.total = 0;
});

const submitDO = () => {
  if (!newDO.value.nim || !newDO.value.nama || !newDO.value.ekspedisi || !newDO.value.paket) {
    Swal.fire({
      icon: "warning",
      title: "Data Belum Lengkap",
      text: "Lengkapi semua kolom sebelum menyimpan.",
      confirmButtonColor: "#f59e0b",
    });
    return;
  }

  const nomor = nextNomorDO.value;
  newDO.value.nomorDO = nomor;

  const newData = {
    nim: newDO.value.nim,
    nama: newDO.value.nama,
    status: "Dalam Proses",
    ekspedisi: newDO.value.ekspedisi,
    tanggalKirim: newDO.value.tanggalKirim || new Date().toISOString().split("T")[0],
    paket: newDO.value.paket,
    total: newDO.value.total,
    perjalanan: [
      {
        waktu: new Date().toLocaleString("id-ID"),
        keterangan: "Data DO dibuat dan menunggu pengiriman",
      },
    ],
  };

  // Simpan ke localStorage
  addTracking(nomor, newData);
  
  // Update local state
  trackingList.value[nomor] = newData;

  Swal.fire({
    icon: "success",
    title: "Data Berhasil Disimpan",
    html: `
      <p>Nomor DO: <strong>${nomor}</strong></p>
      <p>Nama: <strong>${newDO.value.nama}</strong></p>
      <p>Paket: <strong>${newDO.value.paket}</strong></p>
    `,
    confirmButtonText: "Oke",
    confirmButtonColor: "#1b6dc1",
  });

  // Reset form
  newDO.value = {
    nomorDO: nextNomorDO.value,
    nim: "",
    nama: "",
    ekspedisi: "",
    paket: "",
    tanggalKirim: "",
    total: 0,
  };
};

const getStatusClass = (status) => {
  if (status === "Selesai" || status === "Diterima") return "badge-success";
  if (status === "Dalam Perjalanan") return "badge-info";
  return "badge-warning";
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("id-ID").format(value);
};

const handleSearch = () => {
  // Search sudah dilakukan secara reactive melalui computed property
  // Function ini untuk submit saat Enter ditekan
  if (searchQuery.value.trim()) {
    // Focus tetap di input untuk UX yang lebih baik
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
      searchInput.blur();
    }
  }
};

const clearSearch = () => {
  searchQuery.value = "";
  // Focus kembali ke input setelah clear
  const searchInput = document.querySelector('.search-input');
  if (searchInput) {
    searchInput.focus();
  }
};

onMounted(() => {
  // Reload tracking dari localStorage
  trackingList.value = getTracking();
  newDO.value.nomorDO = nextNomorDO.value;
});
</script>

<style scoped>
.tracking-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.tracking-form-section,
.tracking-list-section {
  min-width: 0;
}

.do-form {
  margin-top: 24px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--text-primary);
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.form-group label i {
  color: var(--primary-color);
}

.input-disabled {
  background: var(--bg-tertiary);
  cursor: not-allowed;
}

.paket-detail {
  background: var(--bg-secondary);
  padding: 20px;
  border-radius: var(--radius-md);
  margin: 20px 0;
  border-left: 4px solid var(--primary-color);
}

.paket-detail h4 {
  margin-bottom: 12px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.paket-detail ul {
  list-style: none;
  padding: 0;
  margin: 0 0 16px 0;
}

.paket-detail li {
  padding: 8px 0;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.paket-detail li i {
  color: var(--success-color);
}

.paket-total {
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
  color: var(--primary-color);
  font-size: 16px;
}

.submit-btn {
  width: 100%;
  padding: 16px;
  font-size: 16px;
  margin-top: 20px;
}

.search-section {
  margin-top: 24px;
  margin-bottom: 24px;
  display: flex;
  gap: 16px;
  align-items: flex-end;
}

.search-group {
  flex: 1;
  min-width: 0;
}

.search-button-group {
  display: flex;
  flex-direction: column;
  min-width: 120px;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 16px;
  color: var(--text-secondary);
  font-size: 16px;
  z-index: 1;
}

.search-input {
  width: 100%;
  padding: 12px 16px 12px 45px;
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: 14px;
  transition: all 0.3s ease;
  background: var(--bg-primary);
  box-sizing: border-box;
  height: 44px;
  margin: 0;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(27, 109, 193, 0.1);
}

.search-clear-btn {
  position: absolute;
  right: 12px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.search-clear-btn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.search-btn {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  height: 44px;
  min-height: 44px;
  max-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  margin: 0;
  line-height: 1;
}

.tracking-list {
  margin-top: 24px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary);
}

.empty-state i {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.3;
}

.tracking-item {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 24px;
  margin-bottom: 20px;
  border-left: 4px solid var(--primary-color);
  transition: all 0.3s ease;
}

.tracking-item:hover {
  box-shadow: var(--shadow-md);
  transform: translateX(5px);
}

.tracking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--border-color);
}

.tracking-number {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary-color);
  display: flex;
  align-items: center;
  gap: 8px;
}

.tracking-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tracking-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text-secondary);
}

.info-item i {
  color: var(--primary-color);
  width: 20px;
}

.tracking-timeline {
  margin-top: 16px;
}

.tracking-timeline h4 {
  font-size: 16px;
  margin-bottom: 16px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.timeline {
  position: relative;
  padding-left: 30px;
}

.timeline-item {
  position: relative;
  padding-bottom: 20px;
}

.timeline-item:not(:last-child)::before {
  content: "";
  position: absolute;
  left: -24px;
  top: 20px;
  width: 2px;
  height: calc(100% + 4px);
  background: var(--border-color);
}

.timeline-marker {
  position: absolute;
  left: -30px;
  top: 4px;
  width: 12px;
  height: 12px;
  background: var(--primary-color);
  border-radius: 50%;
  border: 3px solid var(--bg-primary);
}

.timeline-content {
  background: var(--bg-primary);
  padding: 12px 16px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.timeline-time {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.timeline-desc {
  font-size: 14px;
  color: var(--text-primary);
}

.tracking-items {
  margin-top: 16px;
  padding: 16px;
  background: var(--bg-primary);
  border-radius: var(--radius-md);
  border-left: 4px solid var(--success-color);
}

.tracking-items h4 {
  font-size: 16px;
  margin-bottom: 12px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.items-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-detail {
  display: grid;
  grid-template-columns: 80px 1fr auto auto;
  gap: 12px;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: var(--radius-sm);
  align-items: center;
  font-size: 13px;
}

.item-code {
  font-weight: 600;
  color: var(--primary-color);
}

.item-title {
  color: var(--text-primary);
}

.item-qty {
  color: var(--text-secondary);
  font-weight: 500;
}

.item-price {
  color: var(--success-color);
  font-weight: 600;
}

@media (max-width: 1024px) {
  .tracking-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .tracking-info {
    grid-template-columns: 1fr;
  }

  .search-section {
    flex-direction: column;
    align-items: stretch;
  }

  .search-btn {
    width: 100%;
  }
}
</style>

