// Converte erros do Axios / ErrorResponse da API em algo pronto para a interface.
export function parseApiError(err) {
  if (!err?.response) {
    const network = err?.request || err?.code === 'ERR_NETWORK' || !err?.message;
    return {
      message: network
        ? 'Não foi possível conectar ao servidor. Tente novamente em instantes.'
        : err.message,
      fieldErrors: {},
      status: null,
    };
  }

  const raw = err.response.data;
  const data = raw && typeof raw === 'object' ? raw : {};
  const text = typeof raw === 'string' && raw.trim() && raw.length < 200 ? raw.trim() : ''; // ex.: "Invalid CORS request"
  const fieldErrors = data.fieldErrors || {};
  const hasFields = Object.keys(fieldErrors).length > 0;

  // No ErrorResponse da API, `error` traz o texto em português e `message` o termo técnico ("Not Found").
  const message =
    data.error || (hasFields ? 'Campos inválidos' : data.message) || text || 'Algo deu errado. Tente novamente.';
  return { message, fieldErrors, status: err.response.status };
}
