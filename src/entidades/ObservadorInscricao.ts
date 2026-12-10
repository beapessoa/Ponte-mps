import type { Inscricao } from './Inscricao.js';
import type { Vaga } from './Vaga.js';

/**
 * Observer: quem quer reagir a uma inscrição aprovada (ex.: o lembrete do RF08)
 * implementa esta interface e se registra no `ControladorInscricoes`, que é o
 * sujeito. Assim o controlador não conhece o que é feito depois da aprovação.
 */
export interface ObservadorInscricao {
  inscricaoAprovada(inscricao: Inscricao, vaga: Vaga): void;
}
