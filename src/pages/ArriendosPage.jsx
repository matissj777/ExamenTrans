import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { arriendoService, clienteService, vehiculoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const formularioVacio = {
  clienteId: '',
  vehiculoId: '',
  diasArriendo: '',
  fechaInicio: '',
  fechaFin: '',
};

const formatoPesos = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export default function ArriendosPage() {
  const [arriendos, setArriendos] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const vehiculosDisponibles = vehiculos.filter(
    (vehiculo) => vehiculo.estado?.toUpperCase() === 'DISPONIBLE',
  );

  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const [listaArriendos, listaClientes, listaVehiculos] = await Promise.all([
        arriendoService.listar(),
        clienteService.listar(),
        vehiculoService.listar(),
      ]);
      setArriendos(listaArriendos);
      setClientes(listaClientes);
      setVehiculos(listaVehiculos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
  }

  async function crearArriendo(evento) {
    evento.preventDefault();
    setError('');
    if (
      formulario.fechaInicio && formulario.fechaFin
      && formulario.fechaFin < formulario.fechaInicio
    ) {
      setError('La fecha de devolución no puede ser anterior a la fecha de retiro.');
      return;
    }
    setProcesando(true);
    try {
      const payload = {
        diasArriendo: Number(formulario.diasArriendo),
        cliente: { id: Number(formulario.clienteId) },
        vehiculo: { id: Number(formulario.vehiculoId) },
      };
      if (formulario.fechaInicio) payload.fechaInicio = formulario.fechaInicio;
      if (formulario.fechaFin) payload.fechaFin = formulario.fechaFin;

      await arriendoService.crear(payload);
      setFormulario(formularioVacio);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  return (
    <section aria-labelledby="titulo-arriendos">
      <h2 id="titulo-arriendos" className="mb-3">Contratos de arriendo</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />
      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Header as="h3" className="h5">Nuevo contrato</Card.Header>
            <Card.Body>
              <Form onSubmit={crearArriendo}>
                <fieldset disabled={
                  procesando || cargando || clientes.length === 0 || vehiculosDisponibles.length === 0
                }>
                  <Form.Group controlId="clienteId" className="mb-3">
                    <Form.Label>Cliente</Form.Label>
                    <Form.Select name="clienteId" value={formulario.clienteId} onChange={cambiarCampo} required>
                      <option value="">Selecciona un conductor</option>
                      {clientes.map((cliente) => (
                        <option key={cliente.id} value={cliente.id}>{cliente.nombreCompleto}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                  <Form.Group controlId="vehiculoId" className="mb-3">
                    <Form.Label>Vehículo</Form.Label>
                    <Form.Select name="vehiculoId" value={formulario.vehiculoId} onChange={cambiarCampo} required>
                      <option value="">Selecciona un vehículo</option>
                      {vehiculosDisponibles.map((vehiculo) => (
                        <option key={vehiculo.id} value={vehiculo.id}>
                          {vehiculo.patente} — {vehiculo.marca} {vehiculo.modelo}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Text className="text-muted">
                      Solo se muestran vehículos disponibles; el servidor confirma la disponibilidad al guardar.
                    </Form.Text>
                  </Form.Group>
                  <Form.Group controlId="diasArriendo" className="mb-3">
                    <Form.Label>Días de arriendo</Form.Label>
                    <Form.Control
                      name="diasArriendo"
                      type="number"
                      min="1"
                      step="1"
                      value={formulario.diasArriendo}
                      onChange={cambiarCampo}
                      required
                    />
                  </Form.Group>
                  <Form.Group controlId="fechaInicio" className="mb-3">
                    <Form.Label>Fecha de retiro</Form.Label>
                    <Form.Control
                      name="fechaInicio"
                      type="date"
                      value={formulario.fechaInicio}
                      onChange={cambiarCampo}
                    />
                  </Form.Group>
                  <Form.Group controlId="fechaFin" className="mb-3">
                    <Form.Label>Fecha de devolución</Form.Label>
                    <Form.Control
                      name="fechaFin"
                      type="date"
                      value={formulario.fechaFin}
                      onChange={cambiarCampo}
                    />
                  </Form.Group>
                  <Button type="submit" variant="success" className="w-100">
                    Crear arriendo
                  </Button>
                </fieldset>
                {!cargando && clientes.length === 0 && (
                  <p className="text-muted mt-2 mb-0">
                    Registra al menos un conductor antes de crear contratos.
                  </p>
                )}
                {!cargando && clientes.length > 0 && vehiculosDisponibles.length === 0 && (
                  <p className="text-muted mt-2 mb-0">No hay vehículos disponibles para arrendar.</p>
                )}
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h3" className="h5">Arriendos registrados</Card.Header>
            <Card.Body>
              {cargando && (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" aria-label="Cargando arriendos" />
                </div>
              )}
              {!cargando && arriendos?.length === 0 && <p>No hay arriendos registrados.</p>}
              {!cargando && arriendos?.length > 0 && (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th scope="col">ID</th>
                      <th scope="col">Cliente</th>
                      <th scope="col">Vehículo</th>
                      <th scope="col">Días</th>
                      <th scope="col">Fechas</th>
                      <th scope="col">Total</th>
                      <th scope="col">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {arriendos.map((arriendo) => (
                      <tr key={arriendo.id}>
                        <td>{arriendo.id}</td>
                        <td>{arriendo.cliente?.nombreCompleto || '—'}</td>
                        <td>{arriendo.vehiculo?.patente || '—'}</td>
                        <td>{arriendo.diasArriendo}</td>
                        <td>{arriendo.fechaInicio || '—'} / {arriendo.fechaFin || '—'}</td>
                        <td>{formatoPesos.format(arriendo.montoTotal || 0)}</td>
                        <td>{arriendo.estado || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </section>
  );
}