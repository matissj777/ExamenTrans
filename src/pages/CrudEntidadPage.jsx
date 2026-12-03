import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { sucursalService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

export default function CrudEntidadPage() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState({
    nombre: '',
    ciudad: '',
    direccion: '',
    telefono: '',
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await sucursalService.listar();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (evento) => {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
  };

  const handleSubmit = async (evento) => {
    evento.preventDefault();
    const datos = Object.fromEntries(
      Object.entries(formulario).map(([campo, valor]) => [campo, valor.trim()]),
    );
    if (Object.values(datos).some((valor) => !valor)) {
      setError('Completa todos los campos de la sucursal.');
      return;
    }

    setProcesando(true);
    try {
      setError('');
      await sucursalService.crear(datos);
      setFormulario({ nombre: '', ciudad: '', direccion: '', telefono: '' });
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const handleEliminar = async (id) => {
    setProcesando(true);
    try {
      setError('');
      await sucursalService.eliminar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Gestión de Sucursales</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nueva Sucursal</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <fieldset disabled={procesando || cargando}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="nombre">Nombre</Form.Label>
                  <Form.Control
                    id="nombre"
                    name="nombre"
                    value={formulario.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Sucursal Centro"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="ciudad">Ciudad / Comuna</Form.Label>
                  <Form.Control
                    id="ciudad"
                    name="ciudad"
                    value={formulario.ciudad}
                    onChange={handleChange}
                    placeholder="Ej: Santiago"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="direccion">Dirección</Form.Label>
                  <Form.Control
                    id="direccion"
                    name="direccion"
                    value={formulario.direccion}
                    onChange={handleChange}
                    placeholder="Ej: Av. Principal 123"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="telefono">Teléfono</Form.Label>
                  <Form.Control
                    id="telefono"
                    name="telefono"
                    value={formulario.telefono}
                    onChange={handleChange}
                    placeholder="Ej: +56912345678"
                    required
                  />
                </Form.Group>

                <Button type="submit" variant="success" className="w-100">
                  Guardar Registro
                </Button>
                </fieldset>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Registros Existentes</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" aria-label="Cargando sucursales" />
                </div>
              ) : error ? (
                <Button variant="outline-primary" onClick={cargarDatos} disabled={procesando}>
                  Reintentar carga
                </Button>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Ciudad</th>
                      <th>Dirección</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center text-muted">
                          No hay registros disponibles.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.nombre}</td>
                          <td>{item.ciudad || item.comuna}</td>
                          <td>{item.direccion}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              disabled={procesando}
                              onClick={() => handleEliminar(item.id)}
                            >
                              Eliminar
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}