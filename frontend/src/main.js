import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./styles.css";

// Inicializa a aplicacao Vue com roteamento.
createApp(App).use(router).mount("#app");
