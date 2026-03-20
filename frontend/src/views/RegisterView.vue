<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import AuthShell from "../components/AuthShell.vue";
import { apiFetch } from "../services/api";
import { saveAuth } from "../services/auth";

const router = useRouter();
// Estado do formulario de cadastro.
const form = reactive({
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "patient",
  specialty: ""
});
const error = ref("");
const loading = ref(false);

// Envia cadastro e autentica o usuario.
async function submit() {
  loading.value = true;
  error.value = "";

  try {
    const data = await apiFetch("/auth/register", {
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
      <h2>Criar conta</h2>
      <p>Cadastre pacientes, secretárias e médicos com acesso autenticado por JWT.</p>

      <form class="stack-form" @submit.prevent="submit">
        <label>
          Nome completo
          <input v-model="form.name" type="text" placeholder="Maria Souza" required />
        </label>

        <label>
          E-mail
          <input v-model="form.email" type="email" placeholder="maria@email.com" required />
        </label>

        <label>
          Telefone
          <input v-model="form.phone" type="text" placeholder="(11) 99999-9999" />
        </label>

        <label>
          Perfil
          <select v-model="form.role">
            <option value="patient">Paciente</option>
            <option value="secretary">Secretário(a)</option>
            <option value="doctor">Médico(a)</option>
          </select>
        </label>

        <label v-if="form.role === 'doctor'">
          Especialidade
          <input v-model="form.specialty" type="text" placeholder="Cardiologia" required />
        </label>

        <label>
          Senha
          <input v-model="form.password" type="password" placeholder="Crie uma senha segura" required />
        </label>

        <button class="primary-button" :disabled="loading">
          {{ loading ? "Salvando..." : "Criar conta" }}
        </button>
      </form>

      <p v-if="error" class="feedback error">{{ error }}</p>
      <p class="link-row">
        Já possui conta?
        <router-link to="/login">Entrar</router-link>
      </p>
    </div>
  </AuthShell>
</template>
