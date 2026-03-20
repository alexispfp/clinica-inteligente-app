// Helper para propagar erros HTTP com status.
export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
