import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EntidadeNaoEncontradaError } from '../entidades/erros/EntidadeNaoEncontradaError.js';
import { Inscricao } from '../entidades/Inscricao.js';
import { RepositorioInscricoesArquivo } from './RepositorioInscricoesArquivo.js';

describe('RepositorioInscricoesArquivo', () => {
  let diretorio: string;
  let caminhoArquivo: string;

  beforeEach(() => {
    diretorio = mkdtempSync(join(tmpdir(), 'ponte-inscricoes-'));
    caminhoArquivo = join(diretorio, 'inscricoes.bin');
  });

  afterEach(() => {
    rmSync(diretorio, { recursive: true, force: true });
  });

  it('deve_manter_o_estado_da_inscricao_entre_instancias', () => {
    const repositorio = new RepositorioInscricoesArquivo(caminhoArquivo);
    const inscricao = repositorio.adicionar(new Inscricao(2, 1));
    inscricao.aprovar();
    repositorio.atualizar(inscricao);

    const lida = new RepositorioInscricoesArquivo(caminhoArquivo).buscarPorId(inscricao.id!);

    expect(lida).toBeInstanceOf(Inscricao);
    expect(lida).toMatchObject({ id: 1, voluntarioId: 2, vagaId: 1 });
    expect(lida?.status).toBe('aprovada');
  });

  it('deve_remover_as_inscricoes_de_uma_vaga_e_de_um_voluntario', () => {
    const repositorio = new RepositorioInscricoesArquivo(caminhoArquivo);
    repositorio.adicionar(new Inscricao(2, 1));
    repositorio.adicionar(new Inscricao(2, 5));
    repositorio.adicionar(new Inscricao(3, 5));

    repositorio.removerPorVaga(1);
    repositorio.removerPorVoluntario(3);

    expect(repositorio.listarPorVaga(1)).toEqual([]);
    expect(repositorio.listarPorVaga(5).map((i) => i.voluntarioId)).toEqual([2]);
  });

  it('deve_lancar_erro_ao_atualizar_inscricao_inexistente', () => {
    const inscricao = new Inscricao(2, 1);
    inscricao.id = 999;

    expect(() => new RepositorioInscricoesArquivo(caminhoArquivo).atualizar(inscricao)).toThrow(EntidadeNaoEncontradaError);
  });
});
