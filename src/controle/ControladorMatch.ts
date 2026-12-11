import { RepositorioUsuarios } from '../entidades/RepositorioUsuarios.js';
import { RepositorioVagas } from '../entidades/RepositorioVagas.js';
import { Vaga } from '../entidades/Vaga.js';
import { Voluntario } from '../entidades/Voluntario.js';
import { EntidadeNaoEncontradaError } from '../entidades/erros/EntidadeNaoEncontradaError.js';
import { EstrategiaMatch, normalizar } from './match/EstrategiaMatch.js';
import { MatchPorDisponibilidade } from './match/MatchPorDisponibilidade.js';
import { MatchPorHabilidades } from './match/MatchPorHabilidades.js';
import { MatchPorLocalizacao } from './match/MatchPorLocalizacao.js';

export interface FiltrosBusca {
  data?: string;
  local?: string;
  habilidade?: string;
}

/**
 * Contexto do Strategy (RF04): sugere ao voluntário só as vagas que passam em
 * todas as estratégias de compatibilidade (RN04). Os critérios são injetados,
 * então trocar ou acrescentar um critério não muda este controlador.
 */
export class ControladorMatch {
  constructor(
    private readonly repositorioVagas: RepositorioVagas,
    private readonly repositorioUsuarios: RepositorioUsuarios,
    private readonly estrategias: EstrategiaMatch[] = [
      new MatchPorHabilidades(),
      new MatchPorDisponibilidade(),
      new MatchPorLocalizacao(),
    ],
  ) {}

  sugerirVagas(voluntarioId: number): Vaga[] {
    const voluntario = this.buscarVoluntario(voluntarioId);
    return this.repositorioVagas
      .listarTodas()
      .filter((vaga) => this.estrategias.every((estrategia) => estrategia.compativel(voluntario, vaga)));
  }

  /** Busca manual: cada filtro informado restringe o resultado; sem filtros devolve todas as vagas. */
  buscarVagas(filtros: FiltrosBusca): Vaga[] {
    return this.repositorioVagas.listarTodas().filter(
      (vaga) =>
        (!filtros.data || vaga.data === filtros.data) &&
        (!filtros.local || normalizar(vaga.local).includes(normalizar(filtros.local))) &&
        (!filtros.habilidade ||
          vaga.habilidadesExigidas.some((exigida) => normalizar(exigida).includes(normalizar(filtros.habilidade!)))),
    );
  }

  private buscarVoluntario(id: number): Voluntario {
    const usuario = this.repositorioUsuarios.buscarPorId(id);
    if (!(usuario instanceof Voluntario)) {
      throw new EntidadeNaoEncontradaError(`Voluntário ${id} não encontrado.`);
    }
    return usuario;
  }
}
