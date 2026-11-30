import mongoose from 'mongoose';
import { categorias } from './categorias.js';

const tipos = ['receita', 'despesa'];
const maiorValorEmCentavos = 99_999_999_999;

export function dataValida(data) {
  if (typeof data !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(data)) return false;

  const instante = new Date(data + 'T00:00:00Z');
  return !Number.isNaN(instante.getTime()) && instante.toISOString().slice(0, 10) === data;
}

export function validarMovimentacao(corpo) {
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    return { erro: 'Envie os dados da movimentação em um objeto JSON.' };
  }

  const { tipo, categoria, data, valorCentavos } = corpo;
  const descricao = typeof corpo.descricao === 'string' ? corpo.descricao.trim() : '';

  if (!descricao || descricao.length > 100) {
    return { erro: 'Informe uma descrição de 1 a 100 caracteres.' };
  }
  if (!tipos.includes(tipo)) {
    return { erro: 'Escolha receita ou despesa.' };
  }
  if (!categorias.some(item => item.id === categoria && item.tipo === tipo)) {
    return { erro: 'Escolha uma categoria compatível com o tipo.' };
  }
  if (!dataValida(data)) {
    return { erro: 'Informe uma data válida no formato AAAA-MM-DD.' };
  }
  if (!Number.isSafeInteger(valorCentavos) || valorCentavos < 1 || valorCentavos > maiorValorEmCentavos) {
    return { erro: 'Informe um valor entre R$ 0,01 e R$ 999.999.999,99, em centavos inteiros.' };
  }

  return { dados: { descricao, tipo, categoria, data, valorCentavos } };
}

const movimentacaoSchema = new mongoose.Schema({
  descricao: { type: String, required: true, trim: true, maxlength: 100 },
  tipo: { type: String, required: true, enum: tipos },
  categoria: { type: String, required: true, enum: categorias.map(item => item.id) },
  data: { type: String, required: true, validate: dataValida },
  valorCentavos: {
    type: Number,
    required: true,
    min: 1,
    max: maiorValorEmCentavos,
    validate: Number.isSafeInteger,
  },
  chaveDemo: { type: String, unique: true, sparse: true, select: false },
}, {
  timestamps: true,
  versionKey: false,
  bufferCommands: false,
});

movimentacaoSchema.index({ data: -1, createdAt: -1, _id: -1 });

export const Movimentacao = mongoose.model('Movimentacao', movimentacaoSchema, 'movimentacoes');

export function apresentarMovimentacao(documento) {
  const { _id, descricao, tipo, categoria, data, valorCentavos } = documento;
  return { id: _id.toString(), descricao, tipo, categoria, data, valorCentavos };
}
