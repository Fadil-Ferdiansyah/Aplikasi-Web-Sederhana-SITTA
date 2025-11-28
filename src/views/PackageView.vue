<template>
  <div>
    <MyNavbar />
    <div class="page-container">
      <div class="page-header">
        <h1><i class="fas fa-box"></i> Paket Bahan Ajar</h1>
        <p>Pilih paket bahan ajar yang sesuai dengan kebutuhan Anda</p>
      </div>

      <div class="packages-grid">
        <div v-for="paket in paketList" :key="paket.kode" class="package-card">
          <div class="package-header">
            <div class="package-badge">
              <i class="fas fa-box"></i>
            </div>
            <div class="package-code">{{ paket.kode }}</div>
          </div>

          <div class="package-body">
            <h2>{{ paket.nama }}</h2>
            
            <div class="package-content">
              <h3><i class="fas fa-list"></i> Isi Paket:</h3>
              <ul class="package-items">
                <li v-for="(item, index) in paket.isi" :key="index">
                  <i class="fas fa-check-circle"></i>
                  {{ getBahanAjarName(item) }}
                  <span class="item-code">({{ item }})</span>
                </li>
              </ul>
            </div>

            <div class="package-price">
              <span class="price-label">Harga Paket</span>
              <span class="price-value">Rp {{ formatCurrency(paket.harga) }}</span>
            </div>

            <div class="package-savings" v-if="getPackageSavings(paket) > 0">
              <i class="fas fa-tag"></i>
              Hemat Rp {{ formatCurrency(getPackageSavings(paket)) }}
            </div>
          </div>

          <div class="package-footer">
            <button @click="orderPackage(paket)" class="btn btn-primary package-btn">
              <i class="fas fa-shopping-cart"></i>
              Pesan Paket
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Swal from "sweetalert2";
import MyNavbar from "../components/MyNavbar.vue";
import dataBahanAjar from "../json/dataBahanAjar.json";

const paketList = ref(dataBahanAjar.paket || []);
const stok = ref(dataBahanAjar.stok || []);

const getBahanAjarName = (kode) => {
  const item = stok.value.find((s) => s.kode === kode);
  return item ? item.judul : kode;
};

const getPackageSavings = (paket) => {
  let totalIndividual = 0;
  paket.isi.forEach((kode) => {
    const item = stok.value.find((s) => s.kode === kode);
    if (item) {
      totalIndividual += item.harga;
    }
  });
  return Math.max(0, totalIndividual - paket.harga);
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("id-ID").format(value);
};

const orderPackage = async (paket) => {
  const { value: formData } = await Swal.fire({
    title: "Pemesanan Paket",
    width: 600,
    html: `
      <div style="text-align: left; margin-bottom: 24px; padding: 16px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #1b6dc1;">
        <h4 style="margin: 0 0 8px 0; font-size: 18px; color: #1f2937; font-weight: 600;">${paket.nama}</h4>
        <p style="margin: 0; color: #6b7280; font-size: 14px;">Total: <strong style="color: #1b6dc1; font-size: 16px;">Rp ${formatCurrency(paket.harga)}</strong></p>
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
          <option value="REG">Reguler (3-5 hari)</option>
          <option value="EXP">Ekspres (1-2 hari)</option>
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
    Swal.fire({
      icon: "success",
      title: "Pesanan Paket Berhasil!",
      html: `
        <p>Terima kasih atas pesanan Anda</p>
        <p><strong>Paket: ${paket.nama}</strong></p>
        <p><strong>Total: Rp ${formatCurrency(paket.harga)}</strong></p>
        <p>Pesanan akan segera diproses</p>
      `,
      confirmButtonText: "OK",
      confirmButtonColor: "#1b6dc1",
    });
  }
};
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

.packages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 30px;
}

.package-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.package-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-2xl);
  border-color: var(--primary-color);
}

.package-header {
  background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
}

.package-badge {
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.package-code {
  background: rgba(255, 255, 255, 0.2);
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
}

.package-body {
  padding: 24px;
}

.package-body h2 {
  font-size: 24px;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.package-content {
  margin-bottom: 24px;
}

.package-content h3 {
  font-size: 16px;
  margin-bottom: 12px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.package-items {
  list-style: none;
  padding: 0;
  margin: 0;
}

.package-items li {
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-secondary);
  font-size: 14px;
}

.package-items li:last-child {
  border-bottom: none;
}

.package-items li i {
  color: var(--success-color);
  font-size: 16px;
}

.item-code {
  color: var(--text-light);
  font-size: 12px;
  margin-left: auto;
}

.package-price {
  background: linear-gradient(135deg, var(--bg-secondary), var(--bg-tertiary));
  padding: 20px;
  border-radius: var(--radius-lg);
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-label {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
}

.price-value {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--primary-color), #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.package-savings {
  background: rgba(16, 185, 129, 0.1);
  color: var(--success-color);
  padding: 12px 16px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.package-footer {
  padding: 0 24px 24px;
}

.package-btn {
  width: 100%;
  padding: 16px;
  font-size: 16px;
  font-weight: 600;
}

@media (max-width: 768px) {
  .packages-grid {
    grid-template-columns: 1fr;
  }
}
</style>

