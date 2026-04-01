const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const caminhoArquivo = path.join(__dirname, '..', 'data', 'produtos.json');
function lerProdutos() {
  try {
    const dados = fs.readFileSync(caminhoArquivo, 'utf-8');
    return JSON.parse(dados);
  } catch (erro) {
    return [];
  }
}
function salvarProdutos(produtos) {
  fs.writeFileSync(caminhoArquivo, JSON.stringify(produtos, null, 2), 'utf-8');
}
router.get('/', (req, res) => {
  try {
    const produtos = lerProdutos();
    res.status(200).json(produtos);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao listar os produtos.' });
  }
});
router.get('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = Number(req.params.id);
    const produto = produtos.find(p => p.id === id);
    if (!produto) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    res.status(200).json(produto);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar o produto.' });
  }
});
router.post('/', (req, res) => {
  try {
    const produtos = lerProdutos();
    const { nome, descricao, preco, quantidade, categoria, id } = req.body;
    if (id !== undefined) {
      return res.status(400).json({ erro: 'O campo id não deve ser enviado. Ele é gerado pelo servidor.' });
    }
    if (!nome || preco === undefined) {
      return res.status(400).json({ erro: 'Os campos nome e preco são obrigatórios.' });
    }
    if (typeof preco !== 'number' || preco <= 0) {
      return res.status(400).json({ erro: 'O campo preco deve ser um número maior que zero.' });
    }
    if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {
      return res.status(400).json({ erro: 'O campo quantidade deve ser um número inteiro maior ou igual a zero.' });
    }
    const novoProduto = {
      id: produtos.length > 0 ? produtos[produtos.length - 1].id + 1 : 1,
      nome,
      descricao: descricao || '',
      preco,
      quantidade: quantidade !== undefined ? quantidade : 0,
      categoria: categoria || ''
    };
    produtos.push(novoProduto);
    salvarProdutos(produtos);
    res.status(201).json(novoProduto);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao cadastrar o produto.' });
  }
});
router.put('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = Number(req.params.id);
    const indiceProduto = produtos.findIndex(p => p.id === id);
    if (indiceProduto === -1) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    const { nome, descricao, preco, quantidade, categoria, id: idBody } = req.body;
    if (idBody !== undefined) {
      return res.status(400).json({ erro: 'O campo id não pode ser alterado.' });
    }
    if (nome !== undefined && nome === '') {
      return res.status(400).json({ erro: 'O campo nome não pode ser vazio.' });
    }
    if (preco !== undefined && (typeof preco !== 'number' || preco <= 0)) {
      return res.status(400).json({ erro: 'O campo preco deve ser um número maior que zero.' });
    }
    if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {
      return res.status(400).json({ erro: 'O campo quantidade deve ser um número inteiro maior ou igual a zero.' });
    }
    const produtoAtualizado = {
      ...produtos[indiceProduto],
      ...(nome !== undefined && { nome }),
      ...(descricao !== undefined && { descricao }),
      ...(preco !== undefined && { preco }),
      ...(quantidade !== undefined && { quantidade }),
      ...(categoria !== undefined && { categoria })
    };
    produtos[indiceProduto] = produtoAtualizado;
    salvarProdutos(produtos);
    res.status(200).json(produtoAtualizado);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar o produto.' });
  }
});
router.delete('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = Number(req.params.id);
    const produtoExiste = produtos.find(p => p.id === id);
    if (!produtoExiste) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    const novosProdutos = produtos.filter(p => p.id !== id);
    salvarProdutos(novosProdutos);
    res.status(200).json({ mensagem: 'Produto removido com sucesso.' });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao remover o produto.' });
  }
});
module.exports = router;