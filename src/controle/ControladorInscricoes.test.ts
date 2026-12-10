import { beforeEach, describe, expect, it } from 'vitest';
import { EntidadeNaoEncontradaError } from '../entidades/erros/EntidadeNaoEncontradaError.js';
import { InscricaoDuplicadaError, TransicaoInvalidaError, VagaLotadaError } from '../entidades/erros/ErroDeInscricao.js';
import { Ong } from '../entidades/Ong.js';
import { Vaga } from '../entidades/Vaga.js';
import { Voluntario } from '../entidades/Voluntario.js';
import { RepositorioInscricoesRAM } from '../infra/RepositorioInscricoesRAM.js';
import { RepositorioUsuariosRAM } from '../infra/RepositorioUsuariosRAM.js';
import { RepositorioVagasRAM } from '../infra/RepositorioVagasRAM.js';
import { ControladorInscricoes } from './ControladorInscricoes.js';

const SENHA_VALIDA = 'Abcdef@1';

describe('ControladorInscricoes', () => {
  let controlador: ControladorInscricoes;
  let ongId: number;
  let rafael: number;
  let joao: number;
  let vagaId: number;

  beforeEach(() => {
    const usuarios = new RepositorioUsuariosRAM();
    const vagas = new RepositorioVagasRAM();
    ongId = usuarios.adicionar(new Ong('Amigos do Bairro', 'amigos', SENHA_VALIDA, 'Saúde', 'Ações de saúde.')).id!;
    const voluntario = (nome: string, login: string) =>
      usuarios.adicionar(new Voluntario(nome, login, SENHA_VALIDA, ['enfermagem'], 'manhãs', 'João Pessoa/PB')).id!;
    rafael = voluntario('Rafael', 'rafael');
    joao = voluntario('João', 'joao');
    vagaId = vagas.adicionar(new Vaga(ongId, '2026-12-20', 'Centro Comunitário', 1, ['enfermagem'])).id!;
    controlador = new ControladorInscricoes(new RepositorioInscricoesRAM(), vagas, usuarios);
  });

  it('deve_registrar_a_inscricao_como_pendente', () => {
    const inscricao = controlador.inscrever(rafael, vagaId);

    expect(inscricao.status).toBe('pendente');
    expect(controlador.listarInscricoes(vagaId)).toEqual([inscricao]);
  });

  it('deve_recusar_inscricao_de_quem_nao_e_voluntario', () => {
    expect(() => controlador.inscrever(ongId, vagaId)).toThrow(EntidadeNaoEncontradaError);
  });

  it('deve_recusar_inscricao_em_vaga_inexistente', () => {
    expect(() => controlador.inscrever(rafael, 999)).toThrow(EntidadeNaoEncontradaError);
  });

  it('deve_recusar_inscricao_repetida', () => {
    controlador.inscrever(rafael, vagaId);

    expect(() => controlador.inscrever(rafael, vagaId)).toThrow(InscricaoDuplicadaError);
  });

  it('deve_recusar_aprovacao_alem_do_limite_da_vaga', () => {
    const primeira = controlador.inscrever(rafael, vagaId);
    const segunda = controlador.inscrever(joao, vagaId);
    controlador.aprovarInscricao(primeira.id!);

    expect(() => controlador.aprovarInscricao(segunda.id!)).toThrow(VagaLotadaError);
    expect(segunda.status).toBe('pendente');
  });

  it('deve_recusar_nova_inscricao_em_vaga_lotada', () => {
    controlador.aprovarInscricao(controlador.inscrever(rafael, vagaId).id!);

    expect(() => controlador.inscrever(joao, vagaId)).toThrow(VagaLotadaError);
  });

  it('deve_recusar_uma_inscricao_pendente_e_nao_permitir_aprova_la_depois', () => {
    const inscricao = controlador.inscrever(rafael, vagaId);

    expect(controlador.recusarInscricao(inscricao.id!).status).toBe('recusada');
    expect(() => controlador.aprovarInscricao(inscricao.id!)).toThrow(TransicaoInvalidaError);
  });

  it('deve_lancar_erro_ao_aprovar_inscricao_inexistente', () => {
    expect(() => controlador.aprovarInscricao(999)).toThrow(EntidadeNaoEncontradaError);
  });
});
