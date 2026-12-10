import { describe, expect, it } from 'vitest';
import { Inscricao } from '../../entidades/Inscricao.js';
import { NivelRegistro, Registrador } from '../../entidades/Registrador.js';
import { Vaga } from '../../entidades/Vaga.js';
import { LembreteAcao } from './LembreteAcao.js';

class RegistradorEmMemoria implements Registrador {
  readonly registros: { nivel: NivelRegistro; mensagem: string; contexto?: Record<string, unknown> }[] = [];
  registrar(nivel: NivelRegistro, mensagem: string, contexto?: Record<string, unknown>): void {
    this.registros.push({ nivel, mensagem, contexto });
  }
  fechar(): void {}
}

describe('LembreteAcao', () => {
  it('deve_registrar_no_log_o_lembrete_com_data_e_local_da_acao', () => {
    const registrador = new RegistradorEmMemoria();
    const vaga = new Vaga(1, '2026-12-20', 'Centro Comunitário', 2, ['enfermagem']);
    vaga.id = 7;
    const inscricao = new Inscricao(3, 7, 'aprovada');
    inscricao.id = 11;

    new LembreteAcao(registrador).inscricaoAprovada(inscricao, vaga);

    expect(registrador.registros).toEqual([
      {
        nivel: 'informacao',
        mensagem: 'Lembrete de ação enviado ao voluntário',
        contexto: { inscricaoId: 11, voluntarioId: 3, vagaId: 7, data: '2026-12-20', local: 'Centro Comunitário' },
      },
    ]);
  });
});
