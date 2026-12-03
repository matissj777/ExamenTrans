import { Container } from 'react-bootstrap';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavbarApp from './components/NavbarApp';
import CrudEntidadPage from './pages/CrudEntidadPage';
import InicioPage from './pages/InicioPage';

export default function App() {
  return (
    <BrowserRouter>
      <NavbarApp titulo="Examen Fullstack" />
      <Container>
        <Routes>
          <Route path="/" element={<InicioPage />} />
          <Route path="/sucursales" element={<CrudEntidadPage />} />
        </Routes>
      </Container>
    </BrowserRouter>
  );
}