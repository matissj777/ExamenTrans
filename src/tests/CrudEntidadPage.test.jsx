import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sucursalService } from '../api/entidadService';
import CrudEntidadPage from '../pages/CrudEntidadPage';

vi.mock('../api/entidadService', () => ({
  sucursalService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('CrudEntidadPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it('renderiza la lista de registros obtenida desde el backend', async () => {
    sucursalService.listar.mockResolvedValueOnce([
      { id: 1, nombre: 'Sede Central', ciudad: 'Santiago', direccion: 'Av. Alameda 100' },
    ]);

    render(<CrudEntidadPage />);

    expect(await screen.findByText('Sede Central')).toBeInTheDocument();
    expect(screen.getByText('Santiago')).toBeInTheDocument();
  });

  it('envía los datos del formulario y recarga la tabla', async () => {
    const user = userEvent.setup();
    sucursalService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 2, nombre: 'Sede Sur', ciudad: 'Puerto Varas', direccion: 'Santa Rosa 450' },
      ]);
    sucursalService.crear.mockResolvedValueOnce({ id: 2 });

    render(<CrudEntidadPage />);

    await user.type(screen.getByLabelText(/Nombre/i), 'Sede Sur');
    await user.type(screen.getByLabelText(/Ciudad/i), 'Puerto Varas');
    await user.type(screen.getByLabelText(/Dirección/i), 'Santa Rosa 450');
    await user.type(screen.getByLabelText(/Teléfono/i), '+56912345678');
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    await waitFor(() => {
      expect(sucursalService.crear).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText('Sede Sur')).toBeInTheDocument();
  });

  it('muestra alerta de error cuando el backend rechaza la operación', async () => {
    const user = userEvent.setup();
    sucursalService.listar.mockResolvedValueOnce([]);
    sucursalService.crear.mockRejectedValueOnce(new Error('nombre: El nombre es obligatorio'));

    render(<CrudEntidadPage />);

    await user.type(screen.getByLabelText('Nombre'), 'Sucursal Prueba');
    await user.type(screen.getByLabelText('Ciudad / Comuna'), 'Santiago');
    await user.type(screen.getByLabelText('Dirección'), 'Av. Ejemplo 123');
    await user.type(screen.getByLabelText('Teléfono'), '+56912345678');
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('El nombre es obligatorio');
  });

  it('no envía una sucursal con campos obligatorios vacíos', async () => {
    const user = userEvent.setup();
    sucursalService.listar.mockResolvedValueOnce([]);

    render(<CrudEntidadPage />);

    await user.click(screen.getByRole('button', { name: /guardar registro/i }));

    expect(sucursalService.crear).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Nombre')).toBeRequired();
    expect(screen.getByLabelText('Ciudad / Comuna')).toBeRequired();
    expect(screen.getByLabelText('Dirección')).toBeRequired();
    expect(screen.getByLabelText('Teléfono')).toBeRequired();
  });

  it('rechaza valores compuestos solo por espacios', async () => {
    const user = userEvent.setup();
    sucursalService.listar.mockResolvedValueOnce([]);

    render(<CrudEntidadPage />);

    await user.type(screen.getByLabelText('Nombre'), '   ');
    await user.type(screen.getByLabelText('Ciudad / Comuna'), 'Santiago');
    await user.type(screen.getByLabelText('Dirección'), 'Av. Ejemplo 123');
    await user.type(screen.getByLabelText('Teléfono'), '+56912345678');
    await user.click(screen.getByRole('button', { name: /guardar registro/i }));

    expect(sucursalService.crear).not.toHaveBeenCalled();
    expect(await screen.findByRole('alert')).toHaveTextContent('Completa todos los campos de la sucursal.');
  });

  it('distingue un error de conexión de una lista vacía', async () => {
    sucursalService.listar.mockRejectedValueOnce(new Error('Error de conexión con el servidor.'));

    render(<CrudEntidadPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Error de conexión con el servidor.');
    expect(screen.queryByText('No hay registros disponibles.')).not.toBeInTheDocument();
  });
});