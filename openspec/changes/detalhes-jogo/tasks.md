# Tasks

## 1. Snapshot e coleta (F4.5 — DT-20)

- [x] 1.1 Estender `JogoDaApi` e `MetadadosSnapshot` com os campos de detalhe e passar `versaoFormato` para `2`, gravando `detalhesIgnorados` nos metadados — verificação: testes unitários de leitura/escritura do snapshot verdes (`dotnet test` no projeto `GameMatch.UnitTests`).
- [x] 1.2 Implementar a coleta de detalhes (`GET /api/game?id=` por jogo, uma tentativa por jogo, falha registrada sem interromper a coleta) no `ColetorSnapshot` — verificação: teste unitário com `HttpMessageHandler` falso cobrindo sucesso, falha em um jogo e jogo sem imagens/requisitos.
- [x] 1.3 Atualizar `LeitorSnapshot` para ler e validar o snapshot v2 (novos campos opcionais, rejeição de outras versões de formato) — verificação: teste unitário confirma que a fixture v2 é lida e que um snapshot v1 é rejeitado com mensagem indicando a versão.
- [x] 1.4 Recolher o snapshot real com `dotnet run --project api/src/GameMatch.Seed -- coletar` — verificação: `seed/jogos.json` contém os detalhes dos 416 jogos e `seed/metadados.json` traz `versaoFormato: 2` (comando executado e arquivos conferidos).

## 2. Domínio e persistência (F4.5)

- [x] 2.1 Adicionar as colunas nullable em `Jogo` (`DescricaoCompleta`, `Publicadora`, `DataLancamento`, `Screenshots`, `RequisitosMinimos`) com migration EF aditiva — verificação: migration gerada (`dotnet ef migrations add`), `dotnet build api/GameMatch.sln` sem erros e `dotnet test` verde.
- [x] 2.2 Gravar os novos campos no `SincronizadorCatalogo` (criar e atualizar por `IdExterno`) — verificação: teste de integração com fixture v2 confirma upsert idempotente e persistência dos campos novos.

## 3. Contrato da API (F4.5)

- [x] 3.1 Ampliar `JogoDetalheDto` e o `ServicoCatalogo` com sinopse completa, imagens, publicadora, data de lançamento e requisitos mínimos — verificação: teste de integração de `GET /catalogo/{id}` cobre jogo completo, jogo sincronizado sem detalhes (campos vazios) e 404.

## 4. Interface web (F4.5)

- [x] 4.1 Adicionar `obterDetalhe(id)` ao `CatalogoService` consumindo `/api/catalogo/{id}` — verificação: teste do serviço (vitest) cobre sucesso e erro.
- [x] 4.2 Criar a rota `catalogo/:id` (guard autenticado, carregamento lazy) e o componente de detalhes com sinopse, data de lançamento, galeria de imagens, gêneros/plataformas/tags, desenvolvedora, publicadora, requisitos mínimos, links FreeToGame e trailer e ação de favoritar — verificação: testes do componente cobrem dados completos, detalhes parciais (seções vazias omitidas) e alternância de favorito.
- [x] 4.3 Tratar os estados da página: carregando, jogo não encontrado com ação de voltar ao catálogo e falha da API com "Tentar novamente" — verificação: testes dos três estados verdes.
- [x] 4.4 Fazer os cards do catálogo navegarem para os detalhes (âncoras na imagem e no título, botão de favorito fora da âncora) — verificação: teste do componente catálogo confirma o `routerLink` e que a ação de favorito permanece independente.
- [x] 4.5 Conferir acessibilidade e textos da página de detalhes (rótulos acessíveis, foco visível, galeria por teclado, PT-BR) — verificação: revisão manual do fluxo por teclado e asserções de rótulos nos testes do componente.

## 5. Documentação e verificação final

- [x] 5.1 Atualizar `docs/ambiente.md` e `seed/README.md` com o snapshot v2 e o procedimento de coleta de detalhes — verificação: comandos documentados executados conforme escritos.
- [x] 5.2 Executar as suítes completas — verificação: `dotnet test api/GameMatch.sln` e `npm test -- --watch=false` verdes (TC-09 e CA-20).
- [x] 5.3 Validar manualmente CA-24 e CA-25 no ambiente local (rota a partir do card e por link direto, galeria, links externos, jogo inexistente e falha de um jogo na coleta) — verificação: checklist CA-24/25 aprovado na revisão.

## Workflow follow-up

- Revisar e aprovar as especificações desta change antes de iniciar a implementação.
- Abrir PR da feature branch para `main` com o template `.github/pull_request_template.md`, relacionando RF-20/CA-24/CA-25 (PRD) e DT-20/TC-09 (TDD).
- Arquivar a change após o merge (`openspec archive detalhes-jogo`).
