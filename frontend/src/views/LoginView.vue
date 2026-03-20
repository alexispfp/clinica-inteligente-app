<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import AuthShell from "../components/AuthShell.vue";
import { apiFetch } from "../services/api";
import { saveAuth } from "../services/auth";

const router = useRouter();
// Estado do formulario de login.
const form = reactive({
  email: "",
  password: ""
});
const error = ref("");
const loading = ref(false);

// Envia credenciais e salva a sessao.
async function submit() {
  loading.value = true;
  error.value = "";

  try {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(form)
    });

    saveAuth(data);
    router.push("/dashboard");
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <AuthShell>
    <div class="auth-card">
      <h2>Entrar</h2>
      <p>Acesse com seu e-mail e senha para gerenciar consultas.</p>

      <form class="stack-form" @submit.prevent="submit">
        <label>
          E-mail
          <input v-model="form.email" type="email" placeholder="voce@clinica.com" required />
        </label>

        <label>
          Senha
          <input v-model="form.password" type="password" placeholder="********" required />
        </label>

        <button class="primary-button" :disabled="loading">
          {{ loading ? "Entrando..." : "Entrar" }}
        </button>
      </form>

      <p v-if="error" class="feedback error">{{ error }}</p>
      <p class="link-row">
        Ainda não tem conta?
        <router-link to="/register">Cadastre-se</router-link>
      </p>
    </div>
  </AuthShell>
</template>
