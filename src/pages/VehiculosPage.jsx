  import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { sucursalService, vehiculoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const formularioVacio = {
  patente: '',
  marca: '',
  modelo: '',
  anio: '',
  tarifaDiaria: '',
  sucursalId: '',
};

const formatoPesos = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export default function VehiculosPage() {
  const [vehiculos, setVehiculos] = useState(null);
  const [sucursales, setSucursales] = useState([]);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const [listaVehiculos, listaSucursales] = await Promise.all([
        vehiculoService.listar(),
        sucursalService.listar(),
      ]);
      setVehiculos(listaVehiculos);
      setSucursales(listaSucursales);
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

  async function crearVehiculo(evento) {
    evento.preventDefault();
    setError('');
    setProcesando(true);
    try {
      await vehiculoService.crear({
        patente: formulario.patente.trim().toUpperCase(),
        marca: formulario.marca.trim(),
        modelo: formulario.modelo.trim(),
        anio: Number(formulario.anio),
        tarifaDiaria: Number(formulario.tarifaDiaria),
        estado: 'DISPONIBLE',
        sucursal: { id: Number(formulario.sucursalId) },
      });
      setFormulario(formularioVacio);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  return (
    <section aria-labelledby="titulo-vehiculos">
      <h2 id="titulo-vehiculos" className="mb-3">Flota vehicular</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />
      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Header as="h3" className="h5">Registrar vehículo</Card.Header>
            <Card.Body>
              <Form onSubmit={crearVehiculo}>
                <fieldset disabled={procesando || cargando || sucursales.length === 0}>
                  <Form.Group controlId="patente" className="mb-3">
                    <Form.Label>Patente</Form.Label>
                    <Form.Control
                      name="patente"
                      value={formulario.patente}
                      onChange={cambiarCampo}
                      placeholder="Ej: SX-KL-42"
                      required
                    />
                  </Form.Group>
                  <Form.Group controlId="marca" className="mb-3">
                    <Form.Label>Marca</Form.Label>
                    <Form.Control name="marca" value={formulario.marca} onChange={cambiarCampo} required />
                  </Form.Group>
                  <Form.Group controlId="modelo" className="mb-3">
                    <Form.Label>Modelo</Form.Label>
                    <Form.Control name="modelo" value={formulario.modelo} onChange={cambiarCampo} required />
                  </Form.Group>
                  <Form.Group controlId="anio" className="mb-3">
                    <Form.Label>Año</Form.Label>
                    <Form.Control
                      name="anio"
                      type="number"
                      min="2018"
                      max="2100"
                      value={formulario.anio}
                      onChange={cambiarCampo}
                      required
                    />
                  </Form.Group>
                  <Form.Group controlId="tarifaDiaria" className="mb-3">
                    <Form.Label>Tarifa diaria</Form.Label>
                    <Form.Control
                      name="tarifaDiaria"
                      type="number"
                      min="10000"
                      step="1"
                      value={formulario.tarifaDiaria}
                      onChange={cambiarCampo}
                      required
                    />
                  </Form.Group>
                  <Form.Group controlId="sucursalId" className="mb-3">
                    <Form.Label>Sucursal</Form.Label>
                    <Form.Select name="sucursalId" value={formulario.sucursalId} onChange={cambiarCampo} required>
                      <option value="">Selecciona una sucursal</option>
                      {sucursales.map((sucursal) => (
                        <option key={sucursal.id} value={sucursal.id}>
                          {sucursal.nombre} — {sucursal.ciudad}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                  <Button type="submit" variant="success" className="w-100">
                    Guardar vehículo
                  </Button>
                </fieldset>
                {!cargando && sucursales.length === 0 && (
                  <p className="text-muted mt-2 mb-0">Registra una sucursal antes de agregar vehículos.</p>
                )}
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h3" className="h5">Vehículos registrados</Card.Header>
            <Card.Body>
              {cargando && (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" aria-label="Cargando vehículos" />
                </div>
              )}
              {!cargando && vehiculos?.length === 0 && <p>No hay vehículos registrados.</p>}
              {!cargando && vehiculos?.length > 0 && (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th scope="col">Patente</th>
                      <th scope="col">Marca / modelo</th>
                      <th scope="col">Año</th>
                      <th scope="col">Tarifa diaria</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Sucursal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehiculos.map((vehiculo) => (
                      <tr key={vehiculo.id}>
                        <td>{vehiculo.patente}</td>
                        <td>{vehiculo.marca} {vehiculo.modelo}</td>
                        <td>{vehiculo.anio}</td>
                        <td>{formatoPesos.format(vehiculo.tarifaDiaria || 0)}</td>
                        <td>
                          <Badge bg={vehiculo.estado === 'DISPONIBLE' ? 'success' : 'secondary'}>
                            {vehiculo.estado}
                          </Badge>
                        </td>
                        <td>{vehiculo.sucursal?.nombre || 'Sin sucursal'}</td>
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