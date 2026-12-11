# Projeto detalhado — pacotes, classes de projeto e padrões

> Diferente do diagrama de **análise** ([`05-analise.md`](05-analise.md)), que é conceitual e muda pouco, este diagrama tem atributos e assinaturas de método, e evolui a cada sprint.

## 1. Divisão de pacotes

```text
src/
├── entidades/          ← business: domínio, regras e as PORTAS (interfaces) de persistência e de log
│   ├── erros/           ← ErroDeValidacao, ErroDePersistencia, CredenciaisInvalidasError…
│   └── validacao/        ← ValidadorCredenciais (login, senha)
├── controle/            ← business: orquestram casos de uso, chamando as entidades
│   ├── match/            ← Strategy do Match (EstrategiaMatch e as três estratégias)
│   ├── comandos/         ← Command da fachada (Comando, Invocador, comandos) e Memento do desfazer
│   └── relatorios/       ← Template Method do relatório de acessos (HTML, CSV)
├── infra/              ← adaptadores das portas: repositórios RAM/arquivo, fábricas, log (pino)
└── fronteira/          ← interface com o usuário: hoje uma CLI (`cli.ts`), que só usa a fachada
```

`entidades` e `controle` formam a camada **business**; `infra` é a camada de **infraestrutura**. A CLI é o ponto de entrada (`npm start`). Ela escolhe o mecanismo de persistência no início da execução e cria a fachada com `FacadeSingletonController.inicializar(tipo)`. As telas web ([TL01–TL03](06-interface/README.md)) vão entrar na mesma camada quando a stack de interface for definida (ver [`01-visao.md`](01-visao.md) §2.5).

**Regra de dependência:** `fronteira` depende só de `controle`, por meio da fachada. `controle` e `infra` dependem de `entidades`, e `entidades` não depende de ninguém. Os adaptadores de `infra` implementam as interfaces (portas) definidas no domínio — inversão de dependência (ver [ADR-0001](07-arquitetura/adr/0001-persistencia-substituivel.md)). A única dependência de `controle` para `infra` é a fachada escolher, na inicialização, a fábrica de repositórios e o registrador de log.

## 2. Diagrama de classes de projeto

### Diagrama de classes final (C4 nível 4, código), colorido por padrão

Este é o nível 4 (código) do modelo C4: ele detalha os componentes do [diagrama de componentes (C4 nível 3)](07-arquitetura/README.md#93-componentes-c4-nível-3-colorido-por-padrão). Mostra o sistema das Sprints 1 a 6 (usuários, vagas, fachada, acessos, relatórios, desfazer, inscrições, lembretes e match de vagas) e separa a camada **business** (entidades e controle) da camada **infra**. Cada classe tem a cor do padrão de projeto em que ela participa, conforme a legenda abaixo. Como o sistema já tem mais de 50 classes, o nível 4 está dividido em dois tipos de diagrama, para que dê para ler: uma **visão geral**, com todas as classes só pelo nome e agrupadas por camada, e **um diagrama por grupo de padrões**, com os atributos, métodos e relacionamentos de cada grupo. As exceções aparecem no último diagrama.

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
    sy["Strategy"]:::strategy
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
    classDef strategy fill:#e1bee7,stroke:#8e24aa,color:#000
    classDef neutro fill:#ffffff,stroke:#9e9e9e,color:#000
```

Quando uma classe participa de dois padrões, o preenchimento indica o principal e a borda grossa indica o segundo: `FacadeSingletonController` tem o preenchimento do Facade e a borda do Singleton, e `ComandoAtualizarVaga` tem o preenchimento do Command e a borda do Memento (caretaker). A lista completa de papéis de cada classe está na [seção 3](#3-padrões-de-projeto-utilizados).

#### Visão geral: todas as classes, por camada

Cada caixa é uma classe, só com o nome (a lista de membros está nos diagramas por grupo, mais abaixo). As classes estão agrupadas nas camadas do projeto (`fronteira`, `controle`, `entidades` e `infra`; ver a [seção 1](#1-divisão-de-pacotes)) e têm a cor do padrão da legenda. Para não cruzar o desenho, só aparecem os relacionamentos estruturais principais: **seta de linha cheia** = herança (a seta aponta para a classe mãe); **seta tracejada** = realização de uma interface; **seta grossa** = composição da fachada (cada controlador e o `Invocador` são partes do `FacadeSingletonController`); a seta da `Cli` mostra que a fronteira só fala com a fachada. As dependências entre camadas seguem a regra da seção 1 e as demais ligações ficam para os diagramas por grupo.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 20, "rankSpacing": 50}, "themeVariables": {"fontSize": "15px"}}}%%
flowchart TB
    subgraph FRONT["fronteira"]
        direction TB
        Cli["Cli"]
    end
    subgraph CTRL["controle (business)"]
        direction TB
        CCad["ControladorCadastro"]
        CLis["ControladorListagem"]
        CVag["ControladorVagas"]
        CAce["ControladorAcessos"]
        CIns["ControladorInscricoes"]
        Inv["Invocador"]
        Fac["FacadeSingletonController"]
        CMat["ControladorMatch"]
        COut["Comandos da fachada (14)"]
        CAtV["ComandoAtualizarVaga"]
        CmdD["«interface»<br/>ComandoDesfazivel"]
        Cmd["«interface»<br/>Comando"]
        RelH["RelatorioAcessosHTML"]
        RelC["RelatorioAcessosCSV"]
        Rel["«abstract»<br/>RelatorioAcessos"]
        Lem["LembreteAcao"]
        Est["«interface»<br/>EstrategiaMatch"]
        MHab["MatchPorHabilidades"]
        MDis["MatchPorDisponibilidade"]
        MLoc["MatchPorLocalizacao"]
    end
    subgraph ENT["entidades (business)"]
        direction TB
        Ong["Ong"]
        Vol["Voluntario"]
        IPen["InscricaoPendente"]
        IApr["InscricaoAprovada"]
        IRec["InscricaoRecusada"]
        Usu["«abstract»<br/>Usuario"]
        EIns["«abstract»<br/>EstadoInscricao"]
        Ins["Inscricao"]
        Vag["Vaga"]
        VagM["VagaMemento"]
        Ace["Acesso"]
        RU["«interface»<br/>RepositorioUsuarios"]
        RV["«interface»<br/>RepositorioVagas"]
        RA["«interface»<br/>RepositorioAcessos"]
        RI["«interface»<br/>RepositorioInscricoes"]
        FR["«interface»<br/>FabricaRepositorios"]
        Reg["«interface»<br/>Registrador"]
        Obs["«interface»<br/>ObservadorInscricao"]
    end
    subgraph INF["infra"]
        direction LR
        RURAM["RepositorioUsuariosRAM"]
        RVRAM["RepositorioVagasRAM"]
        RARAM["RepositorioAcessosRAM"]
        RIRAM["RepositorioInscricoesRAM"]
        RUARQ["RepositorioUsuariosArquivo"]
        RVARQ["RepositorioVagasArquivo"]
        RAARQ["RepositorioAcessosArquivo"]
        RIARQ["RepositorioInscricoesArquivo"]
        FRRAM["FabricaRepositoriosRAM"]
        FRARQ["FabricaRepositoriosArquivo"]
        Pino["AdaptadorRegistradorPino"]
        CFab["«função»<br/>criarFabricaRepositorios"]
    end

    Cli --> Fac
    Cmd ~~~ IPen
    Obs ~~~ RURAM
    Reg ~~~ RUARQ
    CCad ==> Fac
    CLis ==> Fac
    CVag ==> Fac
    CAce ==> Fac
    CIns ==> Fac
    CMat ==> Fac
    Inv ==> Fac
    Fac ~~~ COut
    Fac ~~~ CAtV
    Fac ~~~ RelH
    Fac ~~~ RelC
    Fac ~~~ Lem
    COut -.-> Cmd
    CAtV -.-> CmdD
    CmdD --> Cmd
    MHab -.-> Est
    MDis -.-> Est
    MLoc -.-> Est
    CMat ~~~ Est
    RelH --> Rel
    RelC --> Rel
    Lem ~~~ Obs
    Ong --> Usu
    Vol --> Usu
    IPen --> EIns
    IApr --> EIns
    IRec --> EIns
    EIns ~~~ Ins
    EIns ~~~ Vag
    Usu ~~~ VagM
    Usu ~~~ Ace
    Ins ~~~ RU
    Vag ~~~ RV
    VagM ~~~ RA
    Ace ~~~ RI
    Ace ~~~ FR
    RU ~~~ Reg
    RV ~~~ Obs
    RURAM ~~~ RVRAM ~~~ RARAM ~~~ RIRAM ~~~ FRRAM
    RUARQ ~~~ RVARQ ~~~ RAARQ ~~~ RIARQ ~~~ FRARQ
    Pino ~~~ CFab

    style Cli fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style Fac fill:#f0f4c3,stroke:#6a1b9a,stroke-width:4px,color:#000
    style CCad fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style CLis fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style CVag fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style CAce fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style CIns fill:#ffccbc,stroke:#bf360c,stroke-width:2px,color:#000
    style Inv fill:#c5cae9,stroke:#283593,stroke-width:2px,color:#000
    style Cmd fill:#c5cae9,stroke:#283593,stroke-width:2px,color:#000
    style CmdD fill:#c5cae9,stroke:#283593,stroke-width:2px,color:#000
    style CAtV fill:#c5cae9,stroke:#4e342e,stroke-width:4px,color:#000
    style COut fill:#c5cae9,stroke:#283593,stroke-width:2px,color:#000
    style Rel fill:#f8bbd0,stroke:#ad1457,stroke-width:2px,color:#000
    style RelH fill:#f8bbd0,stroke:#ad1457,stroke-width:2px,color:#000
    style RelC fill:#f8bbd0,stroke:#ad1457,stroke-width:2px,color:#000
    style Lem fill:#ffccbc,stroke:#bf360c,stroke-width:2px,color:#000
    style CMat fill:#e1bee7,stroke:#8e24aa,stroke-width:2px,color:#000
    style Est fill:#e1bee7,stroke:#8e24aa,stroke-width:2px,color:#000
    style MHab fill:#e1bee7,stroke:#8e24aa,stroke-width:2px,color:#000
    style MDis fill:#e1bee7,stroke:#8e24aa,stroke-width:2px,color:#000
    style MLoc fill:#e1bee7,stroke:#8e24aa,stroke-width:2px,color:#000
    style Usu fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style Ong fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style Vol fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style Ace fill:#ffffff,stroke:#9e9e9e,stroke-width:2px,color:#000
    style Vag fill:#d7ccc8,stroke:#4e342e,stroke-width:2px,color:#000
    style VagM fill:#d7ccc8,stroke:#4e342e,stroke-width:2px,color:#000
    style Ins fill:#c8e6c9,stroke:#2e7d32,stroke-width:2px,color:#000
    style EIns fill:#c8e6c9,stroke:#2e7d32,stroke-width:2px,color:#000
    style IPen fill:#c8e6c9,stroke:#2e7d32,stroke-width:2px,color:#000
    style IApr fill:#c8e6c9,stroke:#2e7d32,stroke-width:2px,color:#000
    style IRec fill:#c8e6c9,stroke:#2e7d32,stroke-width:2px,color:#000
    style RU fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RV fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RA fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RI fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style FR fill:#b2dfdb,stroke:#00695c,stroke-width:2px,color:#000
    style Reg fill:#fff59d,stroke:#f57f17,stroke-width:2px,color:#000
    style Obs fill:#ffccbc,stroke:#bf360c,stroke-width:2px,color:#000
    style RURAM fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RUARQ fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RVRAM fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RVARQ fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RARAM fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RAARQ fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RIRAM fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style RIARQ fill:#bbdefb,stroke:#0d47a1,stroke-width:2px,color:#000
    style FRRAM fill:#b2dfdb,stroke:#00695c,stroke-width:2px,color:#000
    style FRARQ fill:#b2dfdb,stroke:#00695c,stroke-width:2px,color:#000
    style Pino fill:#fff59d,stroke:#f57f17,stroke-width:2px,color:#000
    style CFab fill:#ffe0b2,stroke:#e65100,stroke-width:2px,color:#000
```

Duas leituras úteis: na camada `infra`, cada interface de repositório e de fábrica das `entidades` tem uma implementação em RAM e uma em arquivo (as portas implementadas pela `infra`, [ADR-0001](07-arquitetura/adr/0001-persistencia-substituivel.md)); e o `ControladorMatch` usa as três estratégias de match (violeta), que implementam a mesma interface `EstrategiaMatch`.

#### Diagramas por grupo de padrões

Cada diagrama abaixo mostra um grupo de padrões com os atributos e métodos relevantes. As classes têm a mesma cor da legenda e o papel de cada uma está na [tabela da seção 3](#3-padrões-de-projeto-utilizados). Os tipos de retorno de alguns métodos foram omitidos para o desenho caber; as assinaturas completas estão no código em `src/`.

##### Persistência: Repository, Abstract Factory e Factory Method

`criarFabricaRepositorios(tipo)` (Factory Method, uma função, por isso o estereótipo «função») escolhe a fábrica concreta no início da execução; a fábrica (Abstract Factory) cria a família de repositórios do mesmo tipo (RAM ou arquivo); e cada repositório é uma interface (Repository) com duas implementações. O desenho mostra a família de usuários como exemplo, porque vagas, acessos e inscrições seguem o mesmo molde — ver [ADR-0003](07-arquitetura/adr/0003-repository-abstract-factory.md).

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%

classDiagram
    direction TB
    class criarFabricaRepositorios {
        <<função>>
        +criarFabricaRepositorios(tipo)$
    }
    class FabricaRepositorios {
        <<interface>>
        +criarRepositorioUsuarios()
        +criarRepositorioVagas()
        +criarRepositorioAcessos()
        +criarRepositorioInscricoes()
    }
    class FabricaRepositoriosRAM
    class FabricaRepositoriosArquivo {
        -caminhos: CaminhosArquivos
    }
    class RepositorioUsuarios {
        <<interface>>
        +adicionar(usuario) Usuario
        +buscarPorId(id) Usuario
        +listarTodos() Usuario[]
        +atualizar(usuario) Usuario
        +remover(id) void
    }
    class RepositorioUsuariosRAM
    class RepositorioUsuariosArquivo {
        -caminhoArquivo: string
    }
    criarFabricaRepositorios ..> FabricaRepositorios : devolve a família escolhida
    FabricaRepositorios <|.. FabricaRepositoriosRAM
    FabricaRepositorios <|.. FabricaRepositoriosArquivo
    FabricaRepositoriosRAM ..> RepositorioUsuariosRAM : cria
    FabricaRepositoriosArquivo ..> RepositorioUsuariosArquivo : cria
    RepositorioUsuarios <|.. RepositorioUsuariosRAM
    RepositorioUsuarios <|.. RepositorioUsuariosArquivo
    note for RepositorioUsuarios "Vale o mesmo para RepositorioVagas,<br/>RepositorioAcessos e RepositorioInscricoes:<br/>cada uma tem uma interface, uma classe RAM<br/>e uma classe em arquivo, todas criadas pela fábrica."

    style criarFabricaRepositorios fill:#ffe0b2,stroke:#e65100,color:#000
    style FabricaRepositorios fill:#b2dfdb,stroke:#00695c,color:#000
    style FabricaRepositoriosRAM fill:#b2dfdb,stroke:#00695c,color:#000
    style FabricaRepositoriosArquivo fill:#b2dfdb,stroke:#00695c,color:#000
    style RepositorioUsuarios fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioUsuariosRAM fill:#bbdefb,stroke:#0d47a1,color:#000
    style RepositorioUsuariosArquivo fill:#bbdefb,stroke:#0d47a1,color:#000
```

##### Fachada, Singleton e Command

A `Cli` só enxerga o `FacadeSingletonController` (Facade), que tem uma única instância compartilhada (Singleton, borda roxa grossa). Na Sprint 5, as operações da fachada viraram comandos executados pelo `Invocador` (Command); `ComandoAtualizarVaga` é o comando desfazível, e por isso tem também a borda marrom do Memento (próximo diagrama) — ver [ADR-0002](07-arquitetura/adr/0002-facade-singleton-controller.md) e [ADR-0005](07-arquitetura/adr/0005-facade-baseada-em-command.md).

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%

classDiagram
    direction TB
    class Cli {
        <<fronteira>>
    }
    class FacadeSingletonController {
        -instancia$
        +inicializar(tipo, registrador)$
        +obterInstancia()$
        +atualizarVaga(id, dados)
        +desfazerUltimaAtualizacao()
    }
    class Invocador {
        -ultimoDesfazivel: ComandoDesfazivel
        +executar(comando)
        +desfazerUltimo()
    }
    class Comando {
        <<interface>>
        +executar()
    }
    class ComandoDesfazivel {
        <<interface>>
        +desfazer()
    }
    class ComandoAtualizarVaga {
        +executar()
        +desfazer()
    }
    class OutrosComandos["Comandos da fachada (14)"] {
        +executar()
    }
    class ControladorVagas
    Cli ..> FacadeSingletonController : único ponto de acesso
    FacadeSingletonController *-- Invocador
    FacadeSingletonController ..> Comando : monta e entrega
    Invocador ..> Comando : executa
    Invocador o-- ComandoDesfazivel : último desfazível
    Comando <|-- ComandoDesfazivel
    Comando <|.. OutrosComandos
    ComandoDesfazivel <|.. ComandoAtualizarVaga
    ComandoAtualizarVaga ..> ControladorVagas : receptor
    note for OutrosComandos "Os receptores dos outros comandos<br/>(cadastro, acessos e inscrições)<br/>ficam de fora para não poluir."

    style Cli fill:#ffffff,stroke:#9e9e9e,color:#000
    style FacadeSingletonController fill:#f0f4c3,stroke:#6a1b9a,stroke-width:4px,color:#000
    style Comando fill:#c5cae9,stroke:#283593,color:#000
    style ComandoDesfazivel fill:#c5cae9,stroke:#283593,color:#000
    style Invocador fill:#c5cae9,stroke:#283593,color:#000
    style OutrosComandos fill:#c5cae9,stroke:#283593,color:#000
    style ComandoAtualizarVaga fill:#c5cae9,stroke:#4e342e,stroke-width:4px,color:#000
    style ControladorVagas fill:#ffffff,stroke:#9e9e9e,color:#000
```

##### Memento: desfazer a atualização de vaga

A `Vaga` (originator) cria o `VagaMemento` com os campos editáveis antes de ser atualizada; o `ComandoAtualizarVaga` (caretaker, junto com o `Invocador`) guarda esse memento e o usa para restaurar a vaga no `desfazer()` — ver [ADR-0006](07-arquitetura/adr/0006-memento-desfazer-atualizacao-de-vaga.md).

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%

classDiagram
    direction TB
    class Vaga {
        +data: string
        +local: string
        +quantidadeVagas: number
        +habilidadesExigidas: string[]
        +criarMemento()
        +restaurar(memento)
    }
    class VagaMemento {
        +data: string
        +local: string
        +quantidadeVagas: number
        +habilidadesExigidas: string[]
    }
    class ComandoAtualizarVaga {
        -anterior: VagaMemento
        +executar()
        +desfazer()
    }
    class Invocador {
        -ultimoDesfazivel: ComandoDesfazivel
        +desfazerUltimo()
    }
    class ControladorVagas {
        +atualizarVaga(id, dados)
        +restaurarVaga(id, memento)
    }
    Vaga ..> VagaMemento : cria e restaura
    ComandoAtualizarVaga ..> VagaMemento : guarda o estado anterior
    ComandoAtualizarVaga ..> ControladorVagas : atualiza e restaura
    ControladorVagas ..> Vaga
    Invocador ..> ComandoAtualizarVaga : desfaz o último
    note for Vaga "Originator"
    note for VagaMemento "Memento (imutável)"
    note for ComandoAtualizarVaga "Caretaker (com o Invocador)"

    style Vaga fill:#d7ccc8,stroke:#4e342e,color:#000
    style VagaMemento fill:#d7ccc8,stroke:#4e342e,color:#000
    style ComandoAtualizarVaga fill:#c5cae9,stroke:#4e342e,stroke-width:4px,color:#000
    style Invocador fill:#c5cae9,stroke:#283593,color:#000
    style ControladorVagas fill:#ffffff,stroke:#9e9e9e,color:#000
```

##### Relatórios e log: Template Method e Adapter

O `RelatorioAcessos.gerar()` é o método template: calcula as estatísticas e chama `cabecalho`, `linha` e `rodape`, que as subclasses HTML e CSV implementam. O `AdaptadorRegistradorPino` adapta a biblioteca de log pino à interface `Registrador`, que é a que o negócio conhece — ver [ADR-0004](07-arquitetura/adr/0004-adapter-log.md).

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%

classDiagram
    direction TB
    class ControladorAcessos {
        -agora: Relogio
        +entrar(login, senha)
        +gerarRelatorio(formato)
    }
    class RelatorioAcessos {
        <<abstract>>
        +gerar()
        -calcularEstatisticas()
        #cabecalho()*
        #linha()*
        #rodape()*
    }
    class RelatorioAcessosHTML
    class RelatorioAcessosCSV
    class Registrador {
        <<interface>>
        +registrar(nivel, msg, contexto)
    }
    class AdaptadorRegistradorPino {
        -logger: Logger
        +registrar(nivel, msg, contexto)
    }
    class PinoLogger["Logger (biblioteca pino)"]
    ControladorAcessos ..> RelatorioAcessos : escolhe pelo formato
    note for RelatorioAcessos "gerar() é o método template: calcula as<br/>estatísticas e chama os três passos abstratos"
    RelatorioAcessos <|-- RelatorioAcessosHTML
    RelatorioAcessos <|-- RelatorioAcessosCSV
    ControladorAcessos ..> Registrador : registra os acessos
    Registrador <|.. AdaptadorRegistradorPino
    AdaptadorRegistradorPino ..> PinoLogger : adapta

    style ControladorAcessos fill:#ffffff,stroke:#9e9e9e,color:#000
    style RelatorioAcessos fill:#f8bbd0,stroke:#ad1457,color:#000
    style RelatorioAcessosHTML fill:#f8bbd0,stroke:#ad1457,color:#000
    style RelatorioAcessosCSV fill:#f8bbd0,stroke:#ad1457,color:#000
    style Registrador fill:#fff59d,stroke:#f57f17,color:#000
    style AdaptadorRegistradorPino fill:#fff59d,stroke:#f57f17,color:#000
    style PinoLogger fill:#ffffff,stroke:#9e9e9e,color:#000
```

##### Inscrições: State e Observer

O status da `Inscricao` é um objeto de estado (State): pendente, aprovada ou recusada, e cada estado decide quais transições aceita. Quando o `ControladorInscricoes` aprova uma inscrição, ele avisa os observadores (Observer); o `LembreteAcao` gera o lembrete do RF08 no log, e a fachada o registra na inicialização — ver [ADR-0007](07-arquitetura/adr/0007-state-inscricao.md) e [ADR-0008](07-arquitetura/adr/0008-observer-lembretes.md).

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%

classDiagram
    direction TB
    class ControladorInscricoes {
        -observadores: lista
        +adicionarObservador(observador)
        +inscrever(voluntarioId, vagaId)
        +aprovarInscricao(id)
        +recusarInscricao(id)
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
    class ObservadorInscricao {
        <<interface>>
        +inscricaoAprovada(inscricao, vaga)
    }
    class LembreteAcao {
        -registrador: Registrador
        +inscricaoAprovada(inscricao, vaga)
    }
    class Registrador {
        <<interface>>
        +registrar(nivel, msg, contexto)
    }
    class FacadeSingletonController
    ControladorInscricoes ..> Inscricao : aprova e recusa
    Inscricao o-- EstadoInscricao : estado atual
    EstadoInscricao <|-- InscricaoPendente
    EstadoInscricao <|-- InscricaoAprovada
    EstadoInscricao <|-- InscricaoRecusada
    ControladorInscricoes o-- ObservadorInscricao : notifica ao aprovar
    ObservadorInscricao <|.. LembreteAcao
    LembreteAcao ..> Registrador : lembrete no log (RF08)
    FacadeSingletonController ..> LembreteAcao : registra na inicialização

    style ControladorInscricoes fill:#ffccbc,stroke:#bf360c,color:#000
    style Inscricao fill:#c8e6c9,stroke:#2e7d32,color:#000
    style EstadoInscricao fill:#c8e6c9,stroke:#2e7d32,color:#000
    style InscricaoPendente fill:#c8e6c9,stroke:#2e7d32,color:#000
    style InscricaoAprovada fill:#c8e6c9,stroke:#2e7d32,color:#000
    style InscricaoRecusada fill:#c8e6c9,stroke:#2e7d32,color:#000
    style ObservadorInscricao fill:#ffccbc,stroke:#bf360c,color:#000
    style LembreteAcao fill:#ffccbc,stroke:#bf360c,color:#000
    style Registrador fill:#fff59d,stroke:#f57f17,color:#000
    style FacadeSingletonController fill:#f0f4c3,stroke:#6a1b9a,stroke-width:4px,color:#000
```

##### Strategy: Match de vagas

O `ControladorMatch` (contexto) guarda uma lista de `EstrategiaMatch` e só sugere a vaga que passa em **todas** (RN04). Cada critério é uma estratégia concreta, e trocar ou acrescentar um critério não muda o controlador. A fachada expõe `sugerirVagas` e `buscarVagas` como comandos — ver [ADR-0009](07-arquitetura/adr/0009-strategy-match.md).

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%

classDiagram
    direction TB
    class FacadeSingletonController {
        +sugerirVagas(voluntarioId)
        +buscarVagas(filtros)
    }
    class ControladorMatch {
        -estrategias: EstrategiaMatch[]
        +sugerirVagas(voluntarioId) Vaga[]
        +buscarVagas(filtros) Vaga[]
    }
    class EstrategiaMatch {
        <<interface>>
        +criterio: CriterioMatch
        +compativel(voluntario, vaga) boolean
    }
    class MatchPorHabilidades
    class MatchPorDisponibilidade
    class MatchPorLocalizacao
    class Voluntario {
        +habilidades: string[]
        +disponibilidade: string
        +localizacao: string
    }
    class Vaga {
        +data: string
        +local: string
        +habilidadesExigidas: string[]
    }
    FacadeSingletonController ..> ControladorMatch : comandos de sugerir e buscar
    ControladorMatch o-- EstrategiaMatch : todas devem aprovar a vaga
    EstrategiaMatch <|.. MatchPorHabilidades
    EstrategiaMatch <|.. MatchPorDisponibilidade
    EstrategiaMatch <|.. MatchPorLocalizacao
    EstrategiaMatch ..> Voluntario : perfil
    EstrategiaMatch ..> Vaga : compatibilidade
    note for ControladorMatch "Contexto"
    note for MatchPorDisponibilidade "Compara o dia da semana da vaga<br/>com os dias que o voluntário citou."

    style FacadeSingletonController fill:#f0f4c3,stroke:#6a1b9a,stroke-width:4px,color:#000
    style ControladorMatch fill:#e1bee7,stroke:#8e24aa,color:#000
    style EstrategiaMatch fill:#e1bee7,stroke:#8e24aa,color:#000
    style MatchPorHabilidades fill:#e1bee7,stroke:#8e24aa,color:#000
    style MatchPorDisponibilidade fill:#e1bee7,stroke:#8e24aa,color:#000
    style MatchPorLocalizacao fill:#e1bee7,stroke:#8e24aa,color:#000
    style Voluntario fill:#ffffff,stroke:#9e9e9e,color:#000
    style Vaga fill:#d7ccc8,stroke:#4e342e,color:#000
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

`FacadeSingletonController` concentra o acesso aos seis controladores atrás de uma única instância compartilhada — ver [ADR-0002](07-arquitetura/adr/0002-facade-singleton-controller.md). Na Sprint 5, as operações que alteram estado passam por comandos executados pelo `Invocador` — ver [ADR-0005](07-arquitetura/adr/0005-facade-baseada-em-command.md) — e a atualização de vaga guarda um `VagaMemento` para ser desfeita — ver [ADR-0006](07-arquitetura/adr/0006-memento-desfazer-atualizacao-de-vaga.md). Na Sprint 6, o status de cada inscrição é um objeto de estado — ver [ADR-0007](07-arquitetura/adr/0007-state-inscricao.md) — e a aprovação avisa os observadores, como o `LembreteAcao`, que gera o lembrete do RF08 no log — ver [ADR-0008](07-arquitetura/adr/0008-observer-lembretes.md). O Match sugere as vagas que passam em todas as estratégias de compatibilidade — ver [ADR-0009](07-arquitetura/adr/0009-strategy-match.md). As consultas da fachada chamam o controlador direto e, para não poluir, não aparecem nos diagramas. A leitura e gravação dos arquivos binários fica em `infra/arquivoBinario.ts`, compartilhado pelos quatro repositórios em arquivo. O log vai para `ponte.log` pelo `AdaptadorRegistradorPino` — ver [ADR-0004](07-arquitetura/adr/0004-adapter-log.md).

## 3. Padrões de projeto utilizados

Uma linha por padrão: nome, lista de classes (com o papel de cada uma) e objetivo de uso. Os 12 padrões são os 9 das Sprints 2 a 5 e os 3 novos do projeto final (State, Observer e Strategy). A coluna **Cor** é a do [diagrama de classes final](#diagrama-de-classes-final-c4-nível-4-código-colorido-por-padrão). Cada padrão relevante também tem um ADR.

| Padrão | Cor | Sprint | Classes participantes (papel no padrão) | Objetivo de uso (problema que resolve no projeto) | ADR |
|---|---|---|---|---|---|
| Factory Method | laranja | S2 | `criarRepositorioUsuarios` / `criarRepositorioVagas` (fábricas) → implementações em RAM ou arquivo de cada porta. Na S4, `criarFabricaRepositorios(tipo)` passou a escolher a fábrica concreta | Escolher a implementação de persistência sem acoplar os controladores a uma classe concreta | [ADR-0001](07-arquitetura/adr/0001-persistencia-substituivel.md) |
| Singleton | borda roxa | S3 | `FacadeSingletonController` (`inicializar(tipo)`, `obterInstancia()`, `reiniciar()`) | Garantir uma única instância compartilhada dos controladores, evitando recriar os repositórios em cada ponto de uso | [ADR-0002](07-arquitetura/adr/0002-facade-singleton-controller.md) |
| Facade | verde-limão | S3 | `FacadeSingletonController` unificando `ControladorCadastro`, `ControladorListagem`, `ControladorVagas`, `ControladorAcessos`, `ControladorInscricoes` e `ControladorMatch` | Expor uma única API simples para a fronteira, com `contarEntidadesCadastradas()` agregando usuários e vagas | [ADR-0002](07-arquitetura/adr/0002-facade-singleton-controller.md) |
| Repository | azul | S4 | Portas `RepositorioUsuarios`, `RepositorioVagas`, `RepositorioAcessos`, `RepositorioInscricoes` (em `entidades`); implementações `*RAM` e `*Arquivo` (em `infra`) | Os controladores tratam cada entidade como uma coleção, sem saber se ela está em memória ou em arquivo | [ADR-0003](07-arquitetura/adr/0003-repository-abstract-factory.md) |
| Abstract Factory | verde-água | S4 | `FabricaRepositorios` (fábrica abstrata); `FabricaRepositoriosRAM` e `FabricaRepositoriosArquivo` (fábricas concretas); os repositórios (produtos) | Criar a família inteira de repositórios de um mesmo mecanismo, impedindo misturar RAM e arquivo na mesma execução | [ADR-0003](07-arquitetura/adr/0003-repository-abstract-factory.md) |
| Adapter | amarelo | S4 | `Registrador` (alvo); `AdaptadorRegistradorPino` (adaptador); `pino.Logger` (adaptado); `ControladorAcessos` (cliente) | Usar a biblioteca de log pino sem acoplar o negócio à interface dela | [ADR-0004](07-arquitetura/adr/0004-adapter-log.md) |
| Template Method | rosa | S4 | `RelatorioAcessos.gerar()` (método template) e `calcularEstatisticas` (passo fixo); `RelatorioAcessosHTML` e `RelatorioAcessosCSV` implementam `cabecalho`, `linha` e `rodape` | Gerar o relatório de acessos em mais de um formato sem duplicar o cálculo das estatísticas | — (decisão local, registrada no design do change `relatorio-de-acessos`) |
| Command | lilás | S5 | `Comando` / `ComandoDesfazivel` (interfaces); os quinze comandos de `ComandosFachada.ts` (comandos concretos); `Invocador` (invoker); os controladores (receptores); `FacadeSingletonController` (cliente) | Tratar cada operação da fachada como objeto, para poder guardar a última atualização e desfazê-la sem a fachada conhecer o como | [ADR-0005](07-arquitetura/adr/0005-facade-baseada-em-command.md) |
| Memento | marrom | S5 | `Vaga` (originator, `criarMemento`/`restaurar`); `VagaMemento` (memento imutável); `ComandoAtualizarVaga` e `Invocador` (caretaker) | Desfazer a última atualização de vaga devolvendo todos os campos editáveis ao estado anterior | [ADR-0006](07-arquitetura/adr/0006-memento-desfazer-atualizacao-de-vaga.md) |
| State | verde | S6 | `Inscricao` (contexto); `EstadoInscricao` (estado abstrato); `InscricaoPendente`, `InscricaoAprovada`, `InscricaoRecusada` (estados concretos) | Cada status da inscrição decide quais transições aceita (aprovar, recusar), sem `if` de status espalhado pelo controlador | [ADR-0007](07-arquitetura/adr/0007-state-inscricao.md) |
| Observer | salmão | S6 | `ControladorInscricoes` (sujeito: `adicionarObservador`, notifica em `aprovarInscricao()`); `ObservadorInscricao` (observador, porta em `entidades`); `LembreteAcao` (observador concreto, usa a porta `Registrador`); `FacadeSingletonController` (registra o observador na inicialização) | Gerar o lembrete do RF08 quando uma inscrição é aprovada (RN08) sem o caso de uso conhecer o canal de notificação: hoje o lembrete vai para o log, e um e-mail no futuro é só outro observador | [ADR-0008](07-arquitetura/adr/0008-observer-lembretes.md) |
| Strategy | violeta | S6 | `EstrategiaMatch` (estratégia, interface); `MatchPorHabilidades`, `MatchPorDisponibilidade` e `MatchPorLocalizacao` (estratégias concretas); `ControladorMatch` (contexto: guarda as estratégias e só sugere a vaga que todas aprovam); `FacadeSingletonController` (expõe `sugerirVagas` e `buscarVagas`) | Trocar ou acrescentar um critério de compatibilidade do Match (habilidades, disponibilidade, localização) sem alterar quem pede as sugestões (RF04, RN04) | [ADR-0009](07-arquitetura/adr/0009-strategy-match.md) |
