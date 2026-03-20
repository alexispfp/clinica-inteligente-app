<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AppointmentForm from "../components/AppointmentForm.vue";
import AppointmentTable from "../components/AppointmentTable.vue";
import { apiFetch } from "../services/api";
import { clearAuth, getAuth } from "../services/auth";

const props = defineProps({
  mode: {
    type: String,
    required: true
  }
});

const router = useRouter();
// Estado global da sessao.
const auth = ref(getAuth());
const appointments = ref([]);
const patients = ref([]);
const doctors = ref([]);
const loading = ref(true);
const error = ref("");

// Computados para o painel atual.
const user = computed(() => auth.value.user);
const canRequestAppointment = computed(() => ["patient", "secretary"].includes(props.mode));

const panelTitle = computed(() => {
  if (props.mode === "secretary") {
    return "Painel da Secretaria";
  }

  if (props.mode === "doctor") {
    return "Painel Médico";
  }

  return "Painel do Paciente";
});

const panelDescription = computed(() => {
  if (props.mode === "secretary") {
    return "Gerencie todos os agendamentos da clínica e organize os atendimentos.";
  }

  if (props.mode === "doctor") {
    return "Administre apenas as consultas vinculadas ao seu login médico.";
  }

  return "Solicite novas consultas e acompanhe os agendamentos já cadastrados.";
});

// Carrega consultas e listas auxiliares.
async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    appointments.value = await apiFetch("/appointments");

    if (props.mode === "secretary") {
      patients.value = await apiFetch("/appointments/patients");
    }

    if (canRequestAppointment.value) {
      doctors.value = await apiFetch("/appointments/doctors");
    }
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

// Atualiza status e recarrega a lista.
async function updateStatus(id, status) {
  try {
    await apiFetch(`/appointments/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

// Encerra sessao local.
function logout() {
  clearAuth();
  router.push("/login");
}

// Garante que o usuario esta no painel correto.
onMounted(() => {
  if (user.value?.role !== props.mode) {
    router.replace("/dashboard");
    return;
  }

  loadData();
});
</script>

<template>
  <main class="dashboard-layout">
    <header class="dashboard-header">
      <div>
        <p class="eyebrow">{{ panelTitle }}</p>
        <h1>Bem-vindo, {{ user?.name }}</h1>
        <p class="hero-copy">{{ panelDescription }}</p>
      </div>
      <button class="ghost-button" @click="logout">Sair</button>
    </header>

    <p v-if="error" class="feedback error">{{ error }}</p>

    <section v-if="loading" class="card">
      <p>Carregando informações...</p>
    </section>

    <template v-else>
      <AppointmentForm
        v-if="canRequestAppointment"
        :patients="patients"
        :doctors="doctors"
        :mode="mode"
        :current-user="user"
        @created="loadData"
      />

      <AppointmentTable
        :appointments="appointments"
        :mode="mode"
        @status-change="updateStatus"
      />
    </template>
  </main>
</template>
