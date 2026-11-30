import {
  Component, DestroyRef, ElementRef, Injector, OnInit, afterNextRender, computed, inject, signal, viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { FormMovimentacao } from './form-movimentacao';
import { GraficoDespesas } from './grafico-despesas';
import { Categoria, DadosMovimentacao, Movimentacao, Tipo, dataCurta, dataLocal, moeda, nomeDoMes } from './movimentacao';
import { MovimentacoesService, mensagemDaApi } from './movimentacoes.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, FormMovimentacao, GraficoDespesas],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly api = inject(MovimentacoesService);
  private readonly injector = inject(Injector);
  private readonly destruicao = inject(DestroyRef);
  private readonly dialogoFormulario = viewChild.required<ElementRef<HTMLDialogElement>>('dialogoFormulario');
  private readonly dialogoExclusao = viewChild.required<ElementRef<HTMLDialogElement>>('dialogoExclusao');

  readonly moeda = moeda;
  readonly dataCurta = dataCurta;
  readonly nomeDoMes = nomeDoMes;
  readonly categorias = signal<Categoria[]>([]);
  readonly movimentacoes = signal<Movimentacao[]>([]);
  readonly carregando = signal(true);
  readonly erroCarregamento = signal('');
  readonly dadosDisponiveis = computed(() => !this.carregando() && !this.erroCarregamento());
  readonly mensagem = signal('');
  readonly salvando = signal(false);
  readonly erroModal = signal('');
  readonly formulario = signal<{ item: Movimentacao | null } | null>(null);
  readonly itemParaExcluir = signal<Movimentacao | null>(null);
  readonly secao = signal('visao-geral');

  private readonly hoje = new Date();
  private readonly mesAtual = dataLocal(this.hoje).slice(0, 7);
  private readonly mesAnterior = dataLocal(new Date(this.hoje.getFullYear(), this.hoje.getMonth() - 1, 1)).slice(0, 7);
  readonly periodo = signal(this.mesAtual);
  readonly filtroTipo = signal<Tipo | ''>('');
  readonly filtroCategoria = signal('');
  readonly meses = computed(() => {
    const meses = new Set([this.mesAtual, this.mesAnterior, ...this.movimentacoes().map(item => item.data.slice(0, 7))]);
    if (this.periodo()) meses.add(this.periodo());
    return [...meses].sort((a, b) => b.localeCompare(a));
  });
  readonly itensDoPeriodo = computed(() => {
    const periodo = this.periodo();
    return this.movimentacoes().filter(item => !periodo || item.data.startsWith(periodo));
  });
  readonly categoriasDoFiltro = computed(() => this.categorias().filter(
    categoria => !this.filtroTipo() || categoria.tipo === this.filtroTipo(),
  ));
  readonly categoriasPorId = computed(() => new Map(this.categorias().map(categoria => [categoria.id, categoria])));
  readonly itensVisiveis = computed(() => this.itensDoPeriodo().filter(item =>
    (!this.filtroTipo() || item.tipo === this.filtroTipo()) &&
    (!this.filtroCategoria() || item.categoria === this.filtroCategoria()),
  ));
  readonly totais = computed(() => {
    let receitas = 0;
    let despesas = 0;
    let entradas = 0;
    let saidas = 0;

    for (const item of this.itensDoPeriodo()) {
      if (item.tipo === 'receita') {
        receitas += item.valorCentavos;
        entradas++;
      } else {
        despesas += item.valorCentavos;
        saidas++;
      }
    }
    return { receitas, despesas, entradas, saidas, saldo: receitas - despesas };
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erroCarregamento.set('');

    forkJoin({ itens: this.api.listar(), categorias: this.api.categorias() })
      .pipe(takeUntilDestroyed(this.destruicao), finalize(() => this.carregando.set(false)))
      .subscribe({
        next: ({ itens, categorias }) => {
          this.movimentacoes.set(itens);
          this.categorias.set(categorias);
        },
        error: erro => this.erroCarregamento.set(
          mensagemDaApi(erro, 'Não foi possível conectar à API. Verifique se o servidor está em execução.'),
        ),
      });
  }

  selecionarTipo(tipo: Tipo | ''): void {
    this.filtroTipo.set(tipo);
    const categoria = this.categoriasPorId().get(this.filtroCategoria());
    if (tipo && categoria && categoria.tipo !== tipo) this.filtroCategoria.set('');
  }

  limparFiltros(): void {
    this.filtroTipo.set('');
    this.filtroCategoria.set('');
  }

  abrirFormulario(item: Movimentacao | null = null): void {
    this.erroModal.set('');
    this.mensagem.set('');
    this.formulario.set({ item });
    afterNextRender(() => this.dialogoFormulario().nativeElement.showModal(), { injector: this.injector });
  }

  abrirExclusao(item: Movimentacao): void {
    this.erroModal.set('');
    this.mensagem.set('');
    this.itemParaExcluir.set(item);
    afterNextRender(() => this.dialogoExclusao().nativeElement.showModal(), { injector: this.injector });
  }

  salvar(dados: DadosMovimentacao): void {
    const formulario = this.formulario();
    if (!formulario || this.salvando()) return;

    const id = formulario.item?.id;
    const operacao = id ? this.api.editar(id, dados) : this.api.criar(dados);
    this.salvando.set(true);
    this.erroModal.set('');

    operacao.pipe(takeUntilDestroyed(this.destruicao), finalize(() => this.salvando.set(false))).subscribe({
      next: item => {
        this.movimentacoes.update(itens => {
          const atualizados = id ? itens.map(anterior => anterior.id === id ? item : anterior) : [item, ...itens];
          return atualizados.sort((a, b) => b.data.localeCompare(a.data));
        });
        if (this.periodo() && !item.data.startsWith(this.periodo())) this.periodo.set(item.data.slice(0, 7));
        if (!this.itensVisiveis().some(visivel => visivel.id === item.id)) this.limparFiltros();

        this.dialogoFormulario().nativeElement.close();
        this.mensagem.set(id ? 'Movimentação atualizada.' : 'Movimentação adicionada.');
      },
      error: erro => this.erroModal.set(mensagemDaApi(erro, 'Não foi possível salvar a movimentação.')),
    });
  }

  excluir(): void {
    const item = this.itemParaExcluir();
    if (!item || this.salvando()) return;

    this.salvando.set(true);
    this.erroModal.set('');
    this.api.excluir(item.id)
      .pipe(takeUntilDestroyed(this.destruicao), finalize(() => this.salvando.set(false)))
      .subscribe({
        next: () => {
          this.movimentacoes.update(itens => itens.filter(atual => atual.id !== item.id));
          this.dialogoExclusao().nativeElement.close();
          this.mensagem.set('Movimentação excluída.');
        },
        error: erro => this.erroModal.set(mensagemDaApi(erro, 'Não foi possível excluir a movimentação.')),
      });
  }

  prevenirFechamento(evento: Event): void {
    if (this.salvando()) evento.preventDefault();
  }
}
