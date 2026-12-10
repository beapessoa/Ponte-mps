import { EntidadeNaoEncontradaError } from '../entidades/erros/EntidadeNaoEncontradaError.js';
import { StatusInscricao } from '../entidades/EstadoInscricao.js';
import { Inscricao } from '../entidades/Inscricao.js';
import { RepositorioInscricoes } from '../entidades/RepositorioInscricoes.js';
import { gravarRegistros, lerRegistros, proximoId } from './arquivoBinario.js';

function reidratarInscricao(registro: Record<string, unknown>): Inscricao {
  const inscricao = new Inscricao(
    registro.voluntarioId as number,
    registro.vagaId as number,
    registro.status as StatusInscricao,
  );
  inscricao.id = registro.id as number | undefined;
  return inscricao;
}

/** Grava o status no lugar do objeto de estado, que a serialização v8 não reconstrói. */
const paraRegistro = ({ id, voluntarioId, vagaId, status }: Inscricao) => ({ id, voluntarioId, vagaId, status });

/**
 * Persiste as inscrições num arquivo binário local (serialização v8), sobrevivendo
 * a reinícios do processo. Cada operação relê e regrava o arquivo inteiro.
 */
export class RepositorioInscricoesArquivo implements RepositorioInscricoes {
  constructor(private readonly caminhoArquivo: string) {}

  adicionar(inscricao: Inscricao): Inscricao {
    const inscricoes = this.lerArquivo();
    const novoId = proximoId(inscricoes);
    this.escreverArquivo([...inscricoes.map(paraRegistro), { ...paraRegistro(inscricao), id: novoId }]);
    inscricao.id = novoId;
    return inscricao;
  }

  buscarPorId(id: number): Inscricao | undefined {
    return this.lerArquivo().find((inscricao) => inscricao.id === id);
  }

  listarPorVaga(vagaId: number): Inscricao[] {
    return this.lerArquivo().filter((inscricao) => inscricao.vagaId === vagaId);
  }

  atualizar(inscricao: Inscricao): Inscricao {
    const inscricoes = this.lerArquivo();
    const indice = inscricoes.findIndex((i) => i.id === inscricao.id);
    if (indice === -1) {
      throw new EntidadeNaoEncontradaError(`Inscrição ${inscricao.id} não encontrada.`);
    }
    inscricoes[indice] = inscricao;
    this.escreverArquivo(inscricoes.map(paraRegistro));
    return inscricao;
  }

  removerPorVaga(vagaId: number): void {
    this.escreverArquivo(this.lerArquivo().filter((i) => i.vagaId !== vagaId).map(paraRegistro));
  }

  removerPorVoluntario(voluntarioId: number): void {
    this.escreverArquivo(this.lerArquivo().filter((i) => i.voluntarioId !== voluntarioId).map(paraRegistro));
  }

  private lerArquivo(): Inscricao[] {
    return lerRegistros(this.caminhoArquivo, 'inscrições', reidratarInscricao);
  }

  private escreverArquivo(registros: object[]): void {
    gravarRegistros(this.caminhoArquivo, 'inscrições', registros);
  }
}
