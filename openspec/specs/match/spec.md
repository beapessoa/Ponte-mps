# match Specification

## Purpose
Busca manual e sugestão automática (Match) de ações compatíveis com o perfil do voluntário. Implementado na Sprint 6, com o padrão Strategy ([ADR-0009](../../../docs/07-arquitetura/adr/0009-strategy-match.md)).

## Requirements

### Requirement: RF04 — Busca e Sugestão Automática de Ações (Match)
O sistema DEVE sugerir automaticamente ações compatíveis com o perfil técnico, a disponibilidade e a localização do voluntário, além de permitir a busca manual por filtros.

**Regra de negócio:** o sistema só sugere uma vaga a um voluntário quando há compatibilidade entre habilidades, disponibilidade e localização do voluntário e os requisitos da vaga (RN04).
**Prioridade:** Essencial
**Casos de uso:** UC04
**Status:** Implementado na Sprint 6 — `ControladorMatch.sugerirVagas()` e `buscarVagas()`, com as estratégias `MatchPorHabilidades`, `MatchPorDisponibilidade` e `MatchPorLocalizacao`

#### Scenario: Sugestão só de vagas compatíveis
- **GIVEN** um voluntário com a habilidade "enfermagem", disponível de manhã, em João Pessoa, e duas vagas publicadas: uma em João Pessoa pela manhã exigindo "enfermagem" e outra exigindo "carpintaria"
- **WHEN** o voluntário abre as sugestões (Match)
- **THEN** o sistema sugere apenas a vaga de enfermagem

#### Scenario: Vaga de outra cidade não é sugerida
- **GIVEN** um voluntário com a habilidade "enfermagem", em João Pessoa, e uma vaga exigindo "enfermagem" em Campina Grande
- **WHEN** o voluntário abre as sugestões (Match)
- **THEN** o sistema não sugere a vaga

#### Scenario: Vaga em dia indisponível não é sugerida
- **GIVEN** um voluntário disponível de segunda a sexta e uma vaga compatível em habilidade e local, marcada para um sábado
- **WHEN** o voluntário abre as sugestões (Match)
- **THEN** o sistema não sugere a vaga

#### Scenario: Busca manual por filtros
- **GIVEN** vagas publicadas em datas, locais e habilidades diferentes
- **WHEN** o voluntário busca informando data, local e habilidade
- **THEN** o sistema lista só as vagas que atendem a todos os filtros informados, e um filtro omitido não restringe o resultado
