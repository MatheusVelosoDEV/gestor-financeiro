# Roteiro de apresentação | Conta Clara

Duração sugerida de 5 minutos.

## 1. Problema e proposta · 40 segundos

Quando receitas e despesas ficam espalhadas em anotações, fica difícil saber quanto sobrou e quais categorias concentram os gastos. O Conta Clara reúne os lançamentos em um painel com histórico, saldo por período e gráfico de despesas.

## 2. Como funciona · 50 segundos

Mostre o fluxo `Angular → API REST em Node.js → Mongoose → MongoDB`. Ao salvar no formulário, o serviço Angular envia os dados em JSON. A API valida os campos e grava a movimentação no banco. A resposta atualiza o painel. O arquivo `.env` configura a conexão e a porta.

## 3. Demonstração · 2 minutos e 30 segundos

Prepare um banco de demonstração e rode `npm run demo` antes da aula. Use o mês atual durante a demonstração.

1. Abra o painel e mostre as nove movimentações e o saldo inicial de **R$ 4.657,10**.
2. Clique em **Nova movimentação**. Registre **Compras da semana**, do tipo **Despesa**, categoria **Alimentação**, valor **R$ 42,50**, com a data de hoje. O saldo passa para **R$ 4.614,60**.
3. Filtre pela categoria **Alimentação**. Mostre a cor da categoria na lista e a fatia correspondente no gráfico. Limpe o filtro.
4. Edite o lançamento para **R$ 48,90**. O saldo passa para **R$ 4.608,20**. Recarregue a página e mostre que o valor permanece.
5. Exclua o lançamento e confirme. O saldo volta a **R$ 4.657,10**.
6. Abra `/api/movimentacoes` no navegador para mostrar o JSON da API. Mostre no código onde ficam os métodos GET, POST, PUT e DELETE.

## 4. Desafios e aprendizados · 1 minuto

- **Valores monetários.** O formulário converte o valor para centavos inteiros antes de enviar. Isso mantém os cálculos dos totais em números inteiros.
- **Datas.** Guardar a data como `AAAA-MM-DD` preserva o dia selecionado. A interface apresenta a data no formato brasileiro.
- **Consistência.** As categorias são carregadas da API. O formulário limita as opções pelo tipo, e a API também confere se a categoria escolhida corresponde à receita ou despesa.
- **Aprendizado para comentar.** Explique como uma ação na interface se transforma em uma requisição HTTP e como a resposta atualiza a lista, o saldo e o gráfico.

## Antes da aula

- Publique o código no GitHub e confira se o professor tem acesso.
- Inicie o MongoDB e execute a aplicação no computador que será usado na apresentação.
- Pratique o fluxo de demonstração e confirme se o mês atual está selecionado.
