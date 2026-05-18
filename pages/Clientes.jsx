import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [idEditando, setIdEditando] = useState(null);

  useEffect(() => {
    buscarClientes();
  }, []);

  const buscarClientes = async () => {
    try {
      const response = await api.get('/clientes');
      setClientes(response.data);
    } catch (error) {
      alert('Erro ao buscar clientes');
    }
  };

  const lidarComSalvar = async (e) => {
    e.preventDefault();
    if (!nome || !email) return alert('Preencha todos os campos!');

    try {
      if (idEditando) {
      await api.put(`/clientes/${idEditando}`, { nome, email });
      alert('Cliente atualizado!');
    } else {
        alert('Cliente cadastrado!');
      }
      
      setNome('');
      setEmail('');
      setIdEditando(null);
      buscarClientes();
    } catch (error) {
      alert(error.response?.data?.error || 'Erro ao salvar cliente');
    }
  };

  const iniciarEdicao = (cliente) => {
    setIdEditando(cliente.id);
    setNome(cliente.nome);
    setEmail(cliente.email);
  };

  const deletarCliente = async (id) => {
    if (!confirm('Tem certeza que deseja remover este cliente?')) return;

    try {
      await api.delete(`/clientes/${id}`);
      alert('Cliente removido!');
      buscarClientes();
    } catch (error) {
      alert(error.response?.data?.error || 'Erro ao deletar cliente');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>☕ Gerenciamento de Clientes</h2>

      <form onSubmit={lidarComSalvar} style={{ marginBottom: '20px' }}>
        <h3>{idEditando ? 'Editar Cliente' : 'Cadastrar Novo Cliente'}</h3>
        <input 
          type="text" placeholder="Nome" value={nome} 
          onChange={(e) => setNome(e.target.value)} style={{ marginRight: '10px', padding: '5px' }}
        />
        <input 
          type="email" placeholder="Email" value={email} 
          onChange={(e) => setEmail(e.target.value)} style={{ marginRight: '10px', padding: '5px' }}
        />
        <button type="submit" style={{ padding: '5px 10px' }}>
          {idEditando ? 'Atualizar' : 'Cadastrar'}
        </button>
        {idEditando && (
          <button type="button" onClick={() => { setIdEditando(null); setNome(''); setEmail(''); }} style={{ marginLeft: '10px' }}>
            Cancelar
          </button>
        )}
      </form>

      <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f2f2f2' }}>
            <th>ID</th>
            <th>Nome</th>
            <th>Email</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((cliente) => (
            <tr key={cliente.id}>
              <td>{cliente.id}</td>
              <td>{cliente.nome}</td>
              <td>{cliente.email}</td>
              <td>
                <button onClick={() => iniciarEdicao(cliente)} style={{ marginRight: '5px' }}>Editar</button>
                <button onClick={() => deletarCliente(cliente.id)} style={{ color: 'red' }}>Excluir</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}