import { Container } from 'react-bootstrap';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavbarApp from './components/NavbarApp';
import CrudEntidadPage from './pages/CrudEntidadPage';
import ConductoresPage from './pages/ConductoresPage';
import VehiculosPage from './pages/VehiculosPage';
import ArriendosPage from './pages/ArriendosPage';
import InicioPage from './pages/InicioPage';

export default function App() {
  return (
    <BrowserRouter>
      <NavbarApp titulo="AndesDrive" />
      <Container>
        <Routes>
          <Route path="/" element={<InicioPage />} />
          <Route path="/sucursales" element={<CrudEntidadPage />} />
          <Route path="/conductores" element={<ConductoresPage />} />
          <Route path="/vehiculos" element={<VehiculosPage />} />
          <Route path="/arriendos" element={<ArriendosPage />} />
        </Routes>
      </Container>
    </BrowserRouter>
  );
}