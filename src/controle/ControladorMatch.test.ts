import { beforeEach, describe, expect, it } from 'vitest';
import { EntidadeNaoEncontradaError } from '../entidades/erros/EntidadeNaoEncontradaError.js';
import { Ong } from '../entidades/Ong.js';
import { Vaga } from '../entidades/Vaga.js';
import { Voluntario } from '../entidades/Voluntario.js';
import { RepositorioUsuariosRAM } from '../infra/RepositorioUsuariosRAM.js';
import { RepositorioVagasRAM } from '../infra/RepositorioVagasRAM.js';
import { ControladorMatch } from './ControladorMatch.js';
import { EstrategiaMatch } from './match/EstrategiaMatch.js';

const SENHA_VALIDA = 'Abcdef@1';
const QUARTA = '2026-12-23';
const SABADO = '2026-12-19';

describe('ControladorMatch', () => {
  let usuarios: RepositorioUsuariosRAM;
  let vagas: RepositorioVagasRAM;
  let controlador: ControladorMatch;
  let ongId: number;
  let enfermeiraId: number;

  const publicar = (data: string, local: string, habilidades: string[]) =>
    vagas.adicionar(new Vaga(ongId, data, local, 2, habilidades)).id!;

  beforeEach(() => {
    usuarios = new RepositorioUsuariosRAM();
    vagas = new RepositorioVagasRAM();
    ongId = usuarios.adicionar(new Ong('Amigos do Bairro', 'amigos', SENHA_VALIDA, 'Saúde', 'Ações de saúde.')).id!;
    enfermeiraId = usuarios.adicionar(
      new Voluntario('Ana', 'ana', SENHA_VALIDA, ['enfermagem'], 'segunda a sexta', 'João Pessoa/PB'),
    ).id!;
    controlador = new ControladorMatch(vagas, usuarios);
  });

  it('deve_sugerir_apenas_a_vaga_compativel_com_o_perfil', () => {
    const compativel = publicar(QUARTA, 'Centro Comunitário, João Pessoa', ['enfermagem']);
    publicar(QUARTA, 'Oficina, João Pessoa', ['carpintaria']);

    expect(controlador.sugerirVagas(enfermeiraId).map((v) => v.id)).toEqual([compativel]);
  });

  it('deve_nao_sugerir_vaga_de_outra_cidade', () => {
    publicar(QUARTA, 'Ginásio, Campina Grande', ['enfermagem']);

    expect(controlador.sugerirVagas(enfermeiraId)).toEqual([]);
  });

  it('deve_nao_sugerir_vaga_em_dia_em_que_o_voluntario_nao_pode', () => {
    publicar(SABADO, 'Centro Comunitário, João Pessoa', ['enfermagem']);

    expect(controlador.sugerirVagas(enfermeiraId)).toEqual([]);
  });

  it('deve_exigir_que_todas_as_estrategias_aprovem_a_vaga', () => {
    publicar(QUARTA, 'Centro Comunitário, João Pessoa', ['enfermagem']);
    const recusaTudo: EstrategiaMatch = { criterio: 'habilidades', compativel: () => false };

    expect(new ControladorMatch(vagas, usuarios, [recusaTudo]).sugerirVagas(enfermeiraId)).toEqual([]);
  });

  it('deve_aceitar_estrategia_trocada_sem_alterar_o_controlador', () => {
    const id = publicar(SABADO, 'Ginásio, Campina Grande', ['carpintaria']);
    const aceitaTudo: EstrategiaMatch = { criterio: 'habilidades', compativel: () => true };

    expect(new ControladorMatch(vagas, usuarios, [aceitaTudo]).sugerirVagas(enfermeiraId).map((v) => v.id)).toEqual([id]);
  });

  it('deve_recusar_sugestao_para_quem_nao_e_voluntario', () => {
    expect(() => controlador.sugerirVagas(ongId)).toThrow(EntidadeNaoEncontradaError);
    expect(() => controlador.sugerirVagas(999)).toThrow(EntidadeNaoEncontradaError);
  });

  describe('busca manual', () => {
    it('deve_filtrar_por_data_local_e_habilidade', () => {
      const alvo = publicar(QUARTA, 'Centro, João Pessoa', ['enfermagem']);
      publicar(SABADO, 'Centro, João Pessoa', ['enfermagem']);
      publicar(QUARTA, 'Ginásio, Campina Grande', ['enfermagem']);
      publicar(QUARTA, 'Centro, João Pessoa', ['cozinha']);

      const achadas = controlador.buscarVagas({ data: QUARTA, local: 'joao pessoa', habilidade: 'Enfermagem' });

      expect(achadas.map((v) => v.id)).toEqual([alvo]);
    });

    it('deve_devolver_todas_as_vagas_sem_filtros', () => {
      publicar(QUARTA, 'Centro, João Pessoa', ['enfermagem']);
      publicar(SABADO, 'Ginásio, Campina Grande', ['cozinha']);

      expect(controlador.buscarVagas({})).toHaveLength(2);
    });
  });
});
