import { EntidadeNaoEncontradaError } from '../entidades/erros/EntidadeNaoEncontradaError.js';
import { Inscricao } from '../entidades/Inscricao.js';
import { RepositorioInscricoes } from '../entidades/RepositorioInscricoes.js';

/** Mantém as inscrições apenas em memória: a coleção é perdida ao reiniciar o processo. */
export class RepositorioInscricoesRAM implements RepositorioInscricoes {
  private inscricoes: Inscricao[] = [];
  private proximoId = 1;

  adicionar(inscricao: Inscricao): Inscricao {
    inscricao.id = this.proximoId++;
    this.inscricoes.push(inscricao);
    return inscricao;
  }

  buscarPorId(id: number): Inscricao | undefined {
    return this.inscricoes.find((inscricao) => inscricao.id === id);
  }

  listarPorVaga(vagaId: number): Inscricao[] {
    return this.inscricoes.filter((inscricao) => inscricao.vagaId === vagaId);
  }

  atualizar(inscricao: Inscricao): Inscricao {
    const indice = this.inscricoes.findIndex((i) => i.id === inscricao.id);
    if (indice === -1) {
      throw new EntidadeNaoEncontradaError(`Inscrição ${inscricao.id} não encontrada.`);
    }
    this.inscricoes[indice] = inscricao;
    return inscricao;
  }

  removerPorVaga(vagaId: number): void {
    this.inscricoes = this.inscricoes.filter((inscricao) => inscricao.vagaId !== vagaId);
  }

  removerPorVoluntario(voluntarioId: number): void {
    this.inscricoes = this.inscricoes.filter((inscricao) => inscricao.voluntarioId !== voluntarioId);
  }
}
