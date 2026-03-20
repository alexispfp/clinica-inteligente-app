<script setup>
const props = defineProps({
  appointments: {
    type: Array,
    default: () => []
  },
  mode: {
    type: String,
    default: "patient"
  }
});

// Emite alteracoes de status para o container.
const emit = defineEmits(["status-change"]);

// Formata data no fuso da clinica.
function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo"
  }).format(new Date(value));
}
</script>

<template>
  <section class="card">
    <div class="section-heading">
      <h2>Agendamentos</h2>
      <p>Visualize consultas, status e alertas de clima.</p>
    </div>

    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Paciente</th>
            <th>Médico</th>
            <th>Especialidade</th>
            <th>Data</th>
            <th>Status</th>
            <th>Clima</th>
            <th v-if="mode !== 'patient'">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="appointment in appointments" :key="appointment.id">
            <td>{{ appointment.patientName }}</td>
            <td>{{ appointment.doctorName }}</td>
            <td>{{ appointment.specialty }}</td>
            <td>{{ formatDate(appointment.appointmentDate) }}</td>
            <td>
              <span class="status-badge" :data-status="appointment.status">{{ appointment.status }}</span>
            </td>
            <td>
              <span :class="appointment.weatherAlert?.willRain ? 'rain-alert' : 'normal-alert'">
                {{ appointment.weatherAlert?.description || "Sem alerta" }}
              </span>
            </td>
            <td v-if="mode !== 'patient'" class="actions">
              <button class="ghost-button" @click="emit('status-change', appointment.id, 'scheduled')">
                Confirmar
              </button>
              <button class="ghost-button" @click="emit('status-change', appointment.id, 'completed')">
                Concluir
              </button>
              <button class="ghost-button danger" @click="emit('status-change', appointment.id, 'canceled')">
                Cancelar
              </button>
            </td>
          </tr>
          <tr v-if="!appointments.length">
            <td :colspan="mode !== 'patient' ? 7 : 6">Nenhuma consulta encontrada.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
