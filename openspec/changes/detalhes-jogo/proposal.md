# Proposal

## Why

O catálogo exibe apenas cards resumidos (capa, título, gêneros, plataforma e
desenvolvedor), então o jogador não consegue avaliar um jogo antes de
favoritá-lo ou avaliá-lo — e os dados de detalhe da FreeToGame (sinopse
completa, imagens, data de lançamento, requisitos mínimos) não existem hoje no
snapshot, nem no contrato de `GET /catalogo/{id}`, nem na interface. Esta é a
próxima funcionalidade do roadmap, anterior ao histórico (PRD §5.2).

Decisões do solicitante (registradas nesta change): a página de detalhes será
uma **rota dedicada** `/catalogo/:id`; o **trailer** será um **link externo**
para busca no YouTube em nova aba (a FreeToGame não fornece trailer); e os
dados extras serão obtidos **estendendo o snapshot**, preservando o modo
offline do projeto (DT-11/DT-20).

## What Changes

- Enriquecer a coleta do snapshot com os dados de detalhe expostos pela
  FreeToGame (sinopse completa, imagens, publicadora, data de lançamento,
  requisitos mínimos), com falhas individuais toleradas e nova versão de
  formato do snapshot (`versaoFormato: 2`).
- Ampliar a entidade `Jogo` (migration EF), o `JogoDetalheDto` e
  `GET /catalogo/{id}` com os novos campos.
- Nova rota autenticada `/catalogo/:id` com página de detalhes: sinopse, data
  de lançamento, galeria de imagens, gêneros/plataformas/tags, desenvolvedora,
  publicadora, requisitos mínimos, link para a página FreeToGame, link externo
  de trailer e ação de favoritar (jornada J-6).
- Cards do catálogo passam a navegar para a página de detalhes.
- Atualizações de rastreabilidade nos documentos vivos: `docs/prd.md`
  (RF-20, RB-17, CA-24/CA-25, jornada J-3) e `docs/tdd.md` (DT-20, fase F4.5
  no roadmap).

## Capabilities

### New Capabilities

(nenhuma)

### Modified Capabilities

- `catalogo`: coleta dos dados de detalhe no snapshot, contrato
  `GET /catalogo/{id}` ampliado e exibição da página de detalhes do jogo na
  interface (acesso a partir do card).

## Impact

- **Snapshot/coleta:** `seed/` (regerado), `api/src/GameMatch.Seed`
  (`ColetorSnapshot`, `JogoDaApi`, `LeitorSnapshot`, `EscritorSnapshot`,
  `MetadadosSnapshot`, `SincronizadorCatalogo`).
- **Domínio/persistência:** `GameMatch.Domain/Entidades/Jogo.cs`,
  `JogoConfiguration`, nova migration EF.
- **Contrato de API:** `JogoDetalheDto`, `ServicoCatalogo`,
  `CatalogoController` (`GET /catalogo/{id}`).
- **Frontend:** `core/servicos/catalogo.service.ts`,
  `features/catalogo` (cards + nova página de detalhes), `app.routes.ts`.
- **Documentação:** `docs/prd.md`, `docs/tdd.md`, `docs/ambiente.md`,
  `seed/README.md`.
- **Testes:** suítes xUnit (unit/integração) e vitest (Angular) — sem mudança
  de dependências externas; nenhuma chamada em tempo real à FreeToGame na
  aplicação (apenas no CLI de coleta).
