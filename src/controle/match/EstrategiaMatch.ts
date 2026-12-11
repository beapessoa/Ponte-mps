import { Vaga } from '../../entidades/Vaga.js';
import { Voluntario } from '../../entidades/Voluntario.js';

export type CriterioMatch = 'habilidades' | 'localizacao' | 'disponibilidade';

/**
 * Strategy do Match (RN04): cada estratégia concreta decide, por um único
 * critério, se uma vaga é compatível com o perfil do voluntário.
 */
export interface EstrategiaMatch {
  readonly criterio: CriterioMatch;
  compativel(voluntario: Voluntario, vaga: Vaga): boolean;
}

/** Compara textos livres sem diferenciar maiúsculas, acentos e espaços nas pontas. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
