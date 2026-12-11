# vagas Specification

## Purpose
Publicação, consulta, atualização e remoção de ações (vagas) de voluntariado pelas ONGs.

## Requirements

### Requirement: RF03 — Publicação de Vagas
O sistema DEVE permitir que a ONG publique uma ação informando data, local, quantidade de pessoas necessárias e habilidades exigidas, para atrair o voluntariado adequado. A vaga DEVE ficar vinculada a uma ONG cadastrada.

**Prioridade:** Essencial
**Casos de uso:** UC03
**Regra de negócio:** uma vaga não pode ser publicada sem data, local, número de vagas e habilidades exigidas (RN03).
**Status:** Implementado na Sprint 3 — `ControladorVagas.publicarVaga()`, vinculada à ONG por `ongId`

#### Scenario: Publicação válida
- **GIVEN** uma ONG com cadastro ativo
- **WHEN** ela publica uma vaga com data, local, quantidade de vagas e habilidades exigidas preenchidos
- **THEN** a vaga é armazenada e associada à ONG, com um ID atribuído

#### Scenario: Campo obrigatório ausente ou inválido
- **GIVEN** uma ONG tenta publicar uma vaga
- **WHEN** faltam data, local, uma quantidade de vagas maior que zero, ou habilidades exigidas
- **THEN** o sistema recusa a publicação sem criar a vaga

#### Scenario: Publicador não é uma ONG cadastrada
- **GIVEN** não existe ONG com o id informado, ou o id pertence a um voluntário
- **WHEN** alguém tenta publicar uma vaga com esse id
- **THEN** o sistema recusa a publicação informando que a ONG não foi encontrada, sem criar a vaga

### Requirement: RF11 — Atualizar Vaga
O sistema DEVE permitir que a ONG atualize data, local, quantidade de vagas e/ou habilidades exigidas de uma vaga já publicada, respeitando as mesmas regras de preenchimento obrigatório da publicação (RN03).

**Prioridade:** Importante
**Casos de uso:** UC09
**Status:** Implementado na Sprint 3 — `ControladorVagas.atualizarVaga()`

#### Scenario: Atualização válida
- **GIVEN** uma vaga publicada com 5 posições
- **WHEN** a ONG atualiza a quantidade de vagas para 8
- **THEN** a vaga passa a ter 8 posições, mantendo os demais campos

#### Scenario: Atualização inválida não altera a vaga
- **GIVEN** uma vaga publicada no local "Centro Comunitário"
- **WHEN** a ONG tenta atualizar o local para vazio
- **THEN** o sistema recusa a atualização e a vaga continua com o local "Centro Comunitário"

#### Scenario: Vaga inexistente
- **GIVEN** não existe vaga com o ID informado
- **WHEN** a ONG tenta atualizá-la
- **THEN** o sistema recusa a atualização

### Requirement: RF12 — Remover Vaga
O sistema DEVE permitir que a ONG remova uma vaga publicada por ela.

**Prioridade:** Importante
**Casos de uso:** UC10
**Status:** Implementado na Sprint 3 — `ControladorVagas.removerVaga()`

#### Scenario: Remoção válida
- **GIVEN** uma vaga publicada pela ONG
- **WHEN** a ONG a remove
- **THEN** a vaga deixa de aparecer na busca e na listagem de vagas

#### Scenario: Vaga inexistente
- **GIVEN** não existe vaga com o ID informado
- **WHEN** a ONG tenta removê-la
- **THEN** o sistema recusa a remoção

### Requirement: RF17 — Desfazer Atualização de Vaga
O sistema DEVE permitir desfazer a última atualização de vaga, devolvendo data, local, quantidade de vagas e habilidades exigidas aos valores que tinham antes dessa atualização.

**Regra de negócio:** só a última atualização bem-sucedida pode ser desfeita, uma única vez; atualizações recusadas por dados inválidos não contam.
**Prioridade:** Importante
**Casos de uso:** UC15
**Status:** Implementado na Sprint 5 — `FacadeSingletonController.desfazerUltimaAtualizacaoDeVaga()` com `ComandoAtualizarVaga` e `VagaMemento`

#### Scenario: Desfazer a última atualização
- **GIVEN** uma vaga publicada com 5 posições, atualizada depois para 9 posições
- **WHEN** a coordenadora pede para desfazer a última atualização
- **THEN** a vaga volta a ter 5 posições e os demais campos continuam como estavam antes da atualização

#### Scenario: Só a última de várias atualizações é desfeita
- **GIVEN** uma vaga atualizada para 8 posições e, em seguida, para 12
- **WHEN** a coordenadora desfaz a última atualização
- **THEN** a vaga fica com 8 posições, e um segundo pedido de desfazer é recusado

#### Scenario: Nada para desfazer
- **GIVEN** nenhuma vaga foi atualizada, ou a última atualização já foi desfeita
- **WHEN** a coordenadora pede para desfazer
- **THEN** o sistema recusa com "Não há atualização para desfazer." e não altera nenhuma vaga

#### Scenario: Atualização recusada não é guardada
- **GIVEN** uma tentativa de atualizar a vaga com o local em branco foi recusada
- **WHEN** a coordenadora pede para desfazer
- **THEN** o sistema recusa com "Não há atualização para desfazer."

#### Scenario: Vaga removida depois da atualização
- **GIVEN** uma vaga foi atualizada e depois removida
- **WHEN** a coordenadora pede para desfazer
- **THEN** o sistema recusa informando que a vaga não foi encontrada
