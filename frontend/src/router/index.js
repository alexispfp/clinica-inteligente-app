import { createRouter, createWebHistory } from "vue-router";
import { getAuth } from "../services/auth";
import DashboardView from "../views/DashboardView.vue";
import LoginView from "../views/LoginView.vue";
import PanelView from "../views/PanelView.vue";
import RegisterView from "../views/RegisterView.vue";

// Rotas da aplicacao e regras de acesso por perfil.
const routes = [
  {
    path: "/",
    redirect: "/login"
  },
  {
    path: "/login",
    name: "login",
    component: LoginView,
    meta: { guestOnly: true }
  },
  {
    path: "/register",
    name: "register",
    component: RegisterView,
    meta: { guestOnly: true }
  },
  {
    path: "/dashboard",
    name: "dashboard",
    component: DashboardView,
    meta: { requiresAuth: true }
  },
  {
    path: "/painel/paciente",
    name: "patient-panel",
    component: PanelView,
    props: { mode: "patient" },
    meta: { requiresAuth: true, role: "patient" }
  },
  {
    path: "/painel/secretaria",
    name: "secretary-panel",
    component: PanelView,
    props: { mode: "secretary" },
    meta: { requiresAuth: true, role: "secretary" }
  },
  {
    path: "/painel/medico",
    name: "doctor-panel",
    component: PanelView,
    props: { mode: "doctor" },
    meta: { requiresAuth: true, role: "doctor" }
  }
];

// Historico HTML5 para SPA.
const router = createRouter({
  history: createWebHistory(),
  routes
});

// Protege rotas e redireciona conforme autenticacao.
router.beforeEach((to) => {
  const auth = getAuth();

  if (to.meta.requiresAuth && !auth.token) {
    return { name: "login" };
  }

  if (to.meta.role && auth.user?.role !== to.meta.role) {
    return { name: "dashboard" };
  }

  if (to.meta.guestOnly && auth.token) {
    return { name: "dashboard" };
  }

  return true;
});

export default router;
