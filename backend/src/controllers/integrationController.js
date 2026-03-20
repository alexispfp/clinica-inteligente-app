import { getAddressByCep } from "../services/cepService.js";
import { getRainForecastForDate } from "../services/weatherService.js";
import { getIsoDate, getString } from "../utils/validation.js";

// Consulta CEP via servico externo.
export async function lookupCep(req, res, next) {
  try {
    const address = await getAddressByCep(req.params.cep);
    res.json(address);
  } catch (error) {
    next(error);
  }
}

// Consulta previsao de chuva por cidade e data.
export async function lookupWeather(req, res, next) {
  try {
    const city = getString(req.query.city, "Cidade", { max: 120 });
    const date = getIsoDate(req.query.date, "Data");
    const forecast = await getRainForecastForDate({
      city,
      date: new Date(`${date}T12:00:00Z`)
    });

    res.json({
      city,
      date,
      ...forecast
    });
  } catch (error) {
    next(error);
  }
}
