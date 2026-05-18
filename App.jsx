import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Clientes from './pages/Clientes';
import Pedidos from './pages/Pedidos';

function Home() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>☕ Bem-vindo ao Sistema da Cafeteria!</h1>
      <p>Use o menu acima para navegar entre a gestão de clientes e os pedidos.</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: '15px', backgroundColor: '#333', color: '#fff' }}>
        <Link to="/" style={{ color: '#fff', marginRight: '20px', textDecoration: 'none' }}>Início</Link>
        <Link to="/clientes" style={{ color: '#fff', marginRight: '20px', textDecoration: 'none' }}>Clientes</Link>
        <Link to="/pedidos" style={{ color: '#fff', textDecoration: 'none' }}>Pedidos</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/pedidos" element={<Pedidos />} /> {/* <-- ATIVADO AQUI */}
      </Routes>
    </BrowserRouter>
  );
}