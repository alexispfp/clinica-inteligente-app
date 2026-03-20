import { env } from "../config/env.js";
import { isSameUtcDay } from "../utils/date.js";

// Consulta previsao do OpenWeatherMap e indica chance de chuva.
export async function getRainForecastForDate({ city, date }) {
  if (!env.openWeatherApiKey || !city) {
    return {
      willRain: false,
      description: "Previsão indisponível. Configure a chave da API de clima."
    };
  }

  const url = new URL("https://api.openweathermap.org/data/2.5/forecast");
  url.searchParams.set("q", `${city},BR`);
  url.searchParams.set("appid", env.openWeatherApiKey);
  url.searchParams.set("units", "metric");
  url.searchParams.set("lang", "pt_br");

  const response = await fetch(url);
  if (!response.ok) {
    return {
      willRain: false,
      description: "Não foi possível consultar a previsão do tempo."
    };
  }

  const data = await response.json();
  const targetDate = new Date(date);
  const matchingEntries = (data.list || []).filter((entry) =>
    isSameUtcDay(new Date(entry.dt_txt), targetDate)
  );

  const rainyEntry = matchingEntries.find((entry) =>
    (entry.weather || []).some((item) => item.main?.toLowerCase().includes("rain"))
  );

  if (!matchingEntries.length) {
    return {
      willRain: false,
      description: "Sem previsão detalhada disponível para a data selecionada."
    };
  }

  if (rainyEntry) {
    return {
      willRain: true,
      description: `Há previsão de chuva: ${rainyEntry.weather?.[0]?.description || "chuva"}`
    };
  }

  return {
    willRain: false,
    description: "Sem previsão de chuva para a data da consulta."
  };
}
