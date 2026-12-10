# Projeto detalhado — pacotes, classes de projeto e padrões

> Diferente do diagrama de **análise** ([`05-analise.md`](05-analise.md)), que é conceitual e muda pouco, este diagrama tem atributos e assinaturas de método, e evolui a cada sprint.

## 1. Divisão de pacotes

```text
src/
├── entidades/          ← business: domínio, regras e as PORTAS (interfaces) de persistência e de log
│   ├── erros/           ← ErroDeValidacao, ErroDePersistencia, CredenciaisInvalidasError…
│   └── validacao/        ← ValidadorCredenciais (login, senha)
├── controle/            ← business: orquestram casos de uso, chamando as entidades
│   ├── comandos/         ← Command da fachada (Comando, Invocador, comandos) e Memento do desfazer
│   └── relatorios/       ← Template Method do relatório de acessos (HTML, CSV)
├── infra/              ← adaptadores das portas: repositórios RAM/arquivo, fábricas, log (pino)
└── fronteira/          ← interface com o usuário: hoje uma CLI (`cli.ts`), que só usa a fachada
```

`entidades` e `controle` formam a camada **business**; `infra` é a camada de **infraestrutura**. A CLI é o ponto de entrada (`npm start`). Ela escolhe o mecanismo de persistência no início da execução e cria a fachada com `FacadeSingletonController.inicializar(tipo)`. As telas web ([TL01–TL03](06-interface/README.md)) vão entrar na mesma camada quando a stack de interface for definida (ver [`01-visao.md`](01-visao.md) §2.5).

**Regra de dependência:** `fronteira` depende só de `controle`, por meio da fachada. `controle` e `infra` dependem de `entidades`, e `entidades` não depende de ninguém. Os adaptadores de `infra` implementam as interfaces (portas) definidas no domínio — inversão de dependência (ver [ADR-0001](07-arquitetura/adr/0001-persistencia-substituivel.md)). A única dependência de `controle` para `infra` é a fachada escolher, na inicialização, a fábrica de repositórios e o registrador de log.

## 2. Diagrama de classes de projeto

### Diagrama de classes final (C4 nível 4, código), colorido por padrão

Este é o nível 4 (código) do modelo C4: ele detalha os componentes do [diagrama de componentes (C4 nível 3)](07-arquitetura/README.md#93-componentes-c4-nível-3-colorido-por-padrão). Mostra o sistema das Sprints 1 a 6 (usuários, vagas, fachada, acessos, relatórios, desfazer, inscrições e lembretes) e separa a camada **business** (entidades e controle) da camada **infra**. Cada classe tem a cor do padrão de projeto em que ela participa, conforme a legenda abaixo. Para não poluir, as exceções aparecem no diagrama seguinte.

**Legenda das cores**

```mermaid
flowchart LR
    fm["Factory Method"]:::factoryMethod
    sg["Singleton<br/>(borda roxa grossa)"]:::singleton
    fc["Facade"]:::facade
    rp["Repository"]:::repository
    af["Abstract Factory"]:::abstractFactory
    ad["Adapter"]:::adapter
    tm["Template Method"]:::templateMethod
    cm["Command"]:::command
    me["Memento<br/>(borda marrom grossa = caretaker)"]:::memento
    st["State"]:::state
    ob["Observer"]:::observer
    sy["Strategy<br/>(previsto, tracejado)"]:::strategy
    nn["Sem padrão"]:::neutro

    fm ~~~ sg ~~~ fc ~~~ rp ~~~ af ~~~ ad ~~~ tm
    cm ~~~ me ~~~ st ~~~ ob ~~~ sy ~~~ nn

    classDef factoryMethod fill:#ffe0b2,stroke:#e65100,color:#000
    classDef singleton fill:#ffffff,stroke:#6a1b9a,stroke-width:4px,color:#000
    classDef facade fill:#f0f4c3,stroke:#827717,color:#000
    classDef repository fill:#bbdefb,stroke:#0d47a1,color:#000
    classDef abstractFactory fill:#b2dfdb,stroke:#00695c,color:#000
    classDef adapter fill:#fff59d,stroke:#f57f17,color:#000
    classDef templateMethod fill:#f8bbd0,stroke:#ad1457,color:#000
    classDef command fill:#c5cae9,stroke:#283593,color:#000
    classDef memento fill:#d7ccc8,stroke:#4e342e,color:#000
    classDef state fill:#c8e6c9,stroke:#2e7d32,color:#000
    classDef observer fill:#ffccbc,stroke:#bf360c,color:#000
    classDef strategy fill:#eeeeee,stroke:#616161,stroke-dasharray:6 4,color:#000
    classDef neutro fill:#ffffff,stroke:#9e9e9e,color:#000
```

Quando uma classe participa de dois padrões, o preenchimento indica o principal e a borda grossa indica o segundo: `FacadeSingletonController` tem o preenchimento do Facade e a borda do Singleton, e `ComandoAtualizarVaga` tem o preenchimento do Command e a borda do Memento (caretaker). A lista completa de papéis de cada classe está na [seção 3](#3-padrões-de-projeto-utilizados). O Strategy (RF04, Match) ainda não foi implementado e aparece tracejado como **previsto**.

```mermaid
classDiagram
    namespace business_entidades {
        class Usuario {
            <<abstract>>
            +id: number
            +nome: string
            +login: string
            +senha: string
            #Usuario(nome, login, senha)
        }
        class Ong {
            +areaAtuacao: string
            +descricao: string
        }
        class Voluntario {
            +habilidades: string[]
            +disponibilidade: string
            +localizacao: string
        }
        class Vaga {
            +id: number
            +ongId: number
            +data: string
            +local: string
            +quantidadeVagas: number
            +habilidadesExigidas: string[]
            +estaLotada(aprovados) boolean
            +criarMemento() VagaMemento
            +restaurar(memento) void
        }
        class VagaMemento {
            +data: string
            +local: string
            +quantidadeVagas: number
            +habilidadesExigidas: string[]
        }
        class Inscricao {
            +id: number
            +voluntarioId: number
            +vagaId: number
            -estado: EstadoInscricao
            +status: StatusInscricao
            +aprovar() void
            +recusar() void
            +mudarEstado(estado) void
        }
        class EstadoInscricao {
            <<abstract>>
            +status: StatusInscricao
            +aprovar(inscricao) void
            +recusar(inscricao) void
        }
        class InscricaoPendente
        class InscricaoAprovada
        class InscricaoRecusada
        class RepositorioInscricoes {
            <<interface>>
            +adicionar(inscricao) Inscricao
            +buscarPorId(id) Inscricao
            +listarPorVaga(vagaId) Inscricao[]
            +atualizar(inscricao) Inscricao
            +removerPorVaga(vagaId) void
            +removerPorVoluntario(voluntarioId) void
        }
        class Acesso {
            +id: number
            +usuarioId: number
            +dataHora: Date
        }
        class RepositorioUsuarios {
            <<interface>>
            +adicionar(usuario) Usuario
            +buscarPorId(id) Usuario
            +listarTodos() Usuario[]
            +atualizar(usuario) Usuario
            +remover(id) void
        }
        class RepositorioVagas {
            <<interface>>
            +adicionar(vaga) Vaga
            +buscarPorId(id) Vaga
            +listarTodas() Vaga[]
            +atualizar(vaga) Vaga
            +remover(id) void
        }
        class RepositorioAcessos {
            <<interface>>
            +adicionar(acesso) Acesso
            +listarTodos() Acesso[]
        }
        class FabricaRepositorios {
            <<interface>>
            +criarRepositorioUsuarios() RepositorioUsuarios
            +criarRepositorioVagas() RepositorioVagas
            +criarRepositorioAcessos() RepositorioAcessos
            +criarRepositorioInscricoes() RepositorioInscricoes
        }
        class Registrador {
            <<interface>>
            +registrar(nivel, mensagem, contexto) void
        }
        class ObservadorInscricao {
            <<interface>>
            +inscricaoAprovada(inscricao, vaga) void
        }
    }

    namespace business_controle {
        class FacadeSingletonController {
            -instancia: FacadeSingletonController$
            +inicializar(tipoPersistencia, registrador)$ FacadeSingletonController
            +obterInstancia()$ FacadeSingletonController
            +contarEntidadesCadastradas() number
            +entrar(login, senha) UsuarioSemSenha
            +gerarRelatorioAcessos(formato) string
            +desfazerUltimaAtualizacaoDeVaga() void
            +inscrever(voluntarioId, vagaId) Inscricao
            +listarInscricoes(vagaId) Inscricao[]
            +aprovarInscricao(id) Inscricao
            +recusarInscricao(id) Inscricao
        }
        class Comando {
            <<interface>>
            +executar() R
        }
        class ComandoDesfazivel {
            <<interface>>
            +desfazer() void
        }
        class Invocador {
            -ultimoDesfazivel: ComandoDesfazivel
            +executar(comando) R
            +desfazerUltimo() void
        }
        class ComandoAtualizarVaga {
            -anterior: VagaMemento
            +executar() Vaga
            +desfazer() void
        }
        class OutrosComandos["Comandos da fachada (12)"] {
            +executar() R
        }
        class ControladorCadastro {
            +cadastrarONG(nome, login, senha, areaAtuacao, descricao) Ong
            +cadastrarVoluntario(nome, login, senha, habilidades, disponibilidade, localizacao) Voluntario
            +atualizarONG(id, ...) Ong
            +atualizarVoluntario(id, ...) Voluntario
            +removerUsuario(id) void
        }
        class ControladorListagem {
            +listarUsuarios() UsuarioSemSenha[]
        }
        class ControladorVagas {
            +publicarVaga(ongId, data, local, quantidadeVagas, habilidadesExigidas) Vaga
            +buscarVaga(id) Vaga
            +listarVagas() Vaga[]
            +atualizarVaga(id, dados) Vaga
            +removerVaga(id) void
            +restaurarVaga(id, memento) Vaga
        }
        class ControladorInscricoes {
            -observadores: ObservadorInscricao[]
            +adicionarObservador(observador) void
            +inscrever(voluntarioId, vagaId) Inscricao
            +listarInscricoes(vagaId) Inscricao[]
            +aprovarInscricao(id) Inscricao
            +recusarInscricao(id) Inscricao
        }
        class ControladorAcessos {
            -agora: Relogio
            +entrar(login, senha) UsuarioSemSenha
            +gerarRelatorio(formato) string
        }
        class RelatorioAcessos {
            <<abstract>>
            +gerar(usuarios, acessos, geradoEm) string
            -calcularEstatisticas(usuarios, acessos) EstatisticaUsuario[]
            #cabecalho(geradoEm)* string
            #linha(estatistica)* string
            #rodape(totalAcessos, totalUsuarios)* string
        }
        class RelatorioAcessosHTML
        class RelatorioAcessosCSV
        class LembreteAcao {
            -registrador: Registrador
            +inscricaoAprovada(inscricao, vaga) void
        }
        class EstrategiaMatch["EstrategiaMatch (previsto)"] {
            <<interface>>
            +sugerir(voluntario, vagas) Vaga[]
        }
    }

    namespace infra {
        class RepositorioUsuariosRAM
        class RepositorioUsuariosArquivo {
            -caminhoArquivo: string
        }
        class RepositorioVagasRAM
        class RepositorioVagasArquivo {
            -caminhoArquivo: string
        }
        class RepositorioAcessosRAM
        class RepositorioAcessosArquivo {
            -caminhoArquivo: string
        }
        class RepositorioInscricoesRAM
        class RepositorioInscricoesArquivo {
            -caminhoArquivo: string
        }
        class FabricaRepositoriosRAM
        class FabricaRepositoriosArquivo {
            -caminhos: CaminhosArquivos
        }
        class AdaptadorRegistradorPino {
            -logger: Logger
            +registrar(nivel, mensagem, contexto) void
        }
        class criarFabricaRepositorios {
            <<função>>
            +criarFabricaRepositorios(tipo)$ FabricaRepositorios
        }
    }

    class Cli {
        <<fronteira>>
    }

    Usuario <|-- Ong
    Usuario <|-- Voluntario
    Vaga --> Ong : ongId
    Vaga ..> VagaMemento : cria e restaura
    Comando <|.. OutrosComandos
    Comando <|-- ComandoDesfazivel
    ComandoDesfazivel <|.. ComandoAtualizarVaga
    ComandoAtualizarVaga ..> VagaMemento : guarda o estado anterior
    Acesso --> Usuario : usuarioId
    Inscricao --> Voluntario : voluntarioId
    Inscricao --> Vaga : vagaId
    Inscricao o-- EstadoInscricao : estado atual
    EstadoInscricao <|-- InscricaoPendente
    EstadoInscricao <|-- InscricaoAprovada
    EstadoInscricao <|-- InscricaoRecusada

    RepositorioUsuarios <|.. RepositorioUsuariosRAM
    RepositorioUsuarios <|.. RepositorioUsuariosArquivo
    RepositorioVagas <|.. RepositorioVagasRAM
    RepositorioVagas <|.. RepositorioVagasArquivo
    RepositorioAcessos <|.. RepositorioAcessosRAM
    RepositorioAcessos <|.. RepositorioAcessosArquivo
    RepositorioInscricoes <|.. RepositorioInscricoesRAM
    RepositorioInscricoes <|.. RepositorioInscricoesArquivo
    FabricaRepositorios <|.. FabricaRepositoriosRAM
    FabricaRepositorios <|.. FabricaRepositoriosArquivo
    FabricaRepositoriosRAM ..> RepositorioUsuariosRAM : cria
    FabricaRepositoriosRAM ..> RepositorioVagasRAM : cria
    FabricaRepositoriosRAM ..> RepositorioAcessosRAM : cria
    FabricaRepositoriosRAM ..> RepositorioInscricoesRAM : cria
    FabricaRepositoriosArquivo ..> RepositorioUsuariosArquivo : cria
    FabricaRepositoriosArquivo ..> RepositorioVagasArquivo : cria
    FabricaRepositoriosArquivo ..> RepositorioAcessosArquivo : cria
    FabricaRepositoriosArquivo ..> RepositorioInscricoesArquivo : cria
    Registrador <|.. AdaptadorRegistradorPino

    Cli ..> FacadeSingletonController : único ponto de acesso
    FacadeSingletonController ..> FabricaRepositorios : usa
    FacadeSingletonController *-- ControladorCadastro
    FacadeSingletonController *-- ControladorListagem
    FacadeSingletonController *-- ControladorVagas
    FacadeSingletonController *-- ControladorAcessos
    FacadeSingletonController *-- ControladorInscricoes
    FacadeSingletonController *-- Invocador
    FacadeSingletonController ..> Comando : monta e entrega ao invocador
    Invocador ..> Comando : executa
    Invocador o-- ComandoDesfazivel : último desfazível
    ComandoAtualizarVaga ..> ControladorVagas : receptor
    OutrosComandos ..> ControladorCadastro : receptor
    OutrosComandos ..> ControladorAcessos : receptor
    OutrosComandos ..> ControladorInscricoes : receptor
    ControladorInscricoes ..> RepositorioInscricoes
    ControladorInscricoes ..> RepositorioVagas
    ControladorInscricoes ..> RepositorioUsuarios : confirma que é um Voluntario
    ControladorCadastro ..> RepositorioInscricoes : apaga ao remover usuário
    ControladorVagas ..> RepositorioInscricoes : apaga ao remover vaga
    ControladorCadastro ..> RepositorioUsuarios
    ControladorListagem ..> RepositorioUsuarios
    ControladorVagas ..> RepositorioVagas
    ControladorVagas ..> RepositorioUsuarios : confirma que ongId é uma Ong
    ControladorAcessos ..> RepositorioUsuarios
    ControladorAcessos ..> RepositorioAcessos
    ControladorAcessos ..> Registrador
    ControladorAcessos ..> RelatorioAcessos : escolhe pelo formato
    RelatorioAcessos <|-- RelatorioAcessosHTML
    RelatorioAcessos <|-- RelatorioAcessosCSV
    ControladorInscricoes o-- ObservadorInscricao : notifica ao aprovar
    ObservadorInscricao <|.. LembreteAcao
    LembreteAcao ..> Registrador : lembrete no log (RF08)
    FacadeSingletonController ..> LembreteAcao : registra na inicialização
    criarFabricaRepositorios ..> FabricaRepositorios : cria a família escolhida
    FacadeSingletonController ..> criarFabricaRepositorios : usa
    EstrategiaMatch ..> Voluntario : perfil (previsto)
    EstrategiaMatch ..> Vaga : compatibilidade (previsto)

    style criarFabricaRepositorios fill:#ffe0b2,stroke:#e65100,color:#000
    style FacadeSingletonController fill:#f0f4c3,stroke:#6a1b9a,stroke-width:4px,color:#000
    style RepositorioUsuarios fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioVagas fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioAcessos fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioInscricoes fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioUsuariosRAM fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioUsuariosArquivo fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioVagasRAM fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioVagasArquivo fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioAcessosRAM fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioAcessosArquivo fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioInscricoesRAM fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioInscricoesArquivo fill:#bbdefb,stroke:#0d47a1,color:#000
    style FabricaRepositorios fill:#b2dfdb,stroke:#00695c,color:#000
    style FabricaRepositoriosRAM fill:#b2dfdb,stroke:#00695c,color:#000
    style FabricaRepositoriosArquivo fill:#b2dfdb,stroke:#00695c,color:#000
    style Registrador fill:#fff59d,stroke:#f57f17,color:#000
    style AdaptadorRegistradorPino fill:#fff59d,stroke:#f57f17,color:#000
    style RelatorioAcessos fill:#f8bbd0,stroke:#ad1457,color:#000
    style RelatorioAcessosHTML fill:#f8bbd0,stroke:#ad1457,color:#000
    style RelatorioAcessosCSV fill:#f8bbd0,stroke:#ad1457,color:#000
    style Comando fill:#c5cae9,stroke:#283593,color:#000
    style ComandoDesfazivel fill:#c5cae9,stroke:#283593,color:#000
    style Invocador fill:#c5cae9,stroke:#283593,color:#000
    style OutrosComandos fill:#c5cae9,stroke:#283593,color:#000
    style ComandoAtualizarVaga fill:#c5cae9,stroke:#4e342e,stroke-width:4px,color:#000
    style Vaga fill:#d7ccc8,stroke:#4e342e,color:#000
    style VagaMemento fill:#d7ccc8,stroke:#4e342e,color:#000
    style Inscricao fill:#c8e6c9,stroke:#2e7d32,color:#000
    style EstadoInscricao fill:#c8e6c9,stroke:#2e7d32,color:#000
    style InscricaoPendente fill:#c8e6c9,stroke:#2e7d32,color:#000
    style InscricaoAprovada fill:#c8e6c9,stroke:#2e7d32,color:#000
    style InscricaoRecusada fill:#c8e6c9,stroke:#2e7d32,color:#000
    style ControladorInscricoes fill:#ffccbc,stroke:#bf360c,color:#000
    style ObservadorInscricao fill:#ffccbc,stroke:#bf360c,color:#000
    style LembreteAcao fill:#ffccbc,stroke:#bf360c,color:#000
    style EstrategiaMatch fill:#eeeeee,stroke:#616161,stroke-dasharray:6 4,color:#000
    style Usuario fill:#ffffff,stroke:#9e9e9e,color:#000
    style Ong fill:#ffffff,stroke:#9e9e9e,color:#000
    style Voluntario fill:#ffffff,stroke:#9e9e9e,color:#000
    style Acesso fill:#ffffff,stroke:#9e9e9e,color:#000
    style ControladorCadastro fill:#ffffff,stroke:#9e9e9e,color:#000
    style ControladorListagem fill:#ffffff,stroke:#9e9e9e,color:#000
    style ControladorVagas fill:#ffffff,stroke:#9e9e9e,color:#000
    style ControladorAcessos fill:#ffffff,stroke:#9e9e9e,color:#000
    style Cli fill:#ffffff,stroke:#9e9e9e,color:#000
```

### Exceções

```mermaid
classDiagram
    class ErroDeValidacao {
        <<abstract>>
    }
    ErroDeValidacao <|-- LoginInvalidoError
    ErroDeValidacao <|-- SenhaInvalidaError
    ErroDeValidacao <|-- CamposObrigatoriosError
    class ErroDePersistencia {
        <<abstract>>
        +causa: unknown
    }
    ErroDePersistencia <|-- ErroDeArquivo
    class EntidadeNaoEncontradaError
    class CredenciaisInvalidasError
    class NadaParaDesfazerError
    class ErroDeInscricao {
        <<abstract>>
    }
    ErroDeInscricao <|-- TransicaoInvalidaError
    ErroDeInscricao <|-- VagaLotadaError
    ErroDeInscricao <|-- InscricaoDuplicadaError

    Usuario ..> ErroDeValidacao : lança
    ControladorCadastro ..> CamposObrigatoriosError : lança
    ControladorVagas ..> CamposObrigatoriosError : lança
    ControladorCadastro ..> EntidadeNaoEncontradaError : lança
    ControladorVagas ..> EntidadeNaoEncontradaError : lança
    ControladorAcessos ..> CredenciaisInvalidasError : lança
    Invocador ..> NadaParaDesfazerError : lança
    RepositorioUsuariosArquivo ..> ErroDeArquivo : lança
    RepositorioVagasArquivo ..> ErroDeArquivo : lança
    RepositorioAcessosArquivo ..> ErroDeArquivo : lança
    RepositorioUsuarios ..> EntidadeNaoEncontradaError : lança
    RepositorioVagas ..> EntidadeNaoEncontradaError : lança
    RepositorioInscricoes ..> EntidadeNaoEncontradaError : lança
    RepositorioInscricoesArquivo ..> ErroDeArquivo : lança
    EstadoInscricao ..> TransicaoInvalidaError : lança
    ControladorInscricoes ..> VagaLotadaError : lança
    ControladorInscricoes ..> InscricaoDuplicadaError : lança
    ControladorInscricoes ..> EntidadeNaoEncontradaError : lança
```

`criarFabricaRepositorios(tipo)` (uma função, que aparece no diagrama com o estereótipo «função») escolhe a fábrica concreta no início da execução — ver [ADR-0003](07-arquitetura/adr/0003-repository-abstract-factory.md). `FacadeSingletonController` concentra o acesso aos cinco controladores atrás de uma única instância compartilhada — ver [ADR-0002](07-arquitetura/adr/0002-facade-singleton-controller.md). Na Sprint 5, as operações que alteram estado passam por comandos executados pelo `Invocador` — ver [ADR-0005](07-arquitetura/adr/0005-facade-baseada-em-command.md) — e a atualização de vaga guarda um `VagaMemento` para ser desfeita — ver [ADR-0006](07-arquitetura/adr/0006-memento-desfazer-atualizacao-de-vaga.md). Na Sprint 6, o status de cada inscrição é um objeto de estado — ver [ADR-0007](07-arquitetura/adr/0007-state-inscricao.md) — e a aprovação avisa os observadores, como o `LembreteAcao`, que gera o lembrete do RF08 no log — ver [ADR-0008](07-arquitetura/adr/0008-observer-lembretes.md). As consultas da fachada chamam o controlador direto e, para não poluir, não aparecem no diagrama. A leitura e gravação dos arquivos binários fica em `infra/arquivoBinario.ts`, compartilhado pelos quatro repositórios em arquivo. O log vai para `ponte.log` pelo `AdaptadorRegistradorPino` — ver [ADR-0004](07-arquitetura/adr/0004-adapter-log.md).

## 3. Padrões de projeto utilizados

Uma linha por padrão: nome, lista de classes (com o papel de cada uma) e objetivo de uso. Os 12 padrões são os 9 das Sprints 2 a 5 e os 3 novos do projeto final (State, Strategy e Observer). A coluna **Cor** é a do [diagrama de classes final](#diagrama-de-classes-final-c4-nível-4-código-colorido-por-padrão). Cada padrão relevante também tem um ADR.

| Padrão | Cor | Sprint | Classes participantes (papel no padrão) | Objetivo de uso (problema que resolve no projeto) | ADR |
|---|---|---|---|---|---|
| Factory Method | laranja | S2 | `criarRepositorioUsuarios` / `criarRepositorioVagas` (fábricas) → implementações em RAM ou arquivo de cada porta. Na S4, `criarFabricaRepositorios(tipo)` passou a escolher a fábrica concreta | Escolher a implementação de persistência sem acoplar os controladores a uma classe concreta | [ADR-0001](07-arquitetura/adr/0001-persistencia-substituivel.md) |
| Singleton | borda roxa | S3 | `FacadeSingletonController` (`inicializar(tipo)`, `obterInstancia()`, `reiniciar()`) | Garantir uma única instância compartilhada dos controladores, evitando recriar os repositórios em cada ponto de uso | [ADR-0002](07-arquitetura/adr/0002-facade-singleton-controller.md) |
| Facade | verde-limão | S3 | `FacadeSingletonController` unificando `ControladorCadastro`, `ControladorListagem`, `ControladorVagas`, `ControladorAcessos` e `ControladorInscricoes` | Expor uma única API simples para a fronteira, com `contarEntidadesCadastradas()` agregando usuários e vagas | [ADR-0002](07-arquitetura/adr/0002-facade-singleton-controller.md) |
| Repository | azul | S4 | Portas `RepositorioUsuarios`, `RepositorioVagas`, `RepositorioAcessos`, `RepositorioInscricoes` (em `entidades`); implementações `*RAM` e `*Arquivo` (em `infra`) | Os controladores tratam cada entidade como uma coleção, sem saber se ela está em memória ou em arquivo | [ADR-0003](07-arquitetura/adr/0003-repository-abstract-factory.md) |
| Abstract Factory | verde-água | S4 | `FabricaRepositorios` (fábrica abstrata); `FabricaRepositoriosRAM` e `FabricaRepositoriosArquivo` (fábricas concretas); os repositórios (produtos) | Criar a família inteira de repositórios de um mesmo mecanismo, impedindo misturar RAM e arquivo na mesma execução | [ADR-0003](07-arquitetura/adr/0003-repository-abstract-factory.md) |
| Adapter | amarelo | S4 | `Registrador` (alvo); `AdaptadorRegistradorPino` (adaptador); `pino.Logger` (adaptado); `ControladorAcessos` (cliente) | Usar a biblioteca de log pino sem acoplar o negócio à interface dela | [ADR-0004](07-arquitetura/adr/0004-adapter-log.md) |
| Template Method | rosa | S4 | `RelatorioAcessos.gerar()` (método template) e `calcularEstatisticas` (passo fixo); `RelatorioAcessosHTML` e `RelatorioAcessosCSV` implementam `cabecalho`, `linha` e `rodape` | Gerar o relatório de acessos em mais de um formato sem duplicar o cálculo das estatísticas | — (decisão local, registrada no design do change `relatorio-de-acessos`) |
| Command | lilás | S5 | `Comando` / `ComandoDesfazivel` (interfaces); os treze comandos de `ComandosFachada.ts` (comandos concretos); `Invocador` (invoker); os controladores (receptores); `FacadeSingletonController` (cliente) | Tratar cada operação da fachada como objeto, para poder guardar a última atualização e desfazê-la sem a fachada conhecer o como | [ADR-0005](07-arquitetura/adr/0005-facade-baseada-em-command.md) |
| Memento | marrom | S5 | `Vaga` (originator, `criarMemento`/`restaurar`); `VagaMemento` (memento imutável); `ComandoAtualizarVaga` e `Invocador` (caretaker) | Desfazer a última atualização de vaga devolvendo todos os campos editáveis ao estado anterior | [ADR-0006](07-arquitetura/adr/0006-memento-desfazer-atualizacao-de-vaga.md) |
| State | verde | S6 | `Inscricao` (contexto); `EstadoInscricao` (estado abstrato); `InscricaoPendente`, `InscricaoAprovada`, `InscricaoRecusada` (estados concretos) | Cada status da inscrição decide quais transições aceita (aprovar, recusar), sem `if` de status espalhado pelo controlador | [ADR-0007](07-arquitetura/adr/0007-state-inscricao.md) |
| Observer | salmão | S6 | `ControladorInscricoes` (sujeito: `adicionarObservador`, notifica em `aprovarInscricao()`); `ObservadorInscricao` (observador, porta em `entidades`); `LembreteAcao` (observador concreto, usa a porta `Registrador`); `FacadeSingletonController` (registra o observador na inicialização) | Gerar o lembrete do RF08 quando uma inscrição é aprovada (RN08) sem o caso de uso conhecer o canal de notificação: hoje o lembrete vai para o log, e um e-mail no futuro é só outro observador | [ADR-0008](07-arquitetura/adr/0008-observer-lembretes.md) |
| Strategy *(previsto)* | cinza tracejado | S6 | *Previsto, ainda não implementado:* `EstrategiaMatch` (estratégia) e as estratégias concretas de compatibilidade do Match, a definir na implementação do RF04 | Trocar o critério de sugestão de vagas do Match (habilidades, disponibilidade, localização) sem alterar quem pede as sugestões (RF04, RN04) | — (a registrar junto com a implementação) |
