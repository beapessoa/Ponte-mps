import { Vaga } from '../../entidades/Vaga.js';
import { Voluntario } from '../../entidades/Voluntario.js';
import { EstrategiaMatch, normalizar } from './EstrategiaMatch.js';

/**
 * Compatível quando o local da vaga cita a cidade do voluntário. A localização
 * do voluntário é a cidade, às vezes com a UF ("João Pessoa/PB"); o local da
 * vaga é um endereço livre ("Centro Comunitário, João Pessoa").
 */
export class MatchPorLocalizacao implements EstrategiaMatch {
  readonly criterio = 'localizacao';

  compativel(voluntario: Voluntario, vaga: Vaga): boolean {
    const cidade = normalizar(voluntario.localizacao.split(/[/,-]/)[0]);
    return cidade !== '' && normalizar(vaga.local).includes(cidade);
  }
}
