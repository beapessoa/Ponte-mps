import { TransicaoInvalidaError } from './erros/ErroDeInscricao.js';
import type { Inscricao } from './Inscricao.js';

export type StatusInscricao = 'pendente' | 'aprovada' | 'recusada';

/**
 * State: cada status da inscrição é uma classe que decide o que pode ser feito a
 * partir dele. Por padrão nenhuma transição é permitida; cada estado sobrescreve
 * só as que aceita.
 */
export abstract class EstadoInscricao {
  abstract readonly status: StatusInscricao;

  aprovar(_inscricao: Inscricao): void {
    throw new TransicaoInvalidaError(`Não é possível aprovar uma inscrição ${this.status}.`);
  }

  recusar(_inscricao: Inscricao): void {
    throw new TransicaoInvalidaError(`Não é possível recusar uma inscrição ${this.status}.`);
  }
}

/** Estado inicial: aguarda a decisão da ONG. */
export class InscricaoPendente extends EstadoInscricao {
  readonly status = 'pendente';

  aprovar(inscricao: Inscricao): void {
    inscricao.mudarEstado(new InscricaoAprovada());
  }

  recusar(inscricao: Inscricao): void {
    inscricao.mudarEstado(new InscricaoRecusada());
  }
}

/** Estado final: o voluntário está confirmado na ação. */
export class InscricaoAprovada extends EstadoInscricao {
  readonly status = 'aprovada';
}

/** Estado final: a ONG não aceitou a inscrição. */
export class InscricaoRecusada extends EstadoInscricao {
  readonly status = 'recusada';
}

const ESTADOS: Record<StatusInscricao, new () => EstadoInscricao> = {
  pendente: InscricaoPendente,
  aprovada: InscricaoAprovada,
  recusada: InscricaoRecusada,
};

/** Reconstrói o estado a partir do status gravado pela persistência. */
export function criarEstado(status: StatusInscricao): EstadoInscricao {
  return new ESTADOS[status]();
}
