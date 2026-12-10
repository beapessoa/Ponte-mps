import { Inscricao } from './Inscricao.js';

export interface RepositorioInscricoes {
  adicionar(inscricao: Inscricao): Inscricao;
  buscarPorId(id: number): Inscricao | undefined;
  listarPorVaga(vagaId: number): Inscricao[];
  atualizar(inscricao: Inscricao): Inscricao;
  removerPorVaga(vagaId: number): void;
  removerPorVoluntario(voluntarioId: number): void;
}
