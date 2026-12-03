import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    const status = error.response?.status;
    let mensajeLegible = status
      ? 'La solicitud al servidor no pudo completarse.'
      : 'Error de conexión con el servidor.';

    if (data) {
      if (data.detalles) {
        mensajeLegible = Object.entries(data.detalles)
          .map(([campo, msg]) => `${campo}: ${msg}`)
          .join(' | ');
      } else if (typeof data === 'string') {
        mensajeLegible = data;
      } else {
        mensajeLegible = data.mensaje || data.message || data.detail || data.title || data.error || mensajeLegible;
      }
    }

    const errorApi = new Error(status ? `${mensajeLegible} (HTTP ${status})` : mensajeLegible);
    errorApi.status = status;
    errorApi.response = error.response;
    return Promise.reject(errorApi);
  }
);

export default apiClient;