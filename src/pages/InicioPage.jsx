import { Button, Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function InicioPage() {
  return (
    <Row className="justify-content-center mt-4">
      <Col md={8}>
        <Card className="shadow-sm">
          <Card.Body className="p-4">
            <Card.Title as="h2">Panel de Gestión Operativa</Card.Title>
            <Card.Text className="text-muted">
              Aplicación frontend desarrollada en React + Vite conectada a la API RESTful
              de Spring Boot. Selecciona un módulo para gestionar los registros.
            </Card.Text>
            <Button as={Link} to="/sucursales" variant="primary">
              Ir a Gestión de Sucursales
            </Button>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}