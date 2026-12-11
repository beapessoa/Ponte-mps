import { describe, expect, it } from 'vitest';
import { Vaga } from '../../entidades/Vaga.js';
import { Voluntario } from '../../entidades/Voluntario.js';
import { MatchPorLocalizacao } from './MatchPorLocalizacao.js';

const voluntario = (localizacao: string) =>
  new Voluntario('Rafael', 'rafael', 'Abcdef@1', ['enfermagem'], 'manhãs', localizacao);
const vaga = (local: string) => new Vaga(1, '2026-12-20', local, 2, ['enfermagem']);

describe('MatchPorLocalizacao', () => {
  const estrategia = new MatchPorLocalizacao();

  it('deve_aceitar_quando_o_local_da_vaga_cita_a_cidade_do_voluntario', () => {
    expect(estrategia.compativel(voluntario('João Pessoa/PB'), vaga('Centro Comunitário, João Pessoa'))).toBe(true);
  });

  it('deve_recusar_vaga_de_outra_cidade', () => {
    expect(estrategia.compativel(voluntario('João Pessoa/PB'), vaga('Ginásio, Campina Grande'))).toBe(false);
  });

  it('deve_ignorar_maiusculas_e_acentos_ao_comparar', () => {
    expect(estrategia.compativel(voluntario('Joao pessoa'), vaga('CENTRO, JOÃO PESSOA'))).toBe(true);
  });

  it('deve_recusar_quando_a_localizacao_do_voluntario_esta_vazia', () => {
    expect(estrategia.compativel(voluntario(' '), vaga('Centro, João Pessoa'))).toBe(false);
  });
});
