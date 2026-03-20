<script setup>
import { reactive, ref, watch } from "vue";
import { apiFetch } from "../services/api";

const props = defineProps({
  patients: {
    type: Array,
    default: () => []
  },
  doctors: {
    type: Array,
    default: () => []
  },
  currentUser: {
    type: Object,
    default: null
  },
  mode: {
    type: String,
    default: "patient"
  }
});

const emit = defineEmits(["created"]);

// Estado do formulario de agendamento.
const form = reactive({
  patientId: "",
  doctorId: "",
  date: "",
  time: "",
  durationMinutes: 60,
  cep: "",
  street: "",
  neighborhood: "",
  city: "",
  state: "",
  notes: ""
});

const loading = ref(false);
const message = ref("");
const error = ref("");

// Texto dinamico conforme o perfil.
const formTitle = props.mode === "secretary" ? "Novo agendamento" : "Solicitar consulta";
const formDescription =
  props.mode === "secretary"
    ? "Cadastre uma consulta em nome do paciente e confirme o horário."
    : "Escolha o médico, informe os dados e envie a solicitação de consulta.";

// Busca endereco automaticamente ao digitar o CEP.
watch(
  () => form.cep,
  async (value) => {
    const cep = value.replace(/\D/g, "");
    if (cep.length !== 8) {
      return;
    }

    try {
      const address = await apiFetch(`/integrations/cep/${cep}`);
      form.street = address.street;
      form.neighborhood = address.neighborhood;
      form.city = address.city;
      form.state = address.state;
    } catch (err) {
      error.value = err.message;
    }
  }
);

// Envia o agendamento para a API.
async function submit() {
  loading.value = true;
  error.value = "";
  message.value = "";

  try {
    const payload = {
      patientId: props.mode === "secretary" ? form.patientId : props.currentUser?.id,
      doctorId: form.doctorId,
      date: form.date,
      time: form.time,
      durationMinutes: Number(form.durationMinutes),
      cep: form.cep,
      notes: form.notes
    };

    const appointment = await apiFetch("/appointments", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    const prefix = props.mode === "secretary" ? "Consulta criada." : "Solicitacao enviada.";
    message.value = appointment.weatherAlert?.description
      ? `${prefix} ${appointment.weatherAlert.description}`
      : prefix;

    Object.assign(form, {
      patientId: "",
      doctorId: "",
      date: "",
      time: "",
      durationMinutes: 60,
      cep: "",
      street: "",
      neighborhood: "",
      city: "",
      state: "",
      notes: ""
    });

    emit("created");
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="card">
    <div class="section-heading">
      <h2>{{ formTitle }}</h2>
      <p>{{ formDescription }}</p>
    </div>

    <form class="form-grid" @submit.prevent="submit">
      <label v-if="mode === 'secretary'">
        Paciente
        <select v-model="form.patientId" required>
          <option disabled value="">Selecione um paciente</option>
          <option v-for="patient in patients" :key="patient._id" :value="patient._id">
            {{ patient.name }} - {{ patient.email }}
          </option>
        </select>
      </label>

      <label>
        Médico
        <select v-model="form.doctorId" required>
          <option disabled value="">Selecione um médico</option>
          <option v-for="doctor in doctors" :key="doctor._id" :value="doctor._id">
            {{ doctor.name }}{{ doctor.specialty ? ` - ${doctor.specialty}` : "" }}
          </option>
        </select>
      </label>

      <label>
        Data
        <input v-model="form.date" type="date" required />
      </label>

      <label>
        Horário
        <input v-model="form.time" type="time" required />
      </label>

      <label>
        Duração (min)
        <input v-model="form.durationMinutes" type="number" min="30" step="30" required />
      </label>

      <label>
        CEP
        <input v-model="form.cep" type="text" placeholder="00000-000" maxlength="9" required />
      </label>

      <label>
        Rua
        <input :value="form.street" type="text" disabled />
      </label>

      <label>
        Bairro
        <input :value="form.neighborhood" type="text" disabled />
      </label>

      <label>
        Cidade
        <input :value="form.city" type="text" disabled />
      </label>

      <label>
        UF
        <input :value="form.state" type="text" disabled />
      </label>

      <label class="full-width">
        Observações
        <textarea v-model="form.notes" rows="3" placeholder="Anotações importantes para a consulta"></textarea>
      </label>

      <button class="primary-button full-width" :disabled="loading">
        {{ loading ? "Salvando..." : "Agendar consulta" }}
      </button>
    </form>

    <p v-if="message" class="feedback success">{{ message }}</p>
    <p v-if="error" class="feedback error">{{ error }}</p>
  </section>
</template>
