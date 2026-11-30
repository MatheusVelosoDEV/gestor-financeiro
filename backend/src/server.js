import express from 'express';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { api } from './api.js';

const uri = process.env.MONGODB_URI;
const porta = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';

if (!uri) {
  console.error('Configure MONGODB_URI em backend/.env antes de iniciar.');
  process.exit(1);
}
if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
  console.error('Configure PORT com um número inteiro de 1 a 65535.');
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use('/api', api);
app.use(express.static(fileURLToPath(new URL('../../frontend/dist/frontend/browser/', import.meta.url))));
app.use((_req, res) => res.status(404).json({ mensagem: 'Página não encontrada.' }));

app.use((erro, _req, res, _next) => {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ mensagem: 'O JSON enviado é inválido.' });
  }
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ mensagem: 'Os dados enviados excedem o tamanho permitido.' });
  }
  if (erro instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ mensagem: 'Confira os dados da movimentação.' });
  }
  console.error('Falha ao processar a requisição:', erro.name);
  res.status(500).json({ mensagem: 'Não foi possível concluir a operação. Tente novamente.' });
});

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const servidor = app.listen(porta, host, () => {
    console.log('Gestor Financeiro disponível em http://' + host + ':' + porta);
  });

  servidor.on('error', async erro => {
    console.error('Não foi possível iniciar a API na porta ' + porta + ' (' + erro.code + ').');
    await mongoose.disconnect();
    process.exitCode = 1;
  });

  function encerrar() {
    servidor.close(async () => {
      await mongoose.disconnect();
    });
  }

  process.once('SIGINT', encerrar);
  process.once('SIGTERM', encerrar);
} catch (erro) {
  console.error('Não foi possível conectar ao MongoDB (' + erro.name + '). Verifique MONGODB_URI e o banco.');
  process.exitCode = 1;
}
