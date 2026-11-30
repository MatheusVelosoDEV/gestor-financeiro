import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Categoria, DadosMovimentacao, Movimentacao } from './movimentacao';

@Injectable({ providedIn: 'root' })
export class MovimentacoesService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/movimentacoes';

  listar() {
    return this.http.get<Movimentacao[]>(this.url);
  }

  categorias() {
    return this.http.get<Categoria[]>('/api/categorias');
  }

  criar(dados: DadosMovimentacao) {
    return this.http.post<Movimentacao>(this.url, dados);
  }

  editar(id: string, dados: DadosMovimentacao) {
    return this.http.put<Movimentacao>(this.url + '/' + id, dados);
  }

  excluir(id: string) {
    return this.http.delete<{ id: string; mensagem: string }>(this.url + '/' + id);
  }
}

export function mensagemDaApi(erro: unknown, alternativa: string): string {
  if (erro instanceof HttpErrorResponse && typeof erro.error?.mensagem === 'string') {
    return erro.error.mensagem;
  }
  return alternativa;
}
