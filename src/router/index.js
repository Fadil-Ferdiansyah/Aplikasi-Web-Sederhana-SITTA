import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import DashboardView from "../views/DashboardView.vue";
import OrderView from "../views/OrderView.vue";
import PackageView from "../views/PackageView.vue";
import TrackingView from "../views/TrackingView.vue";
import StockView from "../views/StockView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", redirect: "/login" },
    { path: "/login", component: LoginView, meta: { requiresAuth: false } },
    { path: "/dashboard", component: DashboardView, meta: { requiresAuth: true } },
    { path: "/order", component: OrderView, meta: { requiresAuth: true } },
    { path: "/package", component: PackageView, meta: { requiresAuth: true } },
    { path: "/tracking", component: TrackingView, meta: { requiresAuth: true } },
    { path: "/stock", component: StockView, meta: { requiresAuth: true } },
  ],
});

router.beforeEach((to, from, next) => {
  const namaUser = localStorage.getItem("namaUser");
  
  if (to.meta.requiresAuth && !namaUser) {
    next("/login");
  } else if (to.path === "/login" && namaUser) {
    next("/dashboard");
  } else {
    next();
  }
});

export default router;

