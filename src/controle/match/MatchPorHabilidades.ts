import { Vaga } from '../../entidades/Vaga.js';
import { Voluntario } from '../../entidades/Voluntario.js';
import { EstrategiaMatch, normalizar } from './EstrategiaMatch.js';

/** Compatível quando o voluntário tem todas as habilidades que a vaga exige. */
export class MatchPorHabilidades implements EstrategiaMatch {
  readonly criterio = 'habilidades';

  compativel(voluntario: Voluntario, vaga: Vaga): boolean {
    const habilidades = new Set(voluntario.habilidades.map(normalizar));
    return vaga.habilidadesExigidas.every((exigida) => habilidades.has(normalizar(exigida)));
  }
}
