import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria, DadosMovimentacao, Movimentacao, Tipo, dataLocal, lerValorCentavos } from './movimentacao';

@Component({
  selector: 'app-form-movimentacao',
  imports: [ReactiveFormsModule],
  templateUrl: './form-movimentacao.html',
  styleUrl: './form-movimentacao.css',
})
export class FormMovimentacao implements OnInit {
  readonly categorias = input.required<Categoria[]>();
  readonly item = input<Movimentacao | null>(null);
  readonly salvando = input(false);
  readonly erro = input('');
  readonly enviar = output<DadosMovimentacao>();
  readonly cancelar = output<void>();
  readonly tentouEnviar = signal(false);

  readonly form = inject(FormBuilder).nonNullable.group({
    tipo: ['despesa' as Tipo],
    descricao: ['', [Validators.required, Validators.maxLength(100)]],
    categoria: ['', Validators.required],
    data: [dataLocal(), [Validators.required, Validators.pattern(/^[1-9]\d{3}-\d{2}-\d{2}$/)]],
    valor: ['', Validators.required],
  });
  readonly tipo = toSignal(this.form.controls.tipo.valueChanges, { requireSync: false, initialValue: 'despesa' });
  readonly categoriasDoTipo = computed(() => this.categorias().filter(item => item.tipo === this.tipo()));

  ngOnInit(): void {
    const item = this.item();
    if (!item) return;

    this.form.setValue({
      tipo: item.tipo,
      descricao: item.descricao,
      categoria: item.categoria,
      data: item.data,
      valor: (item.valorCentavos / 100).toFixed(2).replace('.', ','),
    });
  }

  mudarTipo(tipo: Tipo): void {
    if (tipo === this.tipo()) return;
    this.form.controls.tipo.setValue(tipo);
    this.form.controls.categoria.setValue('');
  }

  salvar(): void {
    this.tentouEnviar.set(true);
    const { descricao, categoria, data, tipo, valor } = this.form.getRawValue();
    const valorCentavos = lerValorCentavos(valor);
    if (this.form.invalid || !descricao.trim() || valorCentavos === null || this.salvando()) return;

    this.enviar.emit({ descricao: descricao.trim(), tipo, categoria, data, valorCentavos });
  }

  valorInvalido(): boolean {
    return this.tentouEnviar() && lerValorCentavos(this.form.controls.valor.value) === null;
  }
}
