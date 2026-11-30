import mongoose from 'mongoose';
import { Movimentacao } from './movimentacao.js';

const exemplos = [
  ['Salário mensal', 'receita', 'salario', 650000, 5],
  ['Projeto de identidade visual', 'receita', 'freelance', 125000, 25],
  ['Aluguel do apartamento', 'despesa', 'moradia', 165000, 7],
  ['Conta de energia', 'despesa', 'moradia', 18890, 18],
  ['Compras do mês', 'despesa', 'alimentacao', 58460, 20],
  ['Almoço no domingo', 'despesa', 'alimentacao', 9640, 24],
  ['Combustível', 'despesa', 'transporte', 24000, 22],
  ['Cinema e jantar', 'despesa', 'lazer', 14800, 27],
  ['Consulta de rotina', 'despesa', 'saude', 18500, 29],
];

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Configure MONGODB_URI em backend/.env antes de carregar os exemplos.');
  process.exit(1);
}

const hoje = new Date();
const mes = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0');

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Movimentacao.init();

  const operacoes = exemplos.map(([descricao, tipo, categoria, valorCentavos, dia], indice) => {
    const data = mes + '-' + String(Math.min(dia, hoje.getDate())).padStart(2, '0');
    const chaveDemo = mes + '-' + indice;

    return {
      updateOne: {
        filter: { chaveDemo },
        update: { $setOnInsert: { descricao, tipo, categoria, valorCentavos, data, createdAt: hoje, updatedAt: hoje } },
        upsert: true,
        timestamps: false,
      },
    };
  });

  const resultado = await Movimentacao.bulkWrite(operacoes);
  console.log(resultado.upsertedCount + ' movimentação(ões) de exemplo inserida(s) para ' + mes + '.');
} catch (erro) {
  console.error('Não foi possível carregar os exemplos (' + erro.name + ').');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
