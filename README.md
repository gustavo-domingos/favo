<p align="center">
  <img src="assets/favicon.svg" alt="" width="72">
</p>

<h1 align="center">Favo</h1>

<p align="center">
  O quadro de issues da sua equipe, no estilo Jira, sem a burocracia.<br>
  Escrito em <a href="https://github.com/hive-land/hive">Hive</a>: um executável, um arquivo SQLite, nada mais para instalar.
</p>

<p align="center">
  <img src="docs/quadro.png" alt="Quadro do Favo com as colunas A fazer, Em andamento, Em revisão e Concluído" width="900">
</p>

## O que ele faz

- **Quadro** com arrastar e soltar entre colunas e dentro delas, criação rápida no rodapé de cada coluna e contagem de pontos.
- **Lista** ordenável por qualquer coluna: chave, título, status, prioridade, responsável, pontos, prazo, atualização.
- **Resumo** do projeto: quanto já foi feito (o favo enche de mel conforme as issues são concluídas), trabalho aberto por pessoa e por prioridade, prazos vencidos e próximos, o que mudou por último.
- **Painel da issue** com título editável, descrição em Markdown, comentários, histórico de mudanças e todos os campos ao lado: status, responsável, prioridade, tipo, pontos, prazo e etiquetas.
- **Filtros** por texto, pessoa, tipo e prioridade, e "só as minhas".
- **Links que dá para mandar**: `/p/LOJA/lista?issue=LOJA-12` abre a lista com a issue aberta.
- **Atalhos**: <kbd>C</kbd> cria, <kbd>/</kbd> busca, <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> trocam de visão, <kbd>Esc</kbd> fecha, <kbd>Ctrl</kbd>+<kbd>Enter</kbd> envia, <kbd>?</kbd> mostra todos.
- Tema claro, escuro ou automático; funciona no celular.

Um banco novo já nasce com uma equipe e um projeto de exemplo, para ver tudo funcionando antes de criar o seu.

<p align="center">
  <img src="docs/issue.png" alt="Painel de uma issue no tema claro, com descrição, comentários e campos ao lado" width="900">
</p>

## Rodando

Precisa do [Hive](https://github.com/hive-land/hive/releases/latest) (v0.5.4 ou mais novo) e do [Go 1.26+](https://go.dev/dl/).

```sh
hive run main.hive
```

Abra <http://localhost:4747>. O primeiro build baixa o driver do SQLite e leva alguns minutos; os seguintes são rápidos.

| variável  | padrão    | para quê                     |
| --------- | --------- | ---------------------------- |
| `PORT`    | `4747`    | porta do servidor            |
| `FAVO_DB` | `favo.db` | arquivo SQLite com os dados  |

As variáveis podem vir do ambiente ou de um `.env` ao lado do programa.

### Um executável só

```sh
hive build main.hive      # gera main (ou main.exe no Windows)
./main
```

O HTML, o CSS e o JavaScript vão **dentro** do executável (`assets/` é embutido pelo Hive), então dá para copiar só esse arquivo para um servidor.

### Docker

```sh
hive container main.hive
docker build -t favo .
docker run -p 4747:4747 -v favo-data:/data -e FAVO_DB=/data/favo.db favo
```

## Como é feito

```
main.hive          liga tudo: lê a configuração, abre o banco, cria as tabelas e sobe o servidor
src/model.hive     o que é um projeto, uma pessoa, uma issue, e as leis que cada um cumpre
src/store.hive     todo o SQL, em declarações `query` com colunas e tipos checados
src/api.hive       as rotas HTTP: a API JSON em /api e o app para todo o resto
src/seed.hive      o projeto de exemplo de um banco novo
assets/            o app web (HTML, CSS e JavaScript sem build) e os dados do exemplo
```

O servidor é todo em Hive; o navegador recebe HTML, CSS e JavaScript puros, sem framework e sem etapa de build.

### As regras que o compilador garante

Hive tem `law`: uma regra que o compilador **prova para todo valor possível** em cada `hive check`. Se alguém mudar o código de um jeito que quebre uma delas, o projeto para de compilar e a mensagem mostra o contraexemplo. No Favo:

- Toda issue tem título, um tipo, status e prioridade conhecidos, pontos entre 0 e 100 e prazo em formato de data. Os decodificadores de JSON e de SQL aplicam a mesma lei, então um pedido com status `"limbo"` volta como 422 antes de chegar ao banco.
- **Uma issue tem data de conclusão exatamente enquanto está concluída**: chegar em "Concluído" registra a data, continuar lá preserva a data, sair de lá apaga.
- Salvar uma issue sem mudar nada não escreve nada no histórico.
- Arrastar um cartão registra no máximo uma mudança, a de coluna, e nenhuma quando só muda de lugar na mesma coluna.

### API

Todas as respostas são JSON. O cabeçalho `X-Member` diz quem está agindo, para o histórico.

| método   | caminho                         | faz                                               |
| -------- | ------------------------------- | ------------------------------------------------- |
| `GET`    | `/api/bootstrap`                | projetos e equipe                                 |
| `POST`   | `/api/projects`                 | cria projeto (`key`, `name`, `description`, `color`) |
| `PUT`    | `/api/projects/:id`             | edita nome, descrição e cor                        |
| `DELETE` | `/api/projects/:id`             | exclui o projeto e tudo dentro dele               |
| `GET`    | `/api/projects/:id/issues`      | issues do projeto                                 |
| `POST`   | `/api/projects/:id/issues`      | cria issue                                        |
| `GET`    | `/api/issues/:id`               | issue com comentários e histórico                 |
| `PUT`    | `/api/issues/:id`               | salva a issue                                     |
| `DELETE` | `/api/issues/:id`               | exclui a issue                                    |
| `POST`   | `/api/issues/:id/move`          | muda de coluna e reordena (`status`, `order`)     |
| `POST`   | `/api/issues/:id/comments`      | comenta                                           |
| `POST`   | `/api/members`                  | adiciona pessoa                                   |
| `DELETE` | `/api/members/:id`              | remove pessoa (as issues dela ficam sem responsável) |

## Desenvolvendo

```sh
hive check main.hive            # tipos, limites e leis, sem gerar nada
hive test src/model.test.hive   # regras do modelo
hive test api.test.hive         # a API de ponta a ponta, com SQLite em memória
hive analyze main.hive          # custo de cada função
```

`hive agents` gera em `.hivedocs/` a referência da linguagem para quem programa com um agente; o `AGENTS.md` aponta para ela.

## Limites desta versão

- **Não tem login.** Quem abre o Favo escolhe quem é, e isso vale para aquele navegador. Use em rede interna ou atrás de um proxy com autenticação.
- Sem sprints, anexos ou notificações por e-mail.
- O quadro se atualiza a cada 30 segundos e quando você volta para a aba; não é em tempo real.
