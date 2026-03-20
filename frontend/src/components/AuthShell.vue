<template>
  <!-- Layout base das telas de autenticacao. -->
  <main class="auth-layout">
    <section class="hero-panel">
      <p class="eyebrow">Sistema de Atendimento Inteligente</p>
      <h1>Agendamentos seguros para uma clínica mais organizada.</h1>
      <p class="hero-copy">
        Cadastro, login, consultas com validação de horário, endereço por CEP e alerta de chuva
        em uma única aplicação web.
      </p>
    </section>
    <section class="form-panel">
      <slot />
    </section>
  </main>
</template>
