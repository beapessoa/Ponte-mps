# ADR-0008: Observer para o lembrete de inscrição aprovada

- **Status:** aceito
- **Data:** 2026-12-10
- **Requisitos relacionados:** RF08, RN08, UC06

## Contexto

O RF08 pede que o voluntário aprovado receba um lembrete da ação (data e local), e a RN08 limita os lembretes a inscrições aprovadas. A aprovação já é feita pelo `ControladorInscricoes` (State, ADR-0007). Se o próprio controlador gerasse o lembrete, ele passaria a conhecer o canal de notificação, e cada nova reação à aprovação (e-mail, SMS, estatísticas) exigiria editar o caso de uso. Ainda não há serviço de e-mail definido.

## Decisão

Padrão Observer, com três papéis:

- **Observador — `ObservadorInscricao`:** interface em `entidades` com `inscricaoAprovada(inscricao, vaga)`.
- **Sujeito — `ControladorInscricoes`:** guarda a lista de observadores (`adicionarObservador`) e os avisa em `aprovarInscricao()`, logo depois de `repositorio.atualizar(inscricao)`. Recusas e aprovações que falham não notificam ninguém.
- **Observador concreto — `LembreteAcao`:** em `controle/observadores`, registra o lembrete no log pela porta `Registrador` (ADR-0004), com `inscricaoId`, `voluntarioId`, `vagaId`, `data` e `local`. Não conhece o pino.

A `FacadeSingletonController` registra o `LembreteAcao` na inicialização, com o mesmo registrador usado pelos acessos. Por isso o lembrete vai para `ponte.log`.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Chamar o registrador direto em `aprovarInscricao()` | Acopla o caso de uso ao canal de notificação; cada canal novo muda o controlador |
| Agendador que envia lembretes perto da data da ação | Exige processo em segundo plano e serviço de e-mail, fora do escopo da CLI atual |

## Consequências

- Positivas: trocar o log por e-mail é escrever outro observador e registrá-lo na fachada; o controlador não muda.
- Negativas: o lembrete é gerado no momento da aprovação, não perto da data da ação, e só existe no log. O envio real fica para quando houver serviço de e-mail (alvo nos diagramas C4).
