import { Inscricao } from '../entidades/Inscricao.js';
import { RepositorioInscricoes } from '../entidades/RepositorioInscricoes.js';
import { RepositorioUsuarios } from '../entidades/RepositorioUsuarios.js';
import { RepositorioVagas } from '../entidades/RepositorioVagas.js';
import { Vaga } from '../entidades/Vaga.js';
import { Voluntario } from '../entidades/Voluntario.js';
import { EntidadeNaoEncontradaError } from '../entidades/erros/EntidadeNaoEncontradaError.js';
import { InscricaoDuplicadaError, VagaLotadaError } from '../entidades/erros/ErroDeInscricao.js';

export class ControladorInscricoes {
  constructor(
    private readonly repositorio: RepositorioInscricoes,
    private readonly repositorioVagas: RepositorioVagas,
    private readonly repositorioUsuarios: RepositorioUsuarios,
  ) {}

  inscrever(voluntarioId: number, vagaId: number): Inscricao {
    if (!(this.repositorioUsuarios.buscarPorId(voluntarioId) instanceof Voluntario)) {
      throw new EntidadeNaoEncontradaError(`Voluntário ${voluntarioId} não encontrado.`);
    }
    const vaga = this.buscarVaga(vagaId);
    if (this.repositorio.listarPorVaga(vagaId).some((i) => i.voluntarioId === voluntarioId)) {
      throw new InscricaoDuplicadaError(`Voluntário ${voluntarioId} já está inscrito na vaga ${vagaId}.`);
    }
    this.exigirPosicaoLivre(vaga);
    return this.repositorio.adicionar(new Inscricao(voluntarioId, vagaId));
  }

  listarInscricoes(vagaId: number): Inscricao[] {
    this.buscarVaga(vagaId);
    return this.repositorio.listarPorVaga(vagaId);
  }

  aprovarInscricao(id: number): Inscricao {
    const inscricao = this.buscarInscricao(id);
    if (inscricao.status === 'pendente') {
      this.exigirPosicaoLivre(this.buscarVaga(inscricao.vagaId));
    }
    inscricao.aprovar();
    return this.repositorio.atualizar(inscricao);
  }

  recusarInscricao(id: number): Inscricao {
    const inscricao = this.buscarInscricao(id);
    inscricao.recusar();
    return this.repositorio.atualizar(inscricao);
  }

  private buscarInscricao(id: number): Inscricao {
    const inscricao = this.repositorio.buscarPorId(id);
    if (!inscricao) {
      throw new EntidadeNaoEncontradaError(`Inscrição ${id} não encontrada.`);
    }
    return inscricao;
  }

  private buscarVaga(id: number): Vaga {
    const vaga = this.repositorioVagas.buscarPorId(id);
    if (!vaga) {
      throw new EntidadeNaoEncontradaError(`Vaga ${id} não encontrada.`);
    }
    return vaga;
  }

  private exigirPosicaoLivre(vaga: Vaga): void {
    const aprovados = this.repositorio.listarPorVaga(vaga.id!).filter((i) => i.status === 'aprovada').length;
    if (vaga.estaLotada(aprovados)) {
      throw new VagaLotadaError(`A vaga ${vaga.id} já preencheu todas as posições.`);
    }
  }
}
