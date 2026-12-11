import { criarEstado, EstadoInscricao, StatusInscricao } from './EstadoInscricao.js';

/** Contexto do State: delega `aprovar` e `recusar` ao estado atual. */
export class Inscricao {
  id?: number;
  voluntarioId: number;
  vagaId: number;
  private estado: EstadoInscricao;

  constructor(voluntarioId: number, vagaId: number, status: StatusInscricao = 'pendente') {
    this.voluntarioId = voluntarioId;
    this.vagaId = vagaId;
    this.estado = criarEstado(status);
  }

  get status(): StatusInscricao {
    return this.estado.status;
  }

  aprovar(): void {
    this.estado.aprovar(this);
  }

  recusar(): void {
    this.estado.recusar(this);
  }

  /** Usado pelos estados para fazer a transição; o resto do sistema usa `aprovar` e `recusar`. */
  mudarEstado(estado: EstadoInscricao): void {
    this.estado = estado;
  }
}
