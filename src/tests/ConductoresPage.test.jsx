import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConductoresPage from '../pages/ConductoresPage';

const { clienteService } = vi.hoisted(() => ({
  clienteService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

vi.mock('../api/entidadService', () => ({
  clienteService,
  crearServicioCrud: () => clienteService,
}));

describe('ConductoresPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista los conductores recibidos del servicio', async () => {
    clienteService.listar.mockResolvedValueOnce([
      {
        id: 1,
        nombreCompleto: 'Diego Arancibia',
        licenciaConducir: 'CL-8877665',
        email: 'diego@example.cl',
        telefono: '+56977889900',
      },
    ]);

    render(<ConductoresPage />);

    expect(await screen.findByText('Diego Arancibia')).toBeInTheDocument();
    expect(screen.getByText('CL-8877665')).toBeInTheDocument();
  });

  it('registra un conductor y actualiza la lista', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValueOnce([]);
    clienteService.crear.mockResolvedValueOnce({
      id: 2,
      nombreCompleto: 'Ana Pérez',
      licenciaConducir: 'LIC-99887766',
      email: 'ana@example.com',
      telefono: '+56912345678',
    });

    render(<ConductoresPage />);

    await user.type(screen.getByLabelText('Nombre completo'), 'Ana Pérez');
    await user.type(screen.getByLabelText('Licencia de conducir'), 'LIC-99887766');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@example.com');
    await user.type(screen.getByLabelText('Teléfono'), '+56912345678');
    await user.click(screen.getByRole('button', { name: 'Guardar conductor' }));

    expect(await screen.findByText('Ana Pérez')).toBeInTheDocument();
    expect(clienteService.crear).toHaveBeenCalledWith({
      nombreCompleto: 'Ana Pérez',
      licenciaConducir: 'LIC-99887766',
      email: 'ana@example.com',
      telefono: '+56912345678',
    });
  });
});