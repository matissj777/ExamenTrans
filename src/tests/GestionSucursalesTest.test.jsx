import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sucursalService } from '../api/entidadService';
import GestionSucursales from '../pages/GestionSucursales';

vi.mock('../api/entidadService', () => ({
    sucursalService: {
        listar: vi.fn(),
        crear: vi.fn(),
        eliminar: vi.fn(),
    },
}));

const mockSucursales = [
    {
        id: 1,
        nombre: 'Sede Central',
        ciudad: 'Santiago',
        direccion: 'Av. Alameda 100',
        telefono: '+56 2 2555 0100',
    },
    {
        id: 2,
        nombre: 'Sede Sur',
        ciudad: 'Puerto Varas',
        direccion: 'Santa Rosa 450',
        telefono: '+56 65 2555 0200',
    },
];

describe('GestionSucursales', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        sucursalService.listar.mockResolvedValue([]);
        sucursalService.crear.mockResolvedValue({});
        sucursalService.eliminar.mockResolvedValue(undefined);
    });

    describe('Nueva Sucursal', () => {
        it('renderiza campos nombre, ciudad, direccion y telefono', () => {
            render(<GestionSucursales />);

            expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/ciudad/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/direcci[oó]n/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/tel[eé]fono/i)).toBeInTheDocument();
        });

        it('campos escriben y boton "guardar" gatilla evento', async () => {
            const user = userEvent.setup();
            sucursalService.listar
                .mockResolvedValueOnce([])
                .mockResolvedValueOnce([
                    {
                        id: 3,
                        nombre: 'Sede Norte',
                        ciudad: 'Antofagasta',
                        direccion: 'Calle Prat 220',
                        telefono: '+56 55 2555 0300',
                    },
                ]);

            render(<GestionSucursales />);

            await user.type(screen.getByLabelText(/nombre/i), 'Sede Norte');
            await user.type(screen.getByLabelText(/ciudad/i), 'Antofagasta');
            await user.type(screen.getByLabelText(/direcci[oó]n/i), 'Calle Prat 220');
            await user.type(screen.getByLabelText(/tel[eé]fono/i), '+56 55 2555 0300');

            const botonGuardar = screen.getByRole('button', { name: /guardar registro/i });
            expect(botonGuardar).toBeInTheDocument();
            await user.click(botonGuardar);

            await waitFor(() => {
                expect(sucursalService.crear).toHaveBeenCalledTimes(1);
                expect(sucursalService.crear).toHaveBeenCalledWith(
                    expect.objectContaining({
                        nombre: 'Sede Norte',
                        ciudad: 'Antofagasta',
                        direccion: 'Calle Prat 220',
                        telefono: '+56 55 2555 0300',
                    }),
                );
            });
        });
    });


    describe('Tabla Sucursales', () => {
        it('renderiza filas con sus campos id, nombre, ciudad y direccion', async () => {
            sucursalService.listar.mockResolvedValueOnce(mockSucursales);

            render(<GestionSucursales />);

            const filaCentral = (await screen.findByText('Sede Central')).closest('tr');
            expect(filaCentral).not.toBeNull();

            const rowUtils = within(filaCentral);
            expect(rowUtils.getByText('1')).toBeInTheDocument();
            expect(rowUtils.getByText('Sede Central')).toBeInTheDocument();
            expect(rowUtils.getByText('Santiago')).toBeInTheDocument();
            expect(rowUtils.getByText('Av. Alameda 100')).toBeInTheDocument();
        });

        it('renderiza boton "eliminar" y gatilla evento', async () => {
            const user = userEvent.setup();
            sucursalService.listar
                .mockResolvedValueOnce(mockSucursales)
                .mockResolvedValueOnce([mockSucursales[1]]);

            render(<GestionSucursales />);

            const filaCentral = (await screen.findByText('Sede Central')).closest('tr');
            expect(filaCentral).not.toBeNull();

            const botonEliminar = within(filaCentral).getByRole('button', { name: /eliminar/i });
            expect(botonEliminar).toBeInTheDocument();
            await user.click(botonEliminar);

            await waitFor(() => {
                expect(sucursalService.eliminar).toHaveBeenCalledTimes(1);
                expect(sucursalService.eliminar).toHaveBeenCalledWith(1);
            });
        });
    });
});