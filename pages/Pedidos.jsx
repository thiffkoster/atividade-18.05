import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [produto, setProduto] = useState('');
  const [valor, setValor] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todos');

  useEffect(() => {
    buscarPedidos();
    buscarClientes();
  }, []);

  const buscarPedidos = async () => {
    try {
      const response = await api.get('/pedidos');
      setPedidos(response.data);
    } catch (error) {
      alert('Erro ao buscar pedidos');
    }
  };

  const buscarClientes = async () => {
    try {
      const response = await api.get('/clientes');
      setClientes(response.data);
    } catch (error) {
      alert('Erro ao buscar clientes para o formulário');
    }
  };

  const lidarComCadastroPedido = async (e) => {
    e.preventDefault();

    if (!produto || !valor || !clienteId) {
      return alert('Por favor, preencha todos os campos e selecione um cliente!');
    }

    try {
      await api.post('/pedidos', {
        produto,
        valor: parseFloat(valor),
        cliente_id: parseInt(clienteId),
        status: 'pendente'
      });

      alert('Pedido realizado com sucesso! ☕');
      setProduto('');
      setValor('');
      setClienteId('');
      buscarPedidos();
    } catch (error) {
      alert(error.response?.data?.message || 'Erro ao criar pedido');
    }
  };

  const alterarStatus = async (id, novoStatus) => {
    try {
      await api.put(`/pedidos/${id}`, { status: novoStatus });
      alert(`Status atualizado para ${novoStatus}!`);
      buscarPedidos();
    } catch (error) {
      alert('Erro ao atualizar status');
    }
  };

  const pedidosFiltrados = pedidos.filter(pedido => {
    if (filtroStatus === 'todos') return true;
    return pedido.status === filtroStatus;
  });

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>☕ Gerenciamento de Pedidos (Cafeteria)</h2>

      {/* Formulário para Novo Pedido */}
      <form onSubmit={lidarComCadastroPedido} style={{ marginBottom: '30px', padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
        <h3>Novo Pedido</h3>
        <div style={{ marginBottom: '10px' }}>
          <input 
            type="text" placeholder="Ex: Cappuccino, Espresso..." value={produto} 
            onChange={(e) => setProduto(e.target.value)} style={{ marginRight: '10px', padding: '5px' }}
          />
          <input 
            type="number" step="0.01" placeholder="Valor (R$)" value={valor} 
            onChange={(e) => setValor(e.target.value)} style={{ marginRight: '10px', padding: '5px' }}
          />
          
          {/* Seleção de Cliente Obrigatória */}
          <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} style={{ padding: '5px', marginRight: '10px' }}>
            <option value="">-- Selecione o Cliente --</option>
            {clientes.map(cliente => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nome} (ID: {cliente.id})
              </option>
            ))}
          </select>

          <button type="submit" style={{ padding: '5px 15px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer' }}>
            Fazer Pedido
          </button>
        </div>
      </form>

      {/* Filtro de Status */}
      <div style={{ marginBottom: '15px' }}>
        <label style={{ marginRight: '10px', fontWeight: 'bold' }}>Filtrar por Status:</label>
        <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} style={{ padding: '5px' }}>
          <option value="todos">Todos</option>
          <option value="pendente">Pendente</option>
          <option value="preparando">Preparando</option>
          <option value="entregue">Entregue</option>
        </select>
      </div>

      {/* Tabela de Pedidos */}
      <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f2f2f2' }}>
            <th>ID Pedido</th>
            <th>Produto</th>
            <th>Valor</th>
            <th>Cliente (Dono do Pedido)</th>
            <th>Status Atual</th>
            <th>Ações (Mudar Status)</th>
          </tr>
        </thead>
        <tbody>
          {pedidosFiltrados.map((pedido) => (
            <tr key={pedido.pedido_id}>
              <td>{pedido.pedido_id}</td>
              <td>{pedido.produto}</td>
              <td>R$ {parseFloat(pedido.valor).toFixed(2)}</td>
              {/* Note que aqui usamos o nome_cliente vindo do JOIN do backend */}
              <td style={{ fontWeight: 'bold', color: '#555' }}>{pedido.nome_cliente}</td>
              <td>
                <span style={{
                  padding: '3px 8px', 
                  borderRadius: '3px',
                  backgroundColor: pedido.status === 'entregue' ? '#d4edda' : pedido.status === 'preparando' ? '#fff3cd' : '#f8d7da',
                  color: pedido.status === 'entregue' ? '#155724' : pedido.status === 'preparando' ? '#856404' : '#721c24'
                }}>
                  {pedido.status}
                </span>
              </td>
              <td>
                <select 
                  value={pedido.status} 
                  onChange={(e) => alterarStatus(pedido.pedido_id, e.target.value)}
                  style={{ padding: '3px' }}
                >
                  <option value="pendente">Pendente</option>
                  <option value="preparando">Preparando</option>
                  <option value="entregue">Entregue</option>
                </select>
              </td>
            </tr>
          ))}
          {pedidosFiltrados.length === 0 && (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center' }}>Nenhum pedido encontrado neste status.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}