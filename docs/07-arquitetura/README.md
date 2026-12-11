# Arquitetura

> Seção 9 do modelo. Contém os diagramas de arquitetura **lógica** e **física** e explica **como cada requisito não funcional é atendido**. Os diagramas seguem os quatro níveis do [C4](https://c4model.com/): contexto, contêineres, componentes e código. As decisões importantes estão registradas como ADRs em [`adr/`](adr/).
> Os diagramas mostram o sistema como está no código ao fim da **Sprint 6** (projeto final). As partes que ainda não existem aparecem tracejadas ou marcadas como *(alvo)*.

## 9.1 Contexto (C4 nível 1)

```mermaid
flowchart TB
    ong["Coordenadora de ONG<br/>[pessoa]<br/>publica vagas e aprova inscrições"]
    voluntario["Voluntário<br/>[pessoa]<br/>busca vagas, inscreve-se e recebe lembretes"]
    ponte["Ponte<br/>[sistema]<br/>conecta ONGs e voluntários"]
    email["Serviço de e-mail<br/>[sistema externo] (alvo)"]

    ong -->|"cadastra-se, publica, atualiza, desfaz e remove vagas, aprova ou recusa inscrições"| ponte
    voluntario -->|"cadastra-se, entra, busca vagas, inscreve-se"| ponte
    ponte -.->|"lembrete da ação ao aprovado (RF08); hoje só no log"| email
```

## 9.2 Contêineres (C4 nível 2)

Hoje o Ponte é um único contêiner: a CLI em Node.js, que guarda os dados em memória ou em arquivos binários locais e grava o log em `ponte.log`.

```mermaid
flowchart TB
    pessoa["ONG ou voluntário<br/>[pessoa]"]
    subgraph ponte["Ponte [sistema]"]
        cli["Aplicação CLI<br/>[contêiner: Node.js 22 + TypeScript]<br/>fronteira, controle, entidades e infra"]
        dados[("Arquivos de dados<br/>[contêiner: arquivos binários v8]<br/>usuarios.bin, vagas.bin,<br/>acessos.bin, inscricoes.bin")]
        log[("Log<br/>[contêiner: arquivo JSON (pino)]<br/>ponte.log: acessos, relatórios<br/>e lembretes do RF08")]
        web["Aplicação web TL01–TL03<br/>[contêiner] (alvo)"]
    end
    email["Serviço de e-mail<br/>[sistema externo] (alvo)"]

    pessoa -->|stdin/stdout| cli
    pessoa -.->|HTTPS| web
    cli -->|"lê e grava (modo arquivo)"| dados
    cli -->|grava| log
    web -.->|reusa controle e entidades| cli
    cli -.->|lembretes| email
```

## 9.3 Componentes (C4 nível 3), colorido por padrão

Monolito em camadas, conforme o ICONIX (fronteira, controle, entidade) e o NF-MAN-01. As dependências sempre apontam para dentro: a fronteira só conhece a fachada, os controles só conhecem o domínio, e a infraestrutura implementa as **portas** (interfaces) que o domínio define ([ADR-0001](adr/0001-persistencia-substituivel.md)). Cada componente tem a cor do padrão de projeto que aplica, com as mesmas cores do [diagrama de classes final (C4 nível 4)](../08-projeto.md#diagrama-de-classes-final-c4-nível-4-código-colorido-por-padrão).

```mermaid
flowchart TB
    subgraph fronteira["fronteira"]
        cli["CLI<br/>src/fronteira/cli.ts"]:::neutro
        web["Telas web TL01–TL03<br/>(alvo)"]:::alvo
    end
    subgraph controle["controle"]
        facade["FacadeSingletonController<br/>Facade + Singleton (ADR-0002)"]:::facadeSingleton
        cmd["Invocador + ComandosFachada<br/>Command (ADR-0005)"]:::command
        cav["ComandoAtualizarVaga<br/>Command + caretaker do Memento"]:::commandMemento
        cc["ControladorCadastro<br/>ControladorListagem"]:::neutro
        cv["ControladorVagas"]:::neutro
        ca["ControladorAcessos"]:::neutro
        rel["RelatorioAcessos HTML/CSV<br/>Template Method"]:::templateMethod
        ci["ControladorInscricoes<br/>sujeito do Observer (ADR-0008)"]:::observer
        lem["LembreteAcao<br/>observador do RF08"]:::observer
        match["ControladorMatch + EstrategiaMatch<br/>Strategy (ADR-0009)"]:::strategy
    end
    subgraph entidades["entidades (domínio)"]
        dom["Usuario, Ong, Voluntario, Acesso<br/>ValidadorCredenciais, erros"]:::neutro
        vaga["Vaga + VagaMemento<br/>Memento (ADR-0006)"]:::memento
        insc["Inscricao + EstadoInscricao<br/>State (ADR-0007)"]:::state
        obs["Porta ObservadorInscricao<br/>Observer"]:::observer
        portas["Portas RepositorioUsuarios, RepositorioVagas,<br/>RepositorioAcessos, RepositorioInscricoes<br/>Repository (ADR-0003)"]:::repository
        fabp["Porta FabricaRepositorios<br/>Abstract Factory (ADR-0003)"]:::abstractFactory
        regp["Porta Registrador<br/>alvo do Adapter (ADR-0004)"]:::adapter
    end
    subgraph infra["infra"]
        fm["criarFabricaRepositorios(tipo)<br/>Factory Method"]:::factoryMethod
        fab["FabricaRepositoriosRAM<br/>FabricaRepositoriosArquivo<br/>Abstract Factory"]:::abstractFactory
        repos["Repositorio*RAM e Repositorio*Arquivo<br/>(usuários, vagas, acessos, inscrições)<br/>Repository"]:::repository
        pino["AdaptadorRegistradorPino<br/>Adapter → pino"]:::adapter
        bin["arquivoBinario.ts<br/>(serialização v8)"]:::neutro
    end

    cli --> facade
    web -.-> facade
    facade -->|monta comandos| cmd
    facade --> cav
    cmd -->|receptores| cc & ca & ci
    cav --> cv
    cv --> vaga
    ca --> rel
    ca --> regp
    ci --> insc
    ci -->|notifica ao aprovar| obs
    lem -.->|implementa| obs
    lem -->|lembrete no log| regp
    facade -->|registra o observador| lem
    facade -->|monta comandos de match| match
    match --> portas
    match --> dom
    cc & cv & ca & ci --> portas
    cc & cv & ca & ci --> dom
    facade -->|escolhe o mecanismo na inicialização| fm
    fm --> fab
    fab -.->|implementa| fabp
    fab -->|cria a família| repos
    repos -.->|implementa| portas
    repos --> bin
    pino -.->|implementa| regp

    classDef factoryMethod fill:#ffe0b2,stroke:#e65100,color:#000
    classDef facadeSingleton fill:#f0f4c3,stroke:#6a1b9a,stroke-width:4px,color:#000
    classDef repository fill:#bbdefb,stroke:#0d47a1,color:#000
    classDef abstractFactory fill:#b2dfdb,stroke:#00695c,color:#000
    classDef adapter fill:#fff59d,stroke:#f57f17,color:#000
    classDef templateMethod fill:#f8bbd0,stroke:#ad1457,color:#000
    classDef command fill:#c5cae9,stroke:#283593,color:#000
    classDef commandMemento fill:#c5cae9,stroke:#4e342e,stroke-width:4px,color:#000
    classDef memento fill:#d7ccc8,stroke:#4e342e,color:#000
    classDef state fill:#c8e6c9,stroke:#2e7d32,color:#000
    classDef observer fill:#ffccbc,stroke:#bf360c,color:#000
    classDef strategy fill:#e1bee7,stroke:#8e24aa,color:#000
    classDef neutro fill:#ffffff,stroke:#9e9e9e,color:#000
    classDef alvo fill:#ffffff,stroke:#9e9e9e,stroke-dasharray:6 4,color:#555
```

**Legenda:** laranja = Factory Method; verde-limão com borda roxa grossa = Facade + Singleton; azul = Repository; verde-água = Abstract Factory; amarelo = Adapter; rosa = Template Method; lilás = Command (com borda marrom grossa, também caretaker do Memento); marrom = Memento; verde = State; salmão = Observer; violeta = Strategy; branco = sem padrão; branco tracejado = alvo. A legenda desenhada com as cores está no [`08-projeto.md`](../08-projeto.md#diagrama-de-classes-final-c4-nível-4-código-colorido-por-padrão).

| Camada | Responsabilidade | Pode depender de |
|---|---|---|
| `fronteira` | Conversar com o usuário: ler entrada e mostrar resultado e erros | `controle`, só pela fachada |
| `controle` | Orquestrar os casos de uso e expor uma API única (fachada), executando as operações como comandos | `entidades` (e `infra` só na inicialização da fachada) |
| `entidades` | Regras de negócio, validações, exceções e portas de persistência, de log e de observação | nenhuma camada |
| `infra` | Adaptadores das portas (RAM, arquivo, pino) e as fábricas que escolhem entre eles | `entidades` |

## 9.4 Código (C4 nível 4)

O nível de código é o [diagrama de classes final](../08-projeto.md#diagrama-de-classes-final-c4-nível-4-código-colorido-por-padrão), com cada classe colorida pelo padrão que aplica. A lista dos 12 padrões, com nome, classes e objetivo de uso de cada um, está na [seção 3 do projeto detalhado](../08-projeto.md#3-padrões-de-projeto-utilizados).

## 9.5 Arquitetura física: implantação

### Atual (Sprint 6)

Um único processo Node.js na máquina do usuário. Usuários, vagas, acessos e inscrições ficam em memória ou em arquivos binários locais, conforme a escolha feita ao iniciar a CLI. O log, incluindo os lembretes do RF08, vai para `ponte.log`.

```mermaid
flowchart LR
    pessoa["Usuário no terminal"]
    subgraph maquina["Computador local"]
        node["Processo Node.js 22<br/>dist/fronteira/cli.js"]
        bin[("usuarios.bin, vagas.bin,<br/>acessos.bin, inscricoes.bin<br/>(modo arquivo)")]
        log[("ponte.log<br/>(JSON, pino)")]
    end
    pessoa -->|stdin/stdout| node
    node -->|lê e grava| bin
    node -->|grava| log
```

### Alvo (após a definição da stack de interface)

```mermaid
flowchart LR
    browser["Navegador<br/>(celular ou computador)"]
    subgraph servidor["Servidor de aplicação"]
        app["Processo Node.js<br/>fronteira web + controle + entidades"]
    end
    db[("Banco de dados<br/>(novo adaptador em infra)")]
    smtp["Serviço de e-mail<br/>(novo observador de inscrição)"]

    browser -->|HTTPS| app --> db
    app -.-> smtp
```

Para trocar o arquivo binário pelo banco basta escrever um novo adaptador em `infra/` e uma nova opção na fábrica. Para enviar os lembretes por e-mail basta um novo `ObservadorInscricao` registrado na fachada. Controles e domínio não mudam (NF-MAN-01).

## 9.6 Como cada requisito não funcional é atendido

| RNF | Decisão / tática arquitetural | Onde | Situação |
|---|---|---|---|
| NF-MAN-01 — Camadas e persistência substituível | Os controles dependem das interfaces `RepositorioUsuarios`, `RepositorioVagas`, `RepositorioAcessos` e `RepositorioInscricoes`, e a fábrica abstrata (`FabricaRepositorios`) escolhida por `criarFabricaRepositorios(tipo)` cria a família inteira (RAM ou arquivo) no início da execução. O log e os lembretes passam pela porta `Registrador` | `entidades/` (portas), `infra/fabricaRepositorios.ts`, [ADR-0001](adr/0001-persistencia-substituivel.md), [ADR-0003](adr/0003-repository-abstract-factory.md), [ADR-0004](adr/0004-adapter-log.md) | Atendido (usuários, vagas, acessos e inscrições); banco de dados no alvo |
| NF-CON-02 — Falhas de armazenamento tratadas | Todo erro de E/S é capturado no adaptador e convertido em `ErroDeArquivo` (subclasse de `ErroDePersistencia`) com a causa original. A CLI mostra só a mensagem | `infra/RepositorioUsuariosArquivo.ts`, `fronteira/cli.ts` | Atendido |
| NF-SEG-02 — Senha nunca exibida | A listagem passa por `omitirSenha()` antes de sair do controle, e a fachada devolve `Omit<Usuario, 'senha'>`. Nenhuma tela tem campo de senha legível | `controle/ControladorListagem.ts`, `entidades/Usuario.ts`, TL01 | Atendido |
| NF-USA-01 — Publicar vaga em ≤ 2 min | Formulário de publicação só com os 4 campos obrigatórios. O publicador vem da sessão, não é digitado. A validação acontece no controle e devolve mensagens sem jargão | TL02, `validarCampos` em `controle/ControladorVagas.ts` | Regras atendidas; teste com usuárias pendente (depende da tela web) |
| NF-USA-02 — Responsivo 320–1920 px | Layout de uma coluna abaixo de 600 px e alvos de toque ≥ 44 px, já previstos nos wireframes | [`06-interface`](../06-interface/README.md), contêiner web | Planejado |
| NF-SEG-01 — LGPD | Consentimento opt-in no cadastro (TL01) e remoção de conta (UC12), que já apaga o registro do repositório. Exportação de dados e registro da finalidade ficam na camada de controle | TL01, `ControladorCadastro.removerUsuario` | Parcial: remoção implementada; consentimento e exportação planejados |
| NF-DES-01 — Lista/Match em ≤ 3 s | Busca feita no repositório, que no alvo será um banco com índice por data e habilidade, em vez de filtrar a lista inteira na memória | `infra/` (adaptador de banco, alvo) | Planejado (o Match atual filtra a lista em memória) |
| NF-CON-01 — Integridade de inscrição/avaliação | As transições de status da inscrição ficam nos objetos de estado (State) e o limite de posições (RN06) é conferido no `ControladorInscricoes` com `Vaga.estaLotada()`, nunca na fronteira, para valer em qualquer interface | `entidades/EstadoInscricao.ts`, `controle/ControladorInscricoes.ts`, [ADR-0007](adr/0007-state-inscricao.md) | Atendido para inscrições; avaliações planejadas |

## Decisões registradas (ADRs)

- [ADR-0001 — Persistência substituível](adr/0001-persistencia-substituivel.md)
- [ADR-0002 — Fachada única com Facade + Singleton](adr/0002-facade-singleton-controller.md)
- [ADR-0003 — Repository para todas as entidades, criados por uma Abstract Factory](adr/0003-repository-abstract-factory.md)
- [ADR-0004 — Registrar eventos por uma porta própria, adaptando a biblioteca pino](adr/0004-adapter-log.md)
- [ADR-0005 — Operações da fachada como comandos (Command)](adr/0005-facade-baseada-em-command.md)
- [ADR-0006 — Memento para desfazer a atualização de vaga](adr/0006-memento-desfazer-atualizacao-de-vaga.md)
- [ADR-0007 — State para o ciclo de vida da inscrição](adr/0007-state-inscricao.md)
- [ADR-0008 — Observer para o lembrete de inscrição aprovada](adr/0008-observer-lembretes.md)
- [ADR-0009 — Strategy para o critério de compatibilidade do Match](adr/0009-strategy-match.md)
