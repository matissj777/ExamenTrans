import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ArriendosPage from '../pages/ArriendosPage';

const { arriendoService, clienteService, vehiculoService } = vi.hoisted(() => ({
  arriendoService: { listar: vi.fn(), crear: vi.fn() },
  clienteService: { listar: vi.fn() },
  vehiculoService: { listar: vi.fn() },
}));

vi.mock('../api/entidadService', () => ({
  arriendoService,
  clienteService,
  vehiculoService,
}));

const cliente = { id: 7, nombreCompleto: 'Diego Arancibia' };
const vehiculo = {
  id: 8,
  patente: 'SX-KL-42',
  marca: 'Subaru',
  modelo: 'Crosstrek AWD',
  tarifaDiaria: 60000,
  estado: 'DISPONIBLE',
  sucursal: { id: 4, nombre: 'AndesDrive Aeropuerto SCL' },
};

describe('ArriendosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clienteService.listar.mockResolvedValue([cliente]);
    vehiculoService.listar.mockResolvedValue([vehiculo]);
    arriendoService.listar.mockResolvedValue([]);
  });

  it('lista contratos con cliente, vehículo y total calculado', async () => {
    arriendoService.listar.mockResolvedValueOnce([
      {
        id: 10,
        fechaInicio: '2026-12-01',
        fechaFin: '2026-12-05',
        diasArriendo: 4,
        montoTotal: 240000,
        estado: 'ACTIVO',
        cliente,
        vehiculo,
      },
    ]);

    render(<ArriendosPage />);

    const fila = await screen.findByRole('row', { name: /Diego Arancibia/ });
    expect(fila).toHaveTextContent('SX-KL-42');
    expect(fila).toHaveTextContent('ACTIVO');
    expect(fila).toHaveTextContent(/240/);
  });

  it('crea un contrato con las relaciones anidadas y refresca los datos', async () => {
    const user = userEvent.setup();
    const contrato = {
      id: 11,
      fechaInicio: '2026-12-10',
      fechaFin: '2026-12-13',
      diasArriendo: 3,
      montoTotal: 180000,
      estado: 'ACTIVO',
      cliente,
      vehiculo,
    };
    arriendoService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([contrato]);
    vehiculoService.listar
      .mockResolvedValueOnce([vehiculo])
      .mockResolvedValueOnce([{ ...vehiculo, estado: 'ARRENDADO' }]);
    arriendoService.crear.mockResolvedValueOnce(contrato);

    render(<ArriendosPage />);

    await screen.findByRole('option', { name: 'Diego Arancibia' });
    await user.selectOptions(screen.getByLabelText('Cliente'), '7');
    await user.selectOptions(screen.getByLabelText('Vehículo'), '8');
    await user.type(screen.getByLabelText('Días de arriendo'), '3');
    await user.type(screen.getByLabelText('Fecha de retiro'), '2026-12-10');
    await user.type(screen.getByLabelText('Fecha de devolución'), '2026-12-13');
    await user.click(screen.getByRole('button', { name: 'Crear arriendo' }));

    expect(arriendoService.crear).toHaveBeenCalledWith({
      diasArriendo: 3,
      fechaInicio: '2026-12-10',
      fechaFin: '2026-12-13',
      cliente: { id: 7 },
      vehiculo: { id: 8 },
    });
    expect(await screen.findByText('ACTIVO')).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /ARRENDADO/ })).not.toBeInTheDocument();
    expect(screen.getByText('No hay vehículos disponibles para arrendar.')).toBeInTheDocument();
  });

  it('muestra el error HTTP del backend si el vehículo deja de estar disponible', async () => {
    const user = userEvent.setup();
    vehiculoService.listar.mockResolvedValueOnce([vehiculo]);
    arriendoService.crear.mockRejectedValueOnce(
      new Error('El vehículo con patente SX-KL-42 no está disponible (HTTP 400)'),
    );

    render(<ArriendosPage />);

    await screen.findByRole('option', { name: 'Diego Arancibia' });
    await user.selectOptions(screen.getByLabelText('Cliente'), '7');
    await user.selectOptions(screen.getByLabelText('Vehículo'), '8');
    await user.type(screen.getByLabelText('Días de arriendo'), '3');
    await user.click(screen.getByRole('button', { name: 'Crear arriendo' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('no está disponible (HTTP 400)');
  });

  it('rechaza una fecha de devolución anterior a la fecha de retiro', async () => {
    const user = userEvent.setup();

    render(<ArriendosPage />);

    await screen.findByRole('option', { name: 'Diego Arancibia' });
    await user.selectOptions(screen.getByLabelText('Cliente'), '7');
    await user.selectOptions(screen.getByLabelText('Vehículo'), '8');
    await user.type(screen.getByLabelText('Días de arriendo'), '3');
    await user.type(screen.getByLabelText('Fecha de retiro'), '2026-12-10');
    await user.type(screen.getByLabelText('Fecha de devolución'), '2026-12-09');
    await user.click(screen.getByRole('button', { name: 'Crear arriendo' }));

    expect(arriendoService.crear).not.toHaveBeenCalled();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La fecha de devolución no puede ser anterior a la fecha de retiro.',
    );
  });
});