import { Ong } from '../entidades/Ong.js';
import { RepositorioInscricoes } from '../entidades/RepositorioInscricoes.js';
import { RepositorioUsuarios } from '../entidades/RepositorioUsuarios.js';
import { RepositorioVagas } from '../entidades/RepositorioVagas.js';
import { Vaga } from '../entidades/Vaga.js';
import { VagaMemento } from '../entidades/VagaMemento.js';
import { CamposObrigatoriosError } from '../entidades/erros/ErroDeValidacao.js';
import { EntidadeNaoEncontradaError } from '../entidades/erros/EntidadeNaoEncontradaError.js';

type DadosVaga = Pick<Vaga, 'data' | 'local' | 'quantidadeVagas' | 'habilidadesExigidas'>;

function validarCampos({ data, local, quantidadeVagas, habilidadesExigidas }: DadosVaga): void {
  if (!data.trim() || !local.trim() || quantidadeVagas <= 0 || habilidadesExigidas.length === 0) {
    throw new CamposObrigatoriosError(
      'Data, local, quantidade de vagas e habilidades exigidas são obrigatórios para publicar uma vaga.',
    );
  }
}

export class ControladorVagas {
  constructor(
    private readonly repositorio: RepositorioVagas,
    private readonly repositorioUsuarios: RepositorioUsuarios,
    private readonly repositorioInscricoes?: RepositorioInscricoes,
  ) {}

  publicarVaga(
    ongId: number,
    data: string,
    local: string,
    quantidadeVagas: number,
    habilidadesExigidas: string[],
  ): Vaga {
    if (!(this.repositorioUsuarios.buscarPorId(ongId) instanceof Ong)) {
      throw new EntidadeNaoEncontradaError(`ONG ${ongId} não encontrada: só uma ONG cadastrada pode publicar vagas.`);
    }
    validarCampos({ data, local, quantidadeVagas, habilidadesExigidas });
    const vaga = new Vaga(ongId, data, local, quantidadeVagas, habilidadesExigidas);
    return this.repositorio.adicionar(vaga);
  }

  buscarVaga(id: number): Vaga | undefined {
    return this.repositorio.buscarPorId(id);
  }

  listarVagas(): Vaga[] {
    return this.repositorio.listarTodas();
  }

  atualizarVaga(id: number, dados: Partial<DadosVaga>): Vaga {
    const vaga = this.repositorio.buscarPorId(id);
    if (!vaga) {
      throw new EntidadeNaoEncontradaError(`Vaga ${id} não encontrada.`);
    }

    const atualizada = { ...vaga, ...dados };
    validarCampos(atualizada);
    Object.assign(vaga, atualizada);
    return this.repositorio.atualizar(vaga);
  }

  /** Devolve a vaga ao estado guardado no memento (usado para desfazer uma atualização). */
  restaurarVaga(id: number, memento: VagaMemento): Vaga {
    const vaga = this.repositorio.buscarPorId(id);
    if (!vaga) {
      throw new EntidadeNaoEncontradaError(`Vaga ${id} não encontrada.`);
    }
    vaga.restaurar(memento);
    return this.repositorio.atualizar(vaga);
  }

  /** Remove a vaga e suas inscrições, para que um id reaproveitado não herde inscritos. */
  removerVaga(id: number): void {
    this.repositorio.remover(id);
    this.repositorioInscricoes?.removerPorVaga(id);
  }
}
