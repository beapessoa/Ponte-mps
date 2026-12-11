import { Vaga } from '../../entidades/Vaga.js';
import { Voluntario } from '../../entidades/Voluntario.js';
import { EstrategiaMatch, normalizar } from './EstrategiaMatch.js';

const DIAS_DA_SEMANA = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const FIM_DE_SEMANA = [0, 6];
const DIAS_UTEIS = [1, 2, 3, 4, 5];

/**
 * Compatível quando o dia da semana da vaga está entre os dias em que o
 * voluntário se disse disponível. A vaga só guarda a data, sem turno; por isso,
 * uma disponibilidade que só cita turnos ("manhãs") não restringe o dia.
 */
export class MatchPorDisponibilidade implements EstrategiaMatch {
  readonly criterio = 'disponibilidade';

  compativel(voluntario: Voluntario, vaga: Vaga): boolean {
    const dias = diasDisponiveis(normalizar(voluntario.disponibilidade));
    if (dias.size === 0) {
      return true;
    }
    return dias.has(new Date(`${vaga.data}T00:00:00Z`).getUTCDay());
  }
}

/** Dias da semana (0 = domingo) citados no texto: nomes, intervalos ("segunda a sexta"), fim de semana e dias úteis. */
function diasDisponiveis(texto: string): Set<number> {
  const dias = new Set<number>();
  if (/fins? de semana/.test(texto)) FIM_DE_SEMANA.forEach((d) => dias.add(d));
  if (/dias? ute(is|l)|durante a semana/.test(texto)) DIAS_UTEIS.forEach((d) => dias.add(d));

  const nomes = DIAS_DA_SEMANA.join('|');
  for (const [, inicio, fim] of texto.matchAll(new RegExp(`(${nomes})\\S* a (${nomes})`, 'g'))) {
    for (let d = DIAS_DA_SEMANA.indexOf(inicio); ; d = (d + 1) % 7) {
      dias.add(d);
      if (d === DIAS_DA_SEMANA.indexOf(fim)) break;
    }
  }
  DIAS_DA_SEMANA.forEach((nome, d) => {
    if (texto.includes(nome)) dias.add(d);
  });
  return dias;
}
