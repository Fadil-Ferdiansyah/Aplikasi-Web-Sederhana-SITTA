<template>
  <nav class="navbar">
    <div class="navbar-container">
      <div class="navbar-brand">
        <router-link to="/dashboard" class="brand-link">
          <img src="../assets/img/ut.png" alt="UT Logo" class="brand-logo" />
          <span class="brand-text">SITTA UT</span>
        </router-link>
      </div>

      <ul class="navbar-menu">
        <li>
          <router-link to="/dashboard" class="nav-link">
            <i class="fas fa-home"></i>
            <span>Dashboard</span>
          </router-link>
        </li>
        <li>
          <router-link to="/order" class="nav-link">
            <i class="fas fa-shopping-cart"></i>
            <span>Pemesanan</span>
          </router-link>
        </li>
        <li>
          <router-link to="/package" class="nav-link">
            <i class="fas fa-box"></i>
            <span>Paket</span>
          </router-link>
        </li>
        <li>
          <router-link to="/tracking" class="nav-link">
            <i class="fas fa-truck"></i>
            <span>Tracking</span>
          </router-link>
        </li>
        <li>
          <router-link to="/stock" class="nav-link">
            <i class="fas fa-warehouse"></i>
            <span>Stok</span>
          </router-link>
        </li>
      </ul>

      <div class="navbar-actions">
        <div class="user-info">
          <i class="fas fa-user-circle"></i>
          <span>{{ namaUser || "User" }}</span>
        </div>
        <button @click="logout" class="btn-logout">
          <i class="fas fa-sign-out-alt"></i>
          <span>Logout</span>
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import Swal from "sweetalert2";

const router = useRouter();
const namaUser = ref("");

onMounted(() => {
  namaUser.value = localStorage.getItem("namaUser") || "";
});

const logout = () => {
  Swal.fire({
    title: "Yakin ingin logout?",
    text: "Anda akan keluar dari sistem.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Logout",
    cancelButtonText: "Batal",
    confirmButtonColor: "#ef4444",
  }).then((result) => {
    if (result.isConfirmed) {
      localStorage.removeItem("namaUser");
      Swal.fire({
        title: "Logout Berhasil",
        text: "Anda telah keluar dari sistem.",
        icon: "success",
        confirmButtonText: "OK",
      }).then(() => router.push("/login"));
    }
  });
};
</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
  box-shadow: var(--shadow-lg);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 80px;
  gap: 20px;
}

.navbar-brand {
  display: flex;
  align-items: center;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: white;
  font-weight: 700;
  font-size: 20px;
  transition: transform 0.3s ease;
}

.brand-link:hover {
  transform: scale(1.05);
}

.brand-logo {
  width: 50px;
  height: 50px;
  object-fit: contain;
}

.brand-text {
  font-size: 24px;
  letter-spacing: 1px;
}

.navbar-menu {
  display: flex;
  list-style: none;
  gap: 8px;
  flex: 1;
  justify-content: center;
  flex-wrap: wrap;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  color: white;
  text-decoration: none;
  border-radius: var(--radius-md);
  transition: all 0.3s ease;
  font-weight: 500;
  font-size: 15px;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.25);
  font-weight: 600;
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  font-weight: 500;
  font-size: 14px;
}

.user-info i {
  font-size: 24px;
}

.btn-logout {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: rgba(239, 68, 68, 0.2);
  color: white;
  border: 2px solid rgba(239, 68, 68, 0.5);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 14px;
}

.btn-logout:hover {
  background: var(--danger-color);
  border-color: var(--danger-color);
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .navbar-container {
    flex-direction: column;
    padding: 15px;
    min-height: auto;
  }

  .navbar-menu {
    width: 100%;
    justify-content: center;
  }

  .nav-link span {
    display: none;
  }

  .brand-text {
    font-size: 18px;
  }
}
</style>

