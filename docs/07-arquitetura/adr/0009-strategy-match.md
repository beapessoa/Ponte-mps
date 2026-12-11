# ADR-0009: Strategy para o critério de compatibilidade do Match

- **Status:** aceito
- **Data:** 2026-12-10
- **Requisitos relacionados:** RF04, RN04, UC04

## Contexto

O RF04 pede que o sistema sugira ao voluntário só as vagas compatíveis com suas habilidades, sua disponibilidade e sua localização (RN04). Cada critério tem uma regra própria e tende a mudar: hoje a disponibilidade é um texto livre ("segunda a sexta"), a localização é uma cidade e as habilidades são uma lista. Um `ControladorMatch` com um `if` por critério teria de ser editado a cada ajuste ou critério novo (por exemplo, distância entre bairros), e as regras ficariam misturadas e difíceis de testar uma a uma.

## Decisão

Padrão Strategy, com três papéis:

- **Estratégia — `EstrategiaMatch`:** interface em `controle/match` com `criterio` e `compativel(voluntario, vaga)`.
- **Estratégias concretas — `MatchPorHabilidades`, `MatchPorDisponibilidade`, `MatchPorLocalizacao`:** uma regra por classe. Habilidades: o voluntário tem todas as que a vaga exige. Disponibilidade: o dia da semana da data da vaga está entre os dias citados pelo voluntário (nomes, "segunda a sexta", "fins de semana", "dias úteis"); como a vaga não guarda turno, uma disponibilidade que só cita turnos ("manhãs") não restringe o dia. Localização: o local da vaga cita a cidade do voluntário. Todas comparam sem diferenciar maiúsculas e acentos.
- **Contexto — `ControladorMatch`:** recebe a lista de estratégias no construtor (por padrão, as três) e `sugerirVagas(voluntarioId)` devolve as vagas que passam em **todas**. Também faz a busca manual por data, local e habilidade (`buscarVagas`), que não depende de estratégia.

A `FacadeSingletonController` expõe `sugerirVagas` e `buscarVagas` como comandos (ADR-0005), e a CLI ganhou as opções 17 e 18.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Um método com um `if` por critério no controlador | Cada critério novo ou ajuste edita o caso de uso; as regras não se testam isoladas |
| Calcular uma pontuação de compatibilidade e ordenar | A RN04 pede compatibilidade nos três critérios, não um ranking; a pontuação fica para uma evolução |
| Guardar turno e dias estruturados no `Voluntario` | Mudaria o cadastro e os arquivos já gravados; fora do escopo desta entrega |

## Consequências

- Positivas: um critério novo é uma classe nova passada ao `ControladorMatch`, sem mudar o controlador; cada regra tem teste próprio; os testes do controlador trocam a estratégia por uma falsa.
- Negativas: a disponibilidade é interpretada de texto livre e entende só os formatos acima, e um texto fora deles (por exemplo "tardes") não restringe o dia. A vaga ainda não tem turno, então o critério de turno não existe. Vagas lotadas ou já inscritas não são excluídas da sugestão.
