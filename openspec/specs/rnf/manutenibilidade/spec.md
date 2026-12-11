# rnf/manutenibilidade Specification

## Purpose
Requisitos não funcionais de organização em camadas e substituição de mecanismos de persistência.

## Requirements

### Requirement: NF-MAN-01 — Arquitetura em Camadas e Persistência Substituível
O sistema DEVE ser organizado em camadas (fronteira, controle e entidade), de modo que a camada de persistência possa evoluir — da atual persistência em memória para um banco de dados durável — sem alterar os contratos públicos das camadas de controle, favorecendo a manutenção e a portabilidade.

**Prioridade:** Desejável
**Casos de uso:** requisito do sistema como um todo
**Status:** Implementado parcialmente — ver [ADR-0001](../../../../docs/07-arquitetura/adr/0001-persistencia-substituivel.md) (dois mecanismos de persistência já implementados, RAM e arquivo binário, para usuários, vagas, acessos e inscrições; banco de dados ainda não)

#### Scenario: Troca de mecanismo sem alterar os controladores
- **GIVEN** o sistema está configurado para persistência em memória (RAM)
- **WHEN** a configuração muda para persistência em arquivo binário
- **THEN** `ControladorCadastro` e `ControladorListagem` continuam funcionando sem nenhuma alteração de código
