import { Button, Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function InicioPage() {
  return (
    <Row className="justify-content-center mt-4">
      <Col lg={10}>
        <Card className="shadow-sm">
          <Card.Body className="p-4">
            <Card.Title as="h2">AndesDrive · Gestión de arriendos</Card.Title>
            <Card.Text className="text-muted">
              Administra sucursales, conductores, flota y contratos desde una aplicación React
              conectada a la API REST de AndesDrive.
            </Card.Text>
            <div className="d-flex flex-wrap gap-2 mt-3">
              <Button as={Link} to="/sucursales" variant="primary">Sucursales</Button>
              <Button as={Link} to="/conductores" variant="primary">Conductores</Button>
              <Button as={Link} to="/vehiculos" variant="primary">Vehículos</Button>
              <Button as={Link} to="/arriendos" variant="success">Arriendos</Button>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}