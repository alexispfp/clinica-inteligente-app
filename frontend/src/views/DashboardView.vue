<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { getAuth } from "../services/auth";

const router = useRouter();

// Redireciona para o painel conforme o perfil.
onMounted(() => {
  const auth = getAuth();
  const role = auth.user?.role;

  if (role === "secretary") {
    router.replace("/painel/secretaria");
    return;
  }

  if (role === "doctor") {
    router.replace("/painel/medico");
    return;
  }

  router.replace("/painel/paciente");
});
</script>

<template>
  <main class="dashboard-layout">
    <section class="card">
      <p>Redirecionando para o painel correto...</p>
    </section>
  </main>
</template>
