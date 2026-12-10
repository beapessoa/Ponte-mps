import { describe, expect, it } from 'vitest';
import { TransicaoInvalidaError } from './erros/ErroDeInscricao.js';
import { Inscricao } from './Inscricao.js';

describe('Inscricao (State)', () => {
  it('deve_nascer_pendente', () => {
    expect(new Inscricao(2, 1).status).toBe('pendente');
  });

  it('deve_aprovar_inscricao_pendente', () => {
    const inscricao = new Inscricao(2, 1);

    inscricao.aprovar();

    expect(inscricao.status).toBe('aprovada');
  });

  it('deve_recusar_inscricao_pendente', () => {
    const inscricao = new Inscricao(2, 1);

    inscricao.recusar();

    expect(inscricao.status).toBe('recusada');
  });

  it.each(['aprovada', 'recusada'] as const)('nao_deve_mudar_uma_inscricao_ja_%s', (status) => {
    const inscricao = new Inscricao(2, 1, status);

    expect(() => inscricao.aprovar()).toThrow(TransicaoInvalidaError);
    expect(() => inscricao.recusar()).toThrow(TransicaoInvalidaError);
    expect(inscricao.status).toBe(status);
  });
});
