# Spec Delta

## ADDED Requirements

### Requirement: Coletar os detalhes dos jogos no snapshot

A coleta do snapshot DEVE (MUST) enriquecer cada jogo com os dados de detalhe
oferecidos pela fonte — sinopse completa, imagens, publicadora, data de
lançamento e requisitos mínimos — mantendo a aplicação alheia à rede e
tolerando falhas por jogo. Rastreia RF-07, RF-20, CA-25 e DT-20.

#### Scenario: Coleta com detalhes disponíveis

- **WHEN** o operador executa a coleta com a fonte respondendo
- **THEN** cada jogo do snapshot é gravado com os dados de detalhe e os metadados registram a versão de formato atual

#### Scenario: Falha no detalhe de um jogo

- **WHEN** a consulta de detalhe de um jogo falha ou é rejeitada pela fonte
- **THEN** o jogo é gravado apenas com os dados da listagem, a ocorrência é registrada nos metadados e a coleta prossegue

#### Scenario: Detalhe sem imagens ou requisitos

- **WHEN** a fonte retorna um jogo sem imagens ou sem requisitos mínimos
- **THEN** o jogo é gravado com a lista de imagens e os requisitos vazios, sem invalidar o snapshot

### Requirement: Exibir a página de detalhes do jogo na interface

A rota autenticada `/catalogo/{id}` DEVE (MUST) apresentar a página de
detalhes com sinopse, data de lançamento, galeria de imagens, gêneros,
plataformas, tags, desenvolvedora, publicadora, requisitos mínimos, ação de
favoritar, link para a página FreeToGame e link externo de trailer, mantendo a
atribuição à fonte visível. Rastreia RF-16, RF-20, CA-24 e RNF-03.

#### Scenario: Jogo existente

- **WHEN** o usuário autenticado abre a rota com o identificador de um jogo do catálogo
- **THEN** a tela exibe os dados completos do jogo, a galeria navegável e os links da fonte e do trailer abrindo em nova aba

#### Scenario: Jogo inexistente

- **WHEN** a rota informa um identificador que não pertence ao catálogo
- **THEN** a tela exibe mensagem de jogo não encontrado com ação para voltar ao catálogo

#### Scenario: Falha da API

- **WHEN** a consulta dos detalhes falha
- **THEN** a tela exibe mensagem de erro em português com opção de tentar novamente, mantendo a navegação do aplicativo

#### Scenario: Acesso pelo card do catálogo

- **WHEN** o usuário aciona a imagem ou o título de um card no catálogo
- **THEN** a navegação leva à página de detalhes do jogo e o botão de favorito do card permanece acionável de forma independente

#### Scenario: Trailer ausente na fonte

- **WHEN** a página exibe o link de trailer
- **THEN** o link abre a busca do título do jogo em nova aba com rótulo acessível, sem player embutido

#### Scenario: Detalhes parciais

- **WHEN** o jogo não possui imagens ou requisitos mínimos no snapshot
- **THEN** a página exibe os campos disponíveis e omite as seções vazias, sem quebras de layout

#### Scenario: Acessibilidade dos detalhes

- **WHEN** o usuário navega pela página de detalhes apenas com teclado
- **THEN** galeria, links e ação de favorito são acionáveis por teclado, com rótulos acessíveis e foco visível

## MODIFIED Requirements

### Requirement: Consultar o detalhe de um jogo

Usuário autenticado DEVE (MUST) consultar os dados completos de um jogo do
catálogo, incluindo sinopse completa, imagens, publicadora, data de lançamento,
requisitos mínimos quando disponíveis, características e a URL da fonte
FreeToGame, recebendo 404 quando o jogo não existir. Rastreia RF-07 e RF-20.

#### Scenario: Jogo existente

- **WHEN** o usuário consulta o identificador de um jogo do catálogo
- **THEN** recebe título, sinopse, imagens, publicadora, desenvolvedor, data de lançamento, requisitos mínimos, URL da fonte, gêneros, plataformas e tags

#### Scenario: Jogo inexistente

- **WHEN** o usuário consulta um identificador que não pertence ao catálogo
- **THEN** o sistema responde 404 com ProblemDetails

#### Scenario: Identificador inválido

- **WHEN** o usuário consulta `/catalogo/` com um identificador não numérico
- **THEN** o sistema responde 404 com ProblemDetails

#### Scenario: Detalhes não sincronizados

- **WHEN** o jogo foi sincronizado antes da coleta de detalhes
- **THEN** a resposta é 200 com os campos de detalhe vazios e os demais dados preenchidos
