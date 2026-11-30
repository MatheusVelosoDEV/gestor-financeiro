const { existsSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { parseEnv } = require('node:util');

const caminhoEnv = resolve(__dirname, '../backend/.env');
const configuracao = existsSync(caminhoEnv) ? parseEnv(readFileSync(caminhoEnv, 'utf8')) : {};
const porta = process.env.PORT ?? configuracao.PORT ?? 3000;

module.exports = {
  '/api/**': { target: 'http://127.0.0.1:' + porta, changeOrigin: true },
};
