import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ConductoresPage from '../pages/ConductoresPage';

const mockClienteService = vi.hoisted(() => ({
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
}));

vi.mock('../api/entidadService', () => ({
    clienteService: mockClienteService,
    crearServicioCrud: vi.fn(() => mockClienteService),
}));

describe('ConductoresPage - Validación cliente y limpieza de espacios', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockClienteService.listar.mockResolvedValue([]);
        mockClienteService.crear.mockResolvedValue({});
    });

    it('marca los 4 campos como inválidos con aria-invalid y aria-describedby si se envía vacío', async () => {
        const user = userEvent.setup();
        render(<ConductoresPage />);

        const botonGuardar = await screen.findByRole('button', { name: /guardar conductor/i });
        await waitFor(() => expect(botonGuardar).toBeEnabled());

        await user.click(botonGuardar);

        expect(mockClienteService.crear).not.toHaveBeenCalled();

        const idsCampos = ['nombreCompleto', 'licenciaConducir', 'email', 'telefono'];
        for (const id of idsCampos) {
            const input = document.getElementById(id);
            expect(input).toHaveAttribute('aria-invalid', 'true');
            expect(input).toHaveAttribute('aria-describedby', `${id}-error`);
            expect(document.getElementById(`${id}-error`)).toHaveTextContent('Completa este campo.');
        }
    });

    it('rechaza entradas compuestas únicamente por espacios o tabulaciones', async () => {
        const user = userEvent.setup();
        render(<ConductoresPage />);

        const botonGuardar = await screen.findByRole('button', { name: /guardar conductor/i });
        await waitFor(() => expect(botonGuardar).toBeEnabled());

        await user.type(screen.getByLabelText(/nombre completo/i), '   ');
        await user.type(screen.getByLabelText(/licencia de conducir/i), '\t  ');
        await user.type(screen.getByLabelText(/correo electr[oó]nico/i), '    ');
        await user.type(screen.getByLabelText(/tel[eé]fono/i), '  ');

        await user.click(botonGuardar);

        expect(mockClienteService.crear).not.toHaveBeenCalled();
        expect(screen.getAllByText('Completa este campo.')).toHaveLength(4);
    });

    it('valida solo los campos faltantes sin marcar errores en los que ya tienen contenido válido', async () => {
        const user = userEvent.setup();
        render(<ConductoresPage />);

        const botonGuardar = await screen.findByRole('button', { name: /guardar conductor/i });
        await waitFor(() => expect(botonGuardar).toBeEnabled());

        await user.type(screen.getByLabelText(/nombre completo/i), 'Ana Pérez');
        await user.type(screen.getByLabelText(/correo electr[oó]nico/i), 'ana@example.com');
        await user.click(botonGuardar);

        expect(mockClienteService.crear).not.toHaveBeenCalled();
        expect(screen.getByLabelText(/nombre completo/i)).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText(/correo electr[oó]nico/i)).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText(/licencia de conducir/i)).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByLabelText(/tel[eé]fono/i)).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getAllByText('Completa este campo.')).toHaveLength(2);
    });

    it('muestra error específico de formato de correo cuando typeMismatch es verdadero y conserva otros valores', async () => {
        const user = userEvent.setup();
        render(<ConductoresPage />);

        const botonGuardar = await screen.findByRole('button', { name: /guardar conductor/i });
        await waitFor(() => expect(botonGuardar).toBeEnabled());

        await user.type(screen.getByLabelText(/nombre completo/i), 'Ana Pérez');
        await user.type(screen.getByLabelText(/licencia de conducir/i), 'LIC-99887766');
        await user.type(screen.getByLabelText(/correo electr[oó]nico/i), 'ana-sin-arroba');
        await user.type(screen.getByLabelText(/tel[eé]fono/i), '+56912345678');

        await user.click(botonGuardar);

        expect(mockClienteService.crear).not.toHaveBeenCalled();
        const inputEmail = screen.getByLabelText(/correo electr[oó]nico/i);
        expect(inputEmail).toHaveAttribute('aria-invalid', 'true');
        expect(
            screen.getByText('Ingresa un correo válido, por ejemplo ana@example.com.'),
        ).toBeInTheDocument();
    });

    it('limpia el error individualmente al editar un campo sin borrar los errores de los demás', async () => {
        const user = userEvent.setup();
        render(<ConductoresPage />);

        const botonGuardar = await screen.findByRole('button', { name: /guardar conductor/i });
        await waitFor(() => expect(botonGuardar).toBeEnabled());

        await user.click(botonGuardar);
        expect(screen.getAllByText('Completa este campo.')).toHaveLength(4);

        const inputNombre = screen.getByLabelText(/nombre completo/i);
        await user.type(inputNombre, 'A');

        expect(inputNombre).toHaveAttribute('aria-invalid', 'false');
        expect(inputNombre).not.toHaveAttribute('aria-describedby');
        // Los otros 3 campos siguen mostrando su error hasta que el usuario los edite
        expect(screen.getAllByText('Completa este campo.')).toHaveLength(3);
    });

    it('recorta espacios al inicio y al final (trim) antes de enviar los datos a crear()', async () => {
        const user = userEvent.setup();
        mockClienteService.crear.mockResolvedValueOnce({
            id: 10,
            nombreCompleto: 'María José Silva',
            licenciaConducir: 'LIC-778899',
            email: 'maria@example.com',
            telefono: '+56922334455',
        });

        render(<ConductoresPage />);

        const botonGuardar = await screen.findByRole('button', { name: /guardar conductor/i });
        await waitFor(() => expect(botonGuardar).toBeEnabled());

        await user.type(screen.getByLabelText(/nombre completo/i), '   María José Silva   ');
        await user.type(screen.getByLabelText(/licencia de conducir/i), '  LIC-778899  ');
        await user.type(screen.getByLabelText(/correo electr[oó]nico/i), '  maria@example.com  ');
        await user.type(screen.getByLabelText(/tel[eé]fono/i), '  +56922334455  ');

        await user.click(botonGuardar);

        await waitFor(() => {
            expect(mockClienteService.crear).toHaveBeenCalledTimes(1);
            expect(mockClienteService.crear).toHaveBeenCalledWith({
                nombreCompleto: 'María José Silva',
                licenciaConducir: 'LIC-778899',
                email: 'maria@example.com',
                telefono: '+56922334455',
            });
        });
    });
});