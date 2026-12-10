# ADR-0007: State para o ciclo de vida da inscrição

- **Status:** aceito
- **Data:** 2026-12-10
- **Requisitos relacionados:** RF05, RF06

## Contexto

Uma inscrição nasce pendente e a ONG a aprova ou recusa (RN05). O que se pode fazer com ela depende do status: só uma inscrição pendente pode ser decidida. Com um campo de texto, cada operação precisaria de seus próprios `if` sobre o status, e um status novo (como a lista de espera sugerida no UC06) obrigaria a revisar todos eles.

## Decisão

Padrão State, com três papéis:

- **Contexto — `Inscricao`:** guarda o estado atual e delega a ele `aprovar()` e `recusar()`.
- **Estado — `EstadoInscricao`:** classe abstrata que, por padrão, recusa toda transição com `TransicaoInvalidaError`.
- **Estados concretos — `InscricaoPendente`, `InscricaoAprovada` e `InscricaoRecusada`:** só `InscricaoPendente` sobrescreve as transições; os outros dois são finais.

O limite de posições da vaga (RN06) não fica no estado, porque depende das outras inscrições: `ControladorInscricoes` conta as aprovadas e pergunta à `Vaga` se ela está lotada.

A persistência grava só o texto do status, e `criarEstado(status)` reconstrói o objeto na leitura.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Campo `status` com `if`/`switch` em cada operação | Espalha a regra de transição pelo controlador e pela entidade |
| Tabela de transições permitidas (`status → status[]`) | Resolve a validação, mas não comporta comportamento próprio de cada status, e a Sprint 6 pede padrões de projeto explícitos |

## Consequências

- Positivas: cada regra de transição está num único lugar; um status novo é uma classe nova.
- Negativas: são mais classes do que um campo de texto para só três status.
