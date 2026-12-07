import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VehiculosPage from '../pages/VehiculosPage';

const { sucursalService, vehiculoService } = vi.hoisted(() => ({
  sucursalService: { listar: vi.fn() },
  vehiculoService: { listar: vi.fn(), crear: vi.fn() },
}));

vi.mock('../api/entidadService', () => ({ sucursalService, vehiculoService }));

const sucursal = { id: 4, nombre: 'AndesDrive Aeropuerto SCL' };

describe('VehiculosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sucursalService.listar.mockResolvedValue([sucursal]);
    vehiculoService.listar.mockResolvedValue([]);
  });

  it('muestra vehículos, estado y sucursal asignada', async () => {
    vehiculoService.listar.mockResolvedValueOnce([
      {
        id: 3,
        patente: 'SX-KL-42',
        marca: 'Subaru',
        modelo: 'Crosstrek AWD',
        anio: 2025,
        tarifaDiaria: 60000,
        estado: 'DISPONIBLE',
        sucursal,
      },
    ]);

    render(<VehiculosPage />);

    expect(await screen.findByText('SX-KL-42')).toBeInTheDocument();
    expect(screen.getByText('DISPONIBLE')).toBeInTheDocument();
    expect(screen.getByText('AndesDrive Aeropuerto SCL')).toBeInTheDocument();
  });

  it('valida el año y la tarifa con los mínimos aceptados por el backend', async () => {
    render(<VehiculosPage />);

    expect(await screen.findByLabelText('Año')).toHaveAttribute('min', '2018');
    expect(screen.getByLabelText('Tarifa diaria')).toHaveAttribute('min', '10000');
  });

  it('crea un vehículo enviando la sucursal como relación anidada', async () => {
    const user = userEvent.setup();
    const vehiculo = {
      id: 5,
      patente: 'AB-CD-12',
      marca: 'Toyota',
      modelo: 'Corolla',
      anio: 2026,
      tarifaDiaria: 50000,
      estado: 'DISPONIBLE',
      sucursal,
    };
    vehiculoService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([vehiculo]);
    vehiculoService.crear.mockResolvedValueOnce(vehiculo);

    render(<VehiculosPage />);

    await user.type(screen.getByLabelText('Patente'), 'AB-CD-12');
    await user.type(screen.getByLabelText('Marca'), 'Toyota');
    await user.type(screen.getByLabelText('Modelo'), 'Corolla');
    await user.type(screen.getByLabelText('Año'), '2026');
    await user.type(screen.getByLabelText('Tarifa diaria'), '50000');
    await user.selectOptions(screen.getByLabelText('Sucursal'), '4');
    await user.click(screen.getByRole('button', { name: 'Guardar vehículo' }));

    expect(vehiculoService.crear).toHaveBeenCalledWith({
      patente: 'AB-CD-12',
      marca: 'Toyota',
      modelo: 'Corolla',
      anio: 2026,
      tarifaDiaria: 50000,
      estado: 'DISPONIBLE',
      sucursal: { id: 4 },
    });
    expect(await screen.findByText('AB-CD-12')).toBeInTheDocument();
  });

  it('muestra el error HTTP del backend al crear un vehículo', async () => {
    const user = userEvent.setup();
    vehiculoService.crear.mockRejectedValueOnce(new Error('Patente duplicada (HTTP 400)'));

    render(<VehiculosPage />);

    await user.type(screen.getByLabelText('Patente'), 'SX-KL-42');
    await user.type(screen.getByLabelText('Marca'), 'Subaru');
    await user.type(screen.getByLabelText('Modelo'), 'Crosstrek');
    await user.type(screen.getByLabelText('Año'), '2025');
    await user.type(screen.getByLabelText('Tarifa diaria'), '60000');
    await user.selectOptions(screen.getByLabelText('Sucursal'), '4');
    await user.click(screen.getByRole('button', { name: 'Guardar vehículo' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Patente duplicada (HTTP 400)');
  });
});