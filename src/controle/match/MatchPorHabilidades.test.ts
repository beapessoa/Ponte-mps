import { describe, expect, it } from 'vitest';
import { Vaga } from '../../entidades/Vaga.js';
import { Voluntario } from '../../entidades/Voluntario.js';
import { MatchPorHabilidades } from './MatchPorHabilidades.js';

const voluntario = (habilidades: string[]) =>
  new Voluntario('Rafael', 'rafael', 'Abcdef@1', habilidades, 'manhãs', 'João Pessoa/PB');
const vaga = (habilidadesExigidas: string[]) => new Vaga(1, '2026-12-20', 'João Pessoa', 2, habilidadesExigidas);

describe('MatchPorHabilidades', () => {
  const estrategia = new MatchPorHabilidades();

  it('deve_aceitar_quando_o_voluntario_tem_todas_as_habilidades_exigidas', () => {
    expect(estrategia.compativel(voluntario(['enfermagem', 'cozinha']), vaga(['enfermagem']))).toBe(true);
  });

  it('deve_recusar_quando_falta_alguma_habilidade_exigida', () => {
    expect(estrategia.compativel(voluntario(['enfermagem']), vaga(['enfermagem', 'carpintaria']))).toBe(false);
  });

  it('deve_ignorar_maiusculas_e_acentos_ao_comparar', () => {
    expect(estrategia.compativel(voluntario(['Primeiros Socorros', 'Educação']), vaga(['primeiros socorros', 'educacao']))).toBe(true);
  });

  it('deve_aceitar_vaga_que_nao_exige_habilidade', () => {
    expect(estrategia.compativel(voluntario(['enfermagem']), vaga([]))).toBe(true);
  });
});
