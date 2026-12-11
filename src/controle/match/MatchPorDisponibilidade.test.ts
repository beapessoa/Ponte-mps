import { describe, expect, it } from 'vitest';
import { Vaga } from '../../entidades/Vaga.js';
import { Voluntario } from '../../entidades/Voluntario.js';
import { MatchPorDisponibilidade } from './MatchPorDisponibilidade.js';

const SABADO = '2026-12-19';
const SEGUNDA = '2026-12-21';
const QUARTA = '2026-12-23';

const voluntario = (disponibilidade: string) =>
  new Voluntario('Rafael', 'rafael', 'Abcdef@1', ['enfermagem'], disponibilidade, 'João Pessoa/PB');
const vaga = (data: string) => new Vaga(1, data, 'João Pessoa', 2, ['enfermagem']);

describe('MatchPorDisponibilidade', () => {
  const estrategia = new MatchPorDisponibilidade();

  it('deve_aceitar_vaga_em_dia_da_semana_citado', () => {
    expect(estrategia.compativel(voluntario('segundas e quartas'), vaga(QUARTA))).toBe(true);
  });

  it('deve_recusar_vaga_em_dia_da_semana_nao_citado', () => {
    expect(estrategia.compativel(voluntario('segundas e quartas'), vaga(SABADO))).toBe(false);
  });

  it('deve_entender_fim_de_semana', () => {
    expect(estrategia.compativel(voluntario('fins de semana'), vaga(SABADO))).toBe(true);
    expect(estrategia.compativel(voluntario('fins de semana'), vaga(SEGUNDA))).toBe(false);
  });

  it('deve_entender_intervalo_de_dias', () => {
    expect(estrategia.compativel(voluntario('segunda a sexta'), vaga(QUARTA))).toBe(true);
    expect(estrategia.compativel(voluntario('segunda a sexta'), vaga(SABADO))).toBe(false);
  });

  it('deve_entender_dias_uteis', () => {
    expect(estrategia.compativel(voluntario('dias úteis, de manhã'), vaga(SEGUNDA))).toBe(true);
    expect(estrategia.compativel(voluntario('dias úteis, de manhã'), vaga(SABADO))).toBe(false);
  });

  it('deve_aceitar_qualquer_dia_quando_so_cita_turno', () => {
    expect(estrategia.compativel(voluntario('manhãs'), vaga(SABADO))).toBe(true);
  });
});
