import { Inscricao } from '../../entidades/Inscricao.js';
import { ObservadorInscricao } from '../../entidades/ObservadorInscricao.js';
import { Registrador } from '../../entidades/Registrador.js';
import { Vaga } from '../../entidades/Vaga.js';

/**
 * Observador concreto do RF08: quando uma inscrição é aprovada, gera o lembrete da ação
 * (data e local) para o voluntário. Enquanto não há serviço de e-mail, o lembrete vai
 * para o log pela porta `Registrador`, sem conhecer a biblioteca de log (ADR-0004).
 */
export class LembreteAcao implements ObservadorInscricao {
  constructor(private readonly registrador: Registrador) {}

  inscricaoAprovada(inscricao: Inscricao, vaga: Vaga): void {
    this.registrador.registrar('informacao', 'Lembrete de ação enviado ao voluntário', {
      inscricaoId: inscricao.id,
      voluntarioId: inscricao.voluntarioId,
      vagaId: vaga.id,
      data: vaga.data,
      local: vaga.local,
    });
  }
}
