import { writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';
import { FacadeSingletonController } from '../controle/FacadeSingletonController.js';
import { TipoPersistencia } from '../infra/fabricaRepositorios.js';

/**
 * Ponto de entrada em linha de comando (camada de fronteira). Escolhe o
 * mecanismo de persistência no início da execução e só conversa com o
 * sistema através da fachada única.
 */
const MENU = `
[1] Cadastrar ONG           [5] Publicar vaga
[2] Cadastrar voluntário    [6] Listar vagas
[3] Listar usuários         [7] Atualizar vaga
[4] Remover usuário         [8] Remover vaga
[9] Quantidade de entidades cadastradas
[10] Entrar (login)         [11] Relatório de acessos
[12] Desfazer última atualização de vaga
[13] Inscrever voluntário   [15] Aprovar inscrição
[14] Listar inscrições      [16] Recusar inscrição
[17] Sugerir vagas (match)  [18] Buscar vagas por filtros
[0] Sair`;

const terminal = createInterface({ input: stdin });
// Iterador em vez de question(): mantém em buffer as linhas que chegam antes da pergunta (entrada via pipe).
const linhas = terminal[Symbol.asyncIterator]();

async function perguntar(texto: string): Promise<string> {
  stdout.write(`${texto}: `);
  const { value, done } = await linhas.next();
  if (done) process.exit(0);
  return value.trim();
}

const perguntarNumero = async (texto: string) => Number(await perguntar(texto));
const perguntarLista = async (texto: string) =>
  (await perguntar(`${texto} (separe por vírgula)`))
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

async function escolherPersistencia(): Promise<TipoPersistencia> {
  const opcao = await perguntar('Persistência dos dados — [1] memória (RAM) [2] arquivo binário');
  return opcao === '2' ? 'arquivo' : 'ram';
}

async function executar(opcao: string, fachada: FacadeSingletonController): Promise<void> {
  switch (opcao) {
    case '1': {
      const ong = fachada.cadastrarONG(
        await perguntar('Nome'),
        await perguntar('Login'),
        await perguntar('Senha'),
        await perguntar('Área de atuação'),
        await perguntar('Descrição'),
      );
      console.log(`ONG cadastrada com id ${ong.id}.`);
      return;
    }
    case '2': {
      const voluntario = fachada.cadastrarVoluntario(
        await perguntar('Nome'),
        await perguntar('Login'),
        await perguntar('Senha'),
        await perguntarLista('Habilidades'),
        await perguntar('Disponibilidade'),
        await perguntar('Localização'),
      );
      console.log(`Voluntário cadastrado com id ${voluntario.id}.`);
      return;
    }
    case '3':
      console.table(fachada.listarUsuarios());
      return;
    case '4':
      fachada.removerUsuario(await perguntarNumero('Id do usuário'));
      console.log('Usuário removido.');
      return;
    case '5': {
      const vaga = fachada.publicarVaga(
        await perguntarNumero('Id da ONG'),
        await perguntar('Data (AAAA-MM-DD)'),
        await perguntar('Local'),
        await perguntarNumero('Quantidade de vagas'),
        await perguntarLista('Habilidades exigidas'),
      );
      console.log(`Vaga publicada com id ${vaga.id}.`);
      return;
    }
    case '6':
      console.table(fachada.listarVagas());
      return;
    case '7': {
      const id = await perguntarNumero('Id da vaga');
      const quantidadeVagas = await perguntarNumero('Nova quantidade de vagas');
      const vaga = fachada.atualizarVaga(id, { quantidadeVagas });
      console.log(`Vaga ${vaga.id} agora tem ${vaga.quantidadeVagas} posições.`);
      return;
    }
    case '8':
      fachada.removerVaga(await perguntarNumero('Id da vaga'));
      console.log('Vaga removida.');
      return;
    case '9':
      console.log(`Entidades cadastradas: ${fachada.contarEntidadesCadastradas()}.`);
      return;
    case '10': {
      const usuario = fachada.entrar(await perguntar('Login'), await perguntar('Senha'));
      console.log(`Bem-vindo(a), ${usuario.nome}. Acesso registrado.`);
      return;
    }
    case '11': {
      const formato = (await perguntar('Formato — [1] HTML [2] CSV')) === '2' ? 'csv' : 'html';
      const arquivo = `relatorio-acessos.${formato}`;
      writeFileSync(arquivo, fachada.gerarRelatorioAcessos(formato));
      console.log(`Relatório salvo em ${arquivo}.`);
      return;
    }
    case '12':
      fachada.desfazerUltimaAtualizacaoDeVaga();
      console.log('Última atualização de vaga desfeita.');
      return;
    case '13': {
      const inscricao = fachada.inscrever(await perguntarNumero('Id do voluntário'), await perguntarNumero('Id da vaga'));
      console.log(`Inscrição ${inscricao.id} registrada, aguardando aprovação da ONG.`);
      return;
    }
    case '14': {
      const inscricoes = fachada.listarInscricoes(await perguntarNumero('Id da vaga'));
      console.table(inscricoes.map(({ id, voluntarioId, status }) => ({ id, voluntarioId, status })));
      return;
    }
    case '15':
      fachada.aprovarInscricao(await perguntarNumero('Id da inscrição'));
      console.log('Inscrição aprovada.');
      return;
    case '16':
      fachada.recusarInscricao(await perguntarNumero('Id da inscrição'));
      console.log('Inscrição recusada.');
      return;
    case '17': {
      const vagas = fachada.sugerirVagas(await perguntarNumero('Id do voluntário'));
      if (vagas.length === 0) {
        console.log('Nenhuma vaga compatível com o seu perfil. Tente ampliar a busca com a opção 18.');
        return;
      }
      console.table(vagas.map(({ id, data, local, habilidadesExigidas }) => ({ id, data, local, habilidadesExigidas })));
      return;
    }
    case '18': {
      const vagas = fachada.buscarVagas({
        data: await perguntar('Data (AAAA-MM-DD, vazio para ignorar)'),
        local: await perguntar('Local (vazio para ignorar)'),
        habilidade: await perguntar('Habilidade (vazio para ignorar)'),
      });
      console.table(vagas.map(({ id, data, local, habilidadesExigidas }) => ({ id, data, local, habilidadesExigidas })));
      return;
    }
    default:
      console.log('Opção inválida.');
  }
}

console.log('Ponte — conectando quem quer ajudar a quem precisa de ajuda.');
const fachada = FacadeSingletonController.inicializar(await escolherPersistencia());

for (;;) {
  console.log(MENU);
  const opcao = await perguntar('Opção');
  if (opcao === '0') break;
  try {
    await executar(opcao, fachada);
  } catch (erro) {
    console.log(`Erro: ${(erro as Error).message}`);
  }
}
terminal.close();
