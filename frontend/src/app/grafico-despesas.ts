import { Component, computed, input } from '@angular/core';
import { Categoria, Movimentacao, moeda } from './movimentacao';

@Component({
  selector: 'app-grafico-despesas',
  templateUrl: './grafico-despesas.html',
  styleUrl: './grafico-despesas.css',
})
export class GraficoDespesas {
  readonly itens = input.required<Movimentacao[]>();
  readonly categorias = input.required<Categoria[]>();
  readonly moeda = moeda;
  private readonly porcentagem = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });

  readonly fatias = computed(() => {
    const somas = new Map<string, number>();
    for (const item of this.itens()) {
      if (item.tipo === 'despesa') {
        somas.set(item.categoria, (somas.get(item.categoria) ?? 0) + item.valorCentavos);
      }
    }

    return this.categorias()
      .map(categoria => ({ ...categoria, valor: somas.get(categoria.id) ?? 0 }))
      .filter(categoria => categoria.valor > 0)
      .sort((a, b) => b.valor - a.valor);
  });

  readonly total = computed(() => this.fatias().reduce((soma, fatia) => soma + fatia.valor, 0));

  readonly gradiente = computed(() => {
    const total = this.total();
    if (!total) return '#e9eee9';

    let acumulado = 0;
    const segmentos = this.fatias().map(fatia => {
      const inicio = acumulado / total * 100;
      acumulado += fatia.valor;
      const fim = acumulado / total * 100;
      return fatia.cor + ' ' + inicio + '% ' + fim + '%';
    });
    return 'conic-gradient(' + segmentos.join(', ') + ')';
  });

  percentual(valor: number): string {
    return this.porcentagem.format(valor / this.total());
  }
}
