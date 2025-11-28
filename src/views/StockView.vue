<template>
  <div>
    <MyNavbar />
    <div class="page-container">
      <div class="page-header">
        <h1><i class="fas fa-warehouse"></i> Informasi Stok Bahan Ajar</h1>
        <p>Kelola dan pantau stok bahan ajar tersedia</p>
      </div>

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
            <option value="qty">Jumlah</option>
            <option value="harga">Harga</option>
          </select>
        </div>

        <div class="filter-group checkbox-group">
          <label>
            <input type="checkbox" v-model="isSafety" />
            Tampilkan stok menipis/kosong
          </label>
        </div>

        <div class="filter-group filter-button-group">
          <label style="opacity: 0; pointer-events: none;"><i class="fas fa-redo"></i> Reset</label>
          <button @click="resetFilter" class="btn btn-outline filter-reset-btn">
            <i class="fas fa-redo"></i> Reset
          </button>
        </div>

        <button @click="openAddModal" class="btn btn-primary">
          <i class="fas fa-plus"></i> Tambah Bahan Ajar
        </button>
      </div>

      <div class="table-container">
        <table class="stock-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Judul</th>
              <th>Kategori</th>
              <th>UPBJJ</th>
              <th>Lokasi Rak</th>
              <th>Harga</th>
              <th>Jumlah</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredData" :key="item.kode">
              <td><strong>{{ item.kode }}</strong></td>
              <td>{{ item.judul }}</td>
              <td>{{ item.kategori }}</td>
              <td>{{ item.upbjj }}</td>
              <td>{{ item.lokasiRak }}</td>
              <td>Rp {{ formatCurrency(item.harga) }}</td>
              <td><strong>{{ item.qty }}</strong></td>
              <td>
                <span :class="['badge', getStatusClass(item)]" class="status-tooltip-wrapper">
                  {{ getStatusText(item) }}
                  <div class="tooltip-box" v-html="item.catatanHTML"></div>
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <button @click="editItem(item)" class="btn-edit" title="Edit">
                    <i class="fas fa-pencil-alt"></i>
                  </button>
                  <button @click="deleteItem(item)" class="btn-delete" title="Hapus">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import Swal from "sweetalert2";
import MyNavbar from "../components/MyNavbar.vue";
import { getAllData, getStok, updateStok, initializeData } from "../utils/dataManager";

// Initialize data
initializeData();
const dataBahanAjar = getAllData();

const upbjjList = ref(dataBahanAjar.upbjjList || []);
const kategoriList = ref(dataBahanAjar.kategoriList || []);
const stok = ref([...getStok()]);

const selectedUpbjj = ref("");
const selectedKategori = ref("");
const isSafety = ref(false);
const sortBy = ref("");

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

  if (isSafety.value) {
    data = data.filter((i) => i.qty <= i.safety || i.qty === 0);
  }

  if (sortBy.value === "judul") {
    data.sort((a, b) => a.judul.localeCompare(b.judul));
  } else if (sortBy.value === "qty") {
    data.sort((a, b) => a.qty - b.qty);
  } else if (sortBy.value === "harga") {
    data.sort((a, b) => a.harga - b.harga);
  }

  return data;
});

const resetFilter = () => {
  selectedUpbjj.value = "";
  selectedKategori.value = "";
  isSafety.value = false;
  sortBy.value = "";
};

const getStatusText = (item) => {
  if (item.qty === 0) return "Kosong";
  if (item.qty < item.safety) return "Menipis";
  return "Aman";
};

const getStatusClass = (item) => {
  if (item.qty === 0) return "badge-danger";
  if (item.qty < item.safety) return "badge-warning";
  return "badge-success";
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("id-ID").format(value);
};

const openAddModal = async () => {
  const upbjjOptions = upbjjList.value
    .map((u) => `<option value="${u}">${u}</option>`)
    .join("");

  const kategoriOptions = kategoriList.value
    .map((k) => `<option value="${k}">${k}</option>`)
    .join("");

  const { value: formValues } = await Swal.fire({
    title: "Tambah Bahan Ajar",
    width: 600,
    html: `
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Kode <span style="color: #ef4444;">*</span></label>
        <input id="kode" class="swal2-input" placeholder="Masukkan Kode" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Judul <span style="color: #ef4444;">*</span></label>
        <input id="judul" class="swal2-input" placeholder="Masukkan Judul" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Kategori <span style="color: #ef4444;">*</span></label>
        <select id="kategori" class="swal2-select" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; background-color: white;">
          <option value="">Pilih Kategori</option>${kategoriOptions}
        </select>
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">UPBJJ <span style="color: #ef4444;">*</span></label>
        <select id="upbjj" class="swal2-select" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; background-color: white;">
          <option value="">Pilih UPBJJ</option>${upbjjOptions}
        </select>
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Lokasi Rak <span style="color: #ef4444;">*</span></label>
        <input id="lokasiRak" class="swal2-input" placeholder="Masukkan Lokasi Rak" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Harga <span style="color: #ef4444;">*</span></label>
        <input id="harga" class="swal2-input" type="number" placeholder="Masukkan Harga" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Jumlah <span style="color: #ef4444;">*</span></label>
        <input id="qty" class="swal2-input" type="number" placeholder="Masukkan Jumlah" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Safety Stock <span style="color: #ef4444;">*</span></label>
        <input id="safety" class="swal2-input" type="number" placeholder="Masukkan Safety Stock" value="10" required style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 8px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Catatan</label>
        <textarea id="catatanHTML" class="swal2-textarea" placeholder="Masukkan Catatan (opsional)" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; min-height: 80px; resize: vertical;"></textarea>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: "Simpan",
    cancelButtonText: "Batal",
    confirmButtonColor: "#1b6dc1",
    cancelButtonColor: "#6b7280",
    customClass: {
      popup: 'swal2-popup-custom',
      htmlContainer: 'swal2-html-container-custom'
    },
    didOpen: () => {
      // Add focus styles
      const inputs = document.querySelectorAll('.swal2-input, .swal2-select, .swal2-textarea');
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
      const kode = document.getElementById("kode").value.trim();
      const judul = document.getElementById("judul").value.trim();
      const kategori = document.getElementById("kategori").value;
      const upbjj = document.getElementById("upbjj").value;
      const lokasiRak = document.getElementById("lokasiRak").value.trim();
      const harga = Number(document.getElementById("harga").value);
      const qty = Number(document.getElementById("qty").value);
      const safety = Number(document.getElementById("safety").value);
      const catatanHTML = document.getElementById("catatanHTML").value.trim();

      if (!kode || !judul || !kategori || !upbjj || !lokasiRak || !harga || !qty || !safety) {
        Swal.showValidationMessage('Semua field wajib diisi!');
        return false;
      }

      return {
        kode,
        judul,
        kategori,
        upbjj,
        lokasiRak,
        harga,
        qty,
        safety,
        catatanHTML,
      };
    },
  });

  if (formValues) {
    if (!formValues.kode || !formValues.judul) {
      Swal.fire("Gagal", "Semua field wajib diisi!", "error");
      return;
    }

    if (stok.value.some((i) => i.kode === formValues.kode)) {
      Swal.fire("Gagal", "Kode sudah terdaftar!", "error");
      return;
    }

    stok.value.push(formValues);
    updateStok(stok.value);
    Swal.fire("Berhasil", "Data bahan ajar ditambahkan!", "success");
  }
};

const editItem = async (item) => {
  const upbjjOptions = upbjjList.value
    .map(
      (u) =>
        `<option value="${u}" ${u === item.upbjj ? "selected" : ""}>${u}</option>`
    )
    .join("");

  const kategoriOptions = kategoriList.value
    .map(
      (k) =>
        `<option value="${k}" ${k === item.kategori ? "selected" : ""}>${k}</option>`
    )
    .join("");

  const { value: formValues } = await Swal.fire({
    title: "Edit Data Bahan Ajar",
    width: 600,
    html: `
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Judul <span style="color: #ef4444;">*</span></label>
        <input id="judul" class="swal2-input" value="${item.judul}" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Kategori <span style="color: #ef4444;">*</span></label>
        <select id="kategori" class="swal2-select" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; background-color: white;">${kategoriOptions}</select>
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">UPBJJ <span style="color: #ef4444;">*</span></label>
        <select id="upbjj" class="swal2-select" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; background-color: white;">${upbjjOptions}</select>
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Lokasi Rak <span style="color: #ef4444;">*</span></label>
        <input id="lokasiRak" class="swal2-input" value="${item.lokasiRak}" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Harga <span style="color: #ef4444;">*</span></label>
        <input id="harga" class="swal2-input" type="number" value="${item.harga}" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Jumlah <span style="color: #ef4444;">*</span></label>
        <input id="qty" class="swal2-input" type="number" value="${item.qty}" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Safety Stock <span style="color: #ef4444;">*</span></label>
        <input id="safety" class="swal2-input" type="number" value="${item.safety}" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
      </div>
      <div style="margin-bottom: 8px;">
        <label style="display: block; margin-bottom: 6px; font-weight: 600; color: #374151; font-size: 14px; text-align: left;">Catatan</label>
        <textarea id="catatanHTML" class="swal2-textarea" style="width: 100%; margin: 0; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; min-height: 80px; resize: vertical;">${item.catatanHTML || ''}</textarea>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: "Simpan Perubahan",
    cancelButtonText: "Batal",
    confirmButtonColor: "#1b6dc1",
    cancelButtonColor: "#6b7280",
    customClass: {
      popup: 'swal2-popup-custom',
      htmlContainer: 'swal2-html-container-custom'
    },
    didOpen: () => {
      // Add focus styles
      const inputs = document.querySelectorAll('.swal2-input, .swal2-select, .swal2-textarea');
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
      const judul = document.getElementById("judul").value.trim();
      const kategori = document.getElementById("kategori").value;
      const upbjj = document.getElementById("upbjj").value;
      const lokasiRak = document.getElementById("lokasiRak").value.trim();
      const harga = Number(document.getElementById("harga").value);
      const qty = Number(document.getElementById("qty").value);
      const safety = Number(document.getElementById("safety").value);
      const catatanHTML = document.getElementById("catatanHTML").value.trim();

      if (!judul || !kategori || !upbjj || !lokasiRak || !harga || !qty || !safety) {
        Swal.showValidationMessage('Semua field wajib diisi!');
        return false;
      }

      return {
        judul,
        kategori,
        upbjj,
        lokasiRak,
        harga,
        qty,
        safety,
        catatanHTML,
      };
    },
  });

  if (formValues) {
    Object.assign(item, formValues);
    updateStok(stok.value);
    Swal.fire("Berhasil", "Data diperbarui!", "success");
  }
};

const deleteItem = (item) => {
  Swal.fire({
    title: "Hapus?",
    text: `Data ${item.judul} akan dihapus!`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Ya, hapus!",
    cancelButtonText: "Batal",
    confirmButtonColor: "#ef4444",
  }).then((result) => {
    if (result.isConfirmed) {
      stok.value = stok.value.filter((i) => i.kode !== item.kode);
      updateStok(stok.value);
      Swal.fire("Terhapus!", "Data telah dihapus.", "success");
    }
  });
};

// Reload stok dari localStorage saat component mount
onMounted(() => {
  stok.value = [...getStok()];
});
</script>

<style scoped>
.filter-section {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
  flex-wrap: wrap;
  align-items: flex-end;
  background: var(--bg-primary);
  padding: 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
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

.filter-group.checkbox-group label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.filter-group.checkbox-group input[type="checkbox"] {
  width: auto;
  margin: 0;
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

.table-container {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: 24px;
  padding-bottom: 50px;
  box-shadow: var(--shadow-md);
  overflow-x: auto;
  overflow-y: visible;
  margin-bottom: 50px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.btn-edit {
  background: var(--warning-color);
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-edit:hover {
  background: #d97706;
  transform: scale(1.1);
}

.btn-delete {
  background: var(--danger-color);
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-delete:hover {
  background: #dc2626;
  transform: scale(1.1);
}

.stock-table {
  overflow: visible !important;
}

.stock-table tbody {
  overflow: visible !important;
}

.stock-table tr {
  overflow: visible !important;
}

.stock-table td {
  overflow: visible !important;
  position: relative;
}

.status-tooltip-wrapper {
  position: relative;
  cursor: help;
  display: inline-block;
}

.tooltip-box {
  display: none;
  position: absolute;
  top: 120%;
  left: 50%;
  transform: translateX(-50%);
  background: var(--text-primary);
  color: white;
  padding: 10px 14px;
  font-size: 12px;
  border-radius: var(--radius-sm);
  white-space: normal;
  max-width: 300px;
  min-width: 200px;
  word-wrap: break-word;
  z-index: 1000;
  box-shadow: var(--shadow-lg);
  line-height: 1.5;
}

.status-tooltip-wrapper:hover .tooltip-box {
  display: block;
}

.tooltip-box::after {
  content: "";
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-bottom: 6px solid var(--text-primary);
}

@media (max-width: 768px) {
  .filter-section {
    flex-direction: column;
  }

  .filter-group {
    width: 100%;
  }

  .table-container {
    padding: 12px 12px 80px 12px;
    margin-bottom: 30px;
  }

  table {
    font-size: 12px;
  }

  table th,
  table td {
    padding: 8px 4px;
  }
}
</style>

