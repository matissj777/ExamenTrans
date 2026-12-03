import { afterEach, describe, expect, it } from 'vitest';
import apiClient from '../api/axiosConfig';

const adaptadorOriginal = apiClient.defaults.adapter;

describe('apiClient', () => {
  afterEach(() => {
    apiClient.defaults.adapter = adaptadorOriginal;
  });

  it('conserva el código HTTP y el mensaje de negocio de la API', async () => {
    apiClient.defaults.adapter = () => Promise.reject({
      response: {
        status: 400,
        data: { mensaje: 'La patente ya está registrada.' },
      },
    });

    await expect(apiClient.get('/vehiculos')).rejects.toMatchObject({
      message: 'La patente ya está registrada. (HTTP 400)',
      status: 400,
    });
  });

  it('expone errores de validación por campo', async () => {
    apiClient.defaults.adapter = () => Promise.reject({
      response: {
        status: 400,
        data: { detalles: { nombre: 'es obligatorio', ciudad: 'es obligatoria' } },
      },
    });

    await expect(apiClient.post('/sucursales', {})).rejects.toMatchObject({
      message: 'nombre: es obligatorio | ciudad: es obligatoria (HTTP 400)',
      status: 400,
    });
  });
});