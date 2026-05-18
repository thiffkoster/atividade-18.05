const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/clientes', async (req, res) => {
  const { nome, email } = req.body;
  try {
    const novoCliente = await pool.query(
      'INSERT INTO clientes (nome, email) VALUES ($1, $2) RETURNING *',
      [nome, email]
    );
    res.status(201).json(novoCliente.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/clientes', async (req, res) => {
  try {
    const todosClientes = await pool.query('SELECT * FROM clientes ORDER BY id');
    res.json(todosClientes.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/pedidos', async (req, res) => {
  try {
    const pedidos = await pool.query(
      `SELECT pedidos.id AS pedido_id, pedidos.produto, pedidos.valor, pedidos.status,
              pedidos.cliente_id, clientes.nome AS nome_cliente
       FROM pedidos
       JOIN clientes ON pedidos.cliente_id = clientes.id
       ORDER BY pedidos.id`
    );
    res.json(pedidos.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/pedidos', async (req, res) => {
  const { produto, valor, cliente_id, status } = req.body;
  try {
    const novoPedido = await pool.query(
      'INSERT INTO pedidos (produto, valor, cliente_id, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [produto, valor, cliente_id, status]
    );
    res.status(201).json(novoPedido.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/pedidos/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const pedidoAtualizado = await pool.query(
      'UPDATE pedidos SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (pedidoAtualizado.rows.length === 0) {
      return res.status(404).json({ message: 'Pedido não encontrado.' });
    }

    res.json(pedidoAtualizado.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/livros', async (req, res) => {
  const { titulo, autor, ano_publicacao } = req.body;
  try {
    const novoLivro = await pool.query(
      'INSERT INTO livros (titulo, autor, ano_publicacao) VALUES ($1, $2, $3) RETURNING *',
      [titulo, autor, ano_publicacao]
    );
    res.status(201).json(novoLivro.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/livros', async (req, res) => {
  try {
    const todosLivros = await pool.query('SELECT * FROM livros ORDER BY id');
    res.json(todosLivros.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/livros/:id', async (req, res) => {
  const { id } = req.params;
  const { titulo, autor, ano_publicacao, disponivel } = req.body;
  try {
    const livroAtualizado = await pool.query(
      'UPDATE livros SET titulo = $1, autor = $2, ano_publicacao = $3, disponivel = $4 WHERE id = $5 RETURNING *',
      [titulo, autor, ano_publicacao, disponivel, id]
    );
    
    if (livroAtualizado.rows.length === 0) {
      return res.status(404).json({ message: "Livro não encontrado." });
    }
    
    res.json(livroAtualizado.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/livros/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const deletarLivro = await pool.query('DELETE FROM livros WHERE id = $1 RETURNING *', [id]);
    
    if (deletarLivro.rows.length === 0) {
      return res.status(404).json({ message: "Livro não encontrado." });
    }
    
    res.json({ message: "Livro deletado com sucesso!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/clientes/:id', async (req, res) => {
  const { id } = req.params;
  const { nome, email } = req.body;
  
  try {
    const clienteAtualizado = await pool.query(
      'UPDATE clientes SET nome = $1, email = $2 WHERE id = $3 RETURNING *',
      [nome, email, id]
    );
    
    if (clienteAtualizado.rows.length === 0) {
      return res.status(404).json({ message: "Cliente não encontrado." });
    }
    
    res.json(clienteAtualizado.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/clientes/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const deletarCliente = await pool.query(
      'DELETE FROM clientes WHERE id = $1 RETURNING *', 
      [id]
    );
    
    if (deletarCliente.rows.length === 0) {
      return res.status(404).json({ message: "Cliente não encontrado." });
    }
    
    res.json({ message: "Cliente removido com sucesso do sistema!" });
  } catch (err) {
    if (err.code === '23503') { 
      return res.status(400).json({ 
        error: "Bloqueado pela Integridade Referencial: Este cliente possui pedidos no sistema e não pode ser deletado." 
      });
    }
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Servidor rodando lindamente na porta 3000! 🚀");
});