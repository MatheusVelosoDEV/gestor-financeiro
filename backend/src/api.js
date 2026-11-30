import { Router } from 'express';
import mongoose from 'mongoose';
import { categorias } from './categorias.js';
import { Movimentacao, apresentarMovimentacao, dataValida, validarMovimentacao } from './movimentacao.js';

export const api = Router();

api.get('/saude', (_req, res) => {
  const conectado = mongoose.connection.readyState === 1;
  res.status(conectado ? 200 : 503).json({ status: conectado ? 'ok' : 'indisponivel' });
});

api.get('/categorias', (_req, res) => res.json(categorias));

const movimentacoes = Router();
api.use('/movimentacoes', movimentacoes);

movimentacoes.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ mensagem: 'Identificador da movimentação inválido.' });
  }
  next();
});

movimentacoes.get('/', async (req, res) => {
  const { tipo, categoria, inicio, fim } = req.query;
  const filtro = {};

  if (tipo !== undefined) {
    if (tipo !== 'receita' && tipo !== 'despesa') {
      return res.status(400).json({ mensagem: 'O tipo deve ser receita ou despesa.' });
    }
    filtro.tipo = tipo;
  }

  if (categoria !== undefined) {
    if (!categorias.some(item => item.id === categoria)) {
      return res.status(400).json({ mensagem: 'Categoria inválida.' });
    }
    filtro.categoria = categoria;
  }

  if (inicio !== undefined || fim !== undefined) {
    if ((inicio !== undefined && !dataValida(inicio)) ||
        (fim !== undefined && !dataValida(fim)) ||
        (inicio !== undefined && fim !== undefined && inicio > fim)) {
      return res.status(400).json({ mensagem: 'Informe um intervalo de datas válido.' });
    }
    filtro.data = {};
    if (inicio !== undefined) filtro.data.$gte = inicio;
    if (fim !== undefined) filtro.data.$lte = fim;
  }

  const documentos = await Movimentacao.find(filtro).sort({ data: -1, createdAt: -1, _id: -1 }).lean();
  res.json(documentos.map(apresentarMovimentacao));
});

movimentacoes.get('/:id', async (req, res) => {
  const documento = await Movimentacao.findById(req.params.id).lean();
  if (!documento) return responderNaoEncontrado(res);
  res.json(apresentarMovimentacao(documento));
});

movimentacoes.post('/', async (req, res) => {
  const { dados, erro } = validarMovimentacao(req.body);
  if (erro) return res.status(400).json({ mensagem: erro });

  const documento = await Movimentacao.create(dados);
  res.location('/api/movimentacoes/' + documento.id).status(201).json(apresentarMovimentacao(documento));
});

movimentacoes.put('/:id', async (req, res) => {
  const { dados, erro } = validarMovimentacao(req.body);
  if (erro) return res.status(400).json({ mensagem: erro });

  const documento = await Movimentacao.findByIdAndUpdate(
    req.params.id, { $set: dados }, { returnDocument: 'after', runValidators: true },
  );
  if (!documento) return responderNaoEncontrado(res);
  res.json(apresentarMovimentacao(documento));
});

movimentacoes.delete('/:id', async (req, res) => {
  const documento = await Movimentacao.findByIdAndDelete(req.params.id);
  if (!documento) return responderNaoEncontrado(res);
  res.json({ id: req.params.id, mensagem: 'Movimentação excluída.' });
});

function responderNaoEncontrado(res) {
  return res.status(404).json({ mensagem: 'Movimentação não encontrada.' });
}

api.use((_req, res) => res.status(404).json({ mensagem: 'Rota da API não encontrada.' }));
