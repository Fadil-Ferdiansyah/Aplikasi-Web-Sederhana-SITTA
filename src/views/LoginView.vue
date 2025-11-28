<template>
  <div class="login-wrapper">
    <div class="login-container">
      <div class="login-header">
        <img src="../assets/img/ut.png" alt="UT Logo" class="login-logo" />
        <h2>SITTA UT</h2>
        <p class="login-subtitle">Sistem Informasi Pemesanan Bahan Ajar</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label>
            <i class="fas fa-envelope"></i>
            Email
          </label>
          <input
            type="email"
            v-model="email"
            required
            placeholder="Masukkan email Anda"
            autocomplete="email"
          />
        </div>

        <div class="form-group">
          <label>
            <i class="fas fa-lock"></i>
            Password
          </label>
          <input
            type="password"
            v-model="password"
            required
            placeholder="Masukkan password Anda"
            autocomplete="current-password"
          />
        </div>

        <a href="#" @click.prevent="showForgotPassword" class="forgot-link">
          Lupa Password?
        </a>

        <button type="submit" class="btn btn-primary login-btn">
          <i class="fas fa-sign-in-alt"></i>
          Masuk
        </button>
      </form>

      <div class="login-footer">
        <p>
          Belum punya akun?
          <a href="#" @click.prevent="showRegister" class="register-link">
            Daftar di sini
          </a>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import usersData from "../json/users.json";
import Swal from "sweetalert2";
import { useRouter } from "vue-router";

const router = useRouter();
const email = ref("");
const password = ref("");

const handleLogin = () => {
  const user = usersData.users.find(
    (u) => u.email === email.value && u.password === password.value
  );

  if (user) {
    localStorage.setItem("namaUser", user.nama);
    localStorage.setItem("userRole", user.role);
    localStorage.setItem("userLocation", user.lokasi);

    Swal.fire({
      title: "Login Berhasil!",
      text: `Selamat datang, ${user.nama}!`,
      icon: "success",
      confirmButtonText: "Lanjutkan",
      confirmButtonColor: "#1b6dc1",
      timer: 2000,
      timerProgressBar: true,
    }).then(() => {
      router.push("/dashboard");
    });
  } else {
    Swal.fire({
      title: "Login Gagal!",
      text: "Email atau password salah. Silakan coba lagi.",
      icon: "error",
      confirmButtonText: "OK",
      confirmButtonColor: "#ef4444",
    });
  }
};

const showForgotPassword = () => {
  Swal.fire({
    title: "Lupa Password?",
    text: "Silakan hubungi admin UT untuk reset password.",
    icon: "info",
    confirmButtonColor: "#1b6dc1",
  });
};

const showRegister = () => {
  Swal.fire({
    title: "Buat Akun Baru",
    text: "Kunjungi laman MyUT untuk membuat akun baru.",
    icon: "question",
    confirmButtonColor: "#1b6dc1",
  });
};
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.login-wrapper::before {
  content: "";
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: moveBackground 20s linear infinite;
}

@keyframes moveBackground {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(50px, 50px);
  }
}

.login-container {
  max-width: 450px;
  width: 100%;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 40px;
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-2xl);
  position: relative;
  z-index: 1;
  animation: fadeIn 0.6s ease-out;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  width: 80px;
  height: 80px;
  margin-bottom: 16px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.login-header h2 {
  background: linear-gradient(135deg, var(--primary-color), #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 32px;
  margin-bottom: 8px;
}

.login-subtitle {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
}

.login-form {
  margin-bottom: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  color: var(--text-primary);
  font-weight: 600;
  font-size: 14px;
}

.form-group label i {
  color: var(--primary-color);
}

.login-btn {
  width: 100%;
  margin-top: 8px;
  padding: 14px;
  font-size: 16px;
}

.forgot-link {
  display: block;
  text-align: right;
  color: var(--primary-color);
  text-decoration: none;
  font-size: 14px;
  margin-bottom: 20px;
  transition: color 0.3s ease;
}

.forgot-link:hover {
  color: var(--primary-dark);
  text-decoration: underline;
}

.login-footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 14px;
}

.register-link {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
}

.register-link:hover {
  color: var(--primary-dark);
  text-decoration: underline;
}

@media (max-width: 480px) {
  .login-container {
    padding: 30px 20px;
  }

  .login-header h2 {
    font-size: 24px;
  }
}
</style>

