# Conta Clara

Gestor financeiro pessoal que reúne receitas e despesas em um painel. Cada movimentação tem descrição, tipo, categoria, data e valor. O painel mostra o saldo, os totais e um gráfico de despesas por categoria.

## Executar

É necessário ter Node.js 24.15 ou superior na linha 24, com npm, e acesso a um MongoDB. Use uma instância local, Docker ou MongoDB Atlas.

1. Extraia o ZIP e abra um terminal na pasta `gestor-financeiro`.
2. Instale as dependências com `npm ci`.
3. Copie `backend/.env.example` para `backend/.env`. No PowerShell, use `Copy-Item backend/.env.example backend/.env`. No Linux ou macOS, use `cp backend/.env.example backend/.env`.
4. Inicie o MongoDB. Com o Docker em execução, use `docker compose up -d`. Se já tiver um MongoDB local na porta 27017, a configuração de exemplo funciona. Para Atlas, substitua `MONGODB_URI` pela string de conexão do banco.
5. Execute `npm run build` e, em seguida, `npm start`.
6. Abra `http://127.0.0.1:3000` no navegador. Se mudar `PORT` no `.env`, use a porta configurada.

`npm start` serve a interface compilada e a API no mesmo endereço. Para desenvolvimento com atualização automática, rode `npm run dev:api` em um terminal e `npm run dev:web` em outro. Abra `http://localhost:4200`. O Angular encaminha as chamadas para a API pela configuração de proxy.

## Dados de exemplo

Com o MongoDB ligado e o `.env` configurado, use `npm run demo` para inserir nove lançamentos fictícios no mês atual. Se o painel estiver aberto, recarregue a página. O comando preserva os exemplos já existentes no mês.

Em um banco vazio, o exemplo gera R$ 7.750,00 em receitas, R$ 3.092,90 em despesas e saldo de R$ 4.657,10. O [roteiro da apresentação](APRESENTACAO.md) usa esses valores.

## Como usar

- Clique em **Nova movimentação**, selecione **Receita** ou **Despesa** e informe a descrição, a categoria, a data e o valor.
- Use o lápis para editar e a lixeira para excluir. A exclusão pede confirmação.
- Use **Período** para alterar o mês do painel inteiro ou visualizar todas as datas.
- Use os filtros de tipo e categoria para refinar a lista. O saldo e o gráfico abrangem todo o período selecionado.
- Confira as despesas no gráfico de rosca. A legenda mostra o valor e o percentual de cada categoria.

## Estrutura

| Pasta | Responsabilidade |
| --- | --- |
| `frontend/src/app/` | Painel, formulário, gráfico e serviço Angular que consome a API |
| `backend/src/` | Rotas Express, validação e modelo Mongoose |
| `compose.yaml` | MongoDB local com volume persistente |

A interface envia requisições HTTP com JSON. A API valida os dados, usa Mongoose para acessar a coleção `movimentacoes` e devolve JSON. O valor é armazenado em centavos inteiros e formatado em reais no painel. A data é armazenada como `AAAA-MM-DD` para preservar o dia informado.

## API REST

| Método | Rota | Resultado |
| --- | --- | --- |
| GET | `/api/saude` | Estado da conexão, `200` ou `503` |
| GET | `/api/categorias` | Catálogo de categorias, `200` |
| GET | `/api/movimentacoes` | Lista de movimentações, `200` |
| GET | `/api/movimentacoes/:id` | Movimentação pelo identificador, `200` |
| POST | `/api/movimentacoes` | Movimentação criada, `201` |
| PUT | `/api/movimentacoes/:id` | Movimentação atualizada, `200` |
| DELETE | `/api/movimentacoes/:id` | Confirmação da exclusão, `200` |

O GET da lista aceita os parâmetros opcionais `tipo`, `categoria`, `inicio` e `fim`. Dados inválidos retornam `400`. Um identificador válido sem registro correspondente retorna `404`.

Exemplo de corpo para POST ou PUT, com valor de R$ 42,50.

```json
{
  "descricao": "Compras da semana",
  "tipo": "despesa",
  "categoria": "alimentacao",
  "data": "2026-11-30",
  "valorCentavos": 4250
}
```

## Entrega no GitHub

Crie um repositório vazio na sua conta. Na raiz do projeto extraído, execute os comandos abaixo e troque `URL_DO_REPOSITORIO` pela URL criada. Compartilhe o link com o professor ou conceda acesso se o repositório for privado.

```sh
git init -b main
git add .
git commit -m "Entrega do gestor financeiro pessoal"
git remote add origin URL_DO_REPOSITORIO
git push -u origin main
```

O `.gitignore` já exclui o `backend/.env`, as dependências e os arquivos de compilação. O `backend/.env.example` deve acompanhar o projeto.
