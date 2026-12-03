import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Table } from 'react-bootstrap';
import { crearServicioCrud } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const clienteService = crearServicioCrud('clientes');
const formularioVacio = { nombreCompleto: '', licenciaConducir: '', email: '', telefono: '' };
const campos = [
  { nombre: 'nombreCompleto', etiqueta: 'Nombre completo', ejemplo: 'Ej: Ana Pérez', autoComplete: 'name' },
  { nombre: 'licenciaConducir', etiqueta: 'Licencia de conducir', ejemplo: 'Ej: LIC-99887766', autoComplete: 'off' },
  { nombre: 'email', etiqueta: 'Correo electrónico', ejemplo: 'Ej: ana@example.com', autoComplete: 'email', tipo: 'email' },
  { nombre: 'telefono', etiqueta: 'Teléfono', ejemplo: 'Ej: +56912345678', autoComplete: 'tel', tipo: 'tel' },
];

export default function ConductoresPage() {
  const [conductores, setConductores] = useState(null);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [errores, setErrores] = useState({});
  const [errorCarga, setErrorCarga] = useState('');
  const [errorAccion, setErrorAccion] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    let activo = true;
    clienteService.listar()
      .then((lista) => { if (activo) setConductores(lista); })
      .catch((error) => { if (activo) setErrorCarga(error.message); });
    return () => { activo = false; };
  }, []);

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
    setErrores((actuales) => ({ ...actuales, [name]: '' }));
  }

  async function registrar(evento) {
    evento.preventDefault();
    const datos = {};
    const erroresNuevos = {};
    for (const { nombre } of campos) {
      datos[nombre] = formulario[nombre].trim();
      if (!datos[nombre]) erroresNuevos[nombre] = 'Completa este campo.';
    }
    if (datos.email && evento.currentTarget.elements.email.validity.typeMismatch) {
      erroresNuevos.email = 'Ingresa un correo válido, por ejemplo ana@example.com.';
    }
    setErrores(erroresNuevos);
    if (Object.keys(erroresNuevos).length) return;

    setErrorAccion('');
    setProcesando(true);
    try {
      const nuevo = await clienteService.crear(datos);
      setConductores((actuales) => [...actuales, nuevo]);
      setFormulario(formularioVacio);
    } catch (error) {
      setErrorAccion(error.message);
    } finally {
      setProcesando(false);
    }
  }

  async function eliminar(id) {
    setErrorAccion('');
    setProcesando(true);
    try {
      await clienteService.eliminar(id);
      setConductores((actuales) => actuales.filter((conductor) => conductor.id !== id));
    } catch (error) {
      setErrorAccion(error.message);
    } finally {
      setProcesando(false);
    }
  }

  return (
    <section aria-labelledby="titulo-conductores">
      <h2 id="titulo-conductores" className="mb-3">Gestión de Conductores</h2>
      <AlertaError mensaje={errorAccion} onClose={() => setErrorAccion('')} />
      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Header as="h3" className="h5">Nuevo conductor</Card.Header>
            <Card.Body>
              <Form noValidate onSubmit={registrar}>
                <fieldset disabled={procesando || conductores === null}>
                  {campos.map(({ nombre, etiqueta, ejemplo, autoComplete, tipo }) => (
                    <Form.Group key={nombre} controlId={nombre} className="mb-3">
                      <Form.Label>{etiqueta}</Form.Label>
                      <Form.Control
                        name={nombre} type={tipo || 'text'} required
                        placeholder={ejemplo} autoComplete={autoComplete}
                        value={formulario[nombre]} onChange={cambiarCampo}
                        isInvalid={Boolean(errores[nombre])} aria-invalid={Boolean(errores[nombre])}
                        aria-describedby={errores[nombre] ? nombre + '-error' : undefined}/>
                      <Form.Control.Feedback type="invalid" id={nombre + '-error'}>
                        {errores[nombre]}
                      </Form.Control.Feedback>
                    </Form.Group>
                  ))}
                  <Button type="submit" variant="success" className="w-100">Guardar conductor</Button>
                </fieldset>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h3" className="h5">Conductores registrados</Card.Header>
            <Card.Body>
              {errorCarga && <p role="alert" className="text-danger">{errorCarga} Recarga la página para volver a intentar.</p>}
              {conductores === null && !errorCarga && <p role="status">Cargando conductores…</p>}
              {conductores?.length === 0 && <p>No hay conductores registrados.</p>}
              {conductores?.length > 0 && (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th scope="col">ID</th>
                      {campos.map((campo) => <th scope="col" key={campo.nombre}>{campo.etiqueta}</th>)}
                      <th scope="col">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conductores.map((conductor) => (
                      <tr key={conductor.id}>
                        <td>{conductor.id}</td>
                        {campos.map((campo) => <td key={campo.nombre}>{conductor[campo.nombre]}</td>)}
                        <td>
                          <Button variant="outline-danger" size="sm" disabled={procesando}
                            aria-label={'Eliminar a ' + conductor.nombreCompleto}
                            onClick={() => eliminar(conductor.id)}>
                            Eliminar
                          </Button>
                        </td>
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
