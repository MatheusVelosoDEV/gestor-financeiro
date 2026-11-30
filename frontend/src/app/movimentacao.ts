export type Tipo = 'receita' | 'despesa';

export interface Categoria {
  id: string;
  nome: string;
  tipo: Tipo;
  cor: string;
  fundo: string;
  icone: string;
}

export interface DadosMovimentacao {
  descricao: string;
  tipo: Tipo;
  categoria: string;
  data: string;
  valorCentavos: number;
}

export interface Movimentacao extends DadosMovimentacao {
  id: string;
}

const formatadorMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const formatadorData = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const formatadorMes = new Intl.DateTimeFormat('pt-BR', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
});

export function moeda(centavos: number): string {
  return formatadorMoeda.format(centavos / 100);
}

export function dataCurta(data: string): string {
  return formatadorData.format(new Date(data + 'T00:00:00Z'));
}

export function nomeDoMes(mes: string): string {
  const nome = formatadorMes.format(new Date(mes + '-01T00:00:00Z'));
  return nome[0].toUpperCase() + nome.slice(1);
}

export function dataLocal(data = new Date()): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return ano + '-' + mes + '-' + dia;
}

export function lerValorCentavos(entrada: string): number | null {
  const texto = entrada.trim();
  if (!/^(?:\d+(?:[,.]\d{1,2})?|\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?)$/.test(texto)) return null;

  const normalizado = texto.includes(',') || /\.\d{3}$/.test(texto)
    ? texto.replaceAll('.', '').replace(',', '.')
    : texto;
  const [inteiro, fracao = ''] = normalizado.split('.');
  const centavos = Number(inteiro) * 100 + Number(fracao.padEnd(2, '0'));
  return Number.isSafeInteger(centavos) && centavos >= 1 && centavos <= 99_999_999_999 ? centavos : null;
}
