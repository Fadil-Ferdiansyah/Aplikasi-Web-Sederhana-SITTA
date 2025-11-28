<template>
  <div>
    <MyNavbar />
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1 class="greeting">{{ greeting }}</h1>
        <p class="dashboard-subtitle">Selamat datang di Sistem Informasi Pemesanan Bahan Ajar</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card stat-primary">
          <div class="stat-icon">
            <i class="fas fa-book"></i>
          </div>
          <div class="stat-content">
            <h3>{{ totalBahanAjar }}</h3>
            <p>Total Bahan Ajar</p>
          </div>
        </div>

        <div class="stat-card stat-success">
          <div class="stat-icon">
            <i class="fas fa-check-circle"></i>
          </div>
          <div class="stat-content">
            <h3>{{ totalStok }}</h3>
            <p>Total Stok Tersedia</p>
          </div>
        </div>

        <div class="stat-card stat-warning">
          <div class="stat-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <div class="stat-content">
            <h3>{{ stokMenipis }}</h3>
            <p>Stok Menipis</p>
          </div>
        </div>

        <div class="stat-card stat-info">
          <div class="stat-icon">
            <i class="fas fa-box"></i>
          </div>
          <div class="stat-content">
            <h3>{{ totalPaket }}</h3>
            <p>Paket Tersedia</p>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <h2>Aksi Cepat</h2>
        <div class="actions-grid">
          <router-link to="/order" class="action-card">
            <div class="action-icon">
              <i class="fas fa-shopping-cart"></i>
            </div>
            <h3>Pesan Bahan Ajar</h3>
            <p>Pesan bahan ajar secara individual</p>
          </router-link>

          <router-link to="/package" class="action-card">
            <div class="action-icon">
              <i class="fas fa-box"></i>
            </div>
            <h3>Lihat Paket</h3>
            <p>Lihat dan pesan paket bahan ajar</p>
          </router-link>

          <router-link to="/tracking" class="action-card">
            <div class="action-icon">
              <i class="fas fa-truck"></i>
            </div>
            <h3>Tracking Pengiriman</h3>
            <p>Lacak status pengiriman pesanan</p>
          </router-link>

          <router-link to="/stock" class="action-card">
            <div class="action-icon">
              <i class="fas fa-warehouse"></i>
            </div>
            <h3>Kelola Stok</h3>
            <p>Lihat dan kelola stok bahan ajar</p>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import MyNavbar from "../components/MyNavbar.vue";
import dataBahanAjar from "../json/dataBahanAjar.json";

const greeting = ref("");
const stok = ref(dataBahanAjar.stok || []);
const paket = ref(dataBahanAjar.paket || []);

const totalBahanAjar = computed(() => stok.value.length);
const totalStok = computed(() => stok.value.reduce((sum, item) => sum + item.qty, 0));
const stokMenipis = computed(() => 
  stok.value.filter(item => item.qty <= item.safety && item.qty > 0).length
);
const totalPaket = computed(() => paket.value.length);

onMounted(() => {
  const namaUser = localStorage.getItem("namaUser");
  const hours = new Date().getHours();

  let message =
    hours < 11
      ? "Selamat Pagi"
      : hours < 15
        ? "Selamat Siang"
        : hours < 19
          ? "Selamat Sore"
          : "Selamat Malam";
  greeting.value = `${message}, ${namaUser || "Tamu"}!`;
});
</script>

<style scoped>
.dashboard-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 20px;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 40px;
}

.greeting {
  font-size: 36px;
  background: linear-gradient(135deg, var(--primary-color), #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 12px;
}

.dashboard-subtitle {
  color: var(--text-secondary);
  font-size: 18px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.stat-card {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.3s ease;
  border-left: 4px solid;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
}

.stat-primary {
  border-left-color: var(--primary-color);
}

.stat-success {
  border-left-color: var(--success-color);
}

.stat-warning {
  border-left-color: var(--warning-color);
}

.stat-info {
  border-left-color: var(--info-color);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-primary .stat-icon {
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
}

.stat-success .stat-icon {
  background: linear-gradient(135deg, var(--success-color), #34d399);
}

.stat-warning .stat-icon {
  background: linear-gradient(135deg, var(--warning-color), #fbbf24);
}

.stat-info .stat-icon {
  background: linear-gradient(135deg, var(--info-color), #60a5fa);
}

.stat-content h3 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 4px;
  color: var(--text-primary);
}

.stat-content p {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
}

.quick-actions {
  margin-top: 40px;
}

.quick-actions h2 {
  text-align: left;
  margin-bottom: 24px;
  color: var(--text-primary);
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.action-card {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: 32px;
  box-shadow: var(--shadow-md);
  text-decoration: none;
  color: inherit;
  transition: all 0.3s ease;
  text-align: center;
  border: 2px solid transparent;
}

.action-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-xl);
  border-color: var(--primary-color);
}

.action-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  color: white;
}

.action-card h3 {
  font-size: 20px;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.action-card p {
  color: var(--text-secondary);
  font-size: 14px;
}

@media (max-width: 768px) {
  .greeting {
    font-size: 28px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .actions-grid {
    grid-template-columns: 1fr;
  }
}
</style>

