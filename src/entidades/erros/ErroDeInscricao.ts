export abstract class ErroDeInscricao extends Error {
  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** O estado atual da inscrição não permite a operação pedida (RN05). */
export class TransicaoInvalidaError extends ErroDeInscricao {
  constructor(message: string) {
    super(message);
  }
}

/** A vaga já tem tantos aprovados quanto posições (RN06). */
export class VagaLotadaError extends ErroDeInscricao {
  constructor(message: string) {
    super(message);
  }
}

/** O voluntário já tem uma inscrição nesta vaga. */
export class InscricaoDuplicadaError extends ErroDeInscricao {
  constructor(message: string) {
    super(message);
  }
}
