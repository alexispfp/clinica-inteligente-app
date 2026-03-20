import { httpError } from "../utils/httpError.js";

// Consulta ViaCEP e normaliza o endereco retornado.
export async function getAddressByCep(rawCep) {
  const cep = String(rawCep || "").replace(/\D/g, "");

  if (cep.length !== 8) {
    throw httpError(400, "CEP inválido.");
  }

  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  if (!response.ok) {
    throw httpError(502, "Não foi possível consultar o CEP.");
  }

  const data = await response.json();
  if (data.erro) {
    throw httpError(404, "CEP não encontrado.");
  }

  return {
    cep,
    street: data.logradouro || "",
    neighborhood: data.bairro || "",
    city: data.localidade || "",
    state: data.uf || ""
  };
}
