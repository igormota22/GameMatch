# Design

## Context

- O snapshot atual (`seed/jogos.json`) é o payload da listagem da FreeToGame
  (`versaoFormato: 1`); `LeitorSnapshot` rejeita versões diferentes da atual.
  Campos de detalhe (sinopse completa, imagens, requisitos mínimos) não estão
  nele. Fato verificado em 2026-12-08: o endpoint `GET /api/game?id=` da
  fonte devolve `description`, `screenshots[]`, `minimum_system_requirements`,
  `status`, `publisher` e `release_date` além dos campos da listagem.
- `Jogo` guarda título, resumo (`Descricao`), thumbnail, desenvolvedor e URL da
  fonte; `JogoDetalheDto` devolve esses campos mais gêneros, plataformas e
  tags. Não existe rota de detalhes no Angular; os cards do catálogo não
  navegam (ver `proposal.md` - Why).
- Restrições globais: modo offline da aplicação (DT-11), rotas em português
  sem versionamento (DT-05), identidade visual da locadora (DT-19), PT-BR na
  interface.

## Goals / Non-Goals

**Goals:**

- Dados de detalhe disponíveis offline após `coletar` + `sync`, com falhas
  individuais toleradas.
- Contrato `GET /catalogo/{id}` e página `/catalogo/:id` consistentes entre si
  e com o snapshot ampliado.
- Navegação do card para os detalhes sem quebrar a ação de favoritar.

**Non-Goals:**

- Player de trailer embutido ou chamada em tempo real à FreeToGame na
  aplicação (regra global: snapshot local).
- Botão de avaliação na página de detalhes (favoritar sim, jornada J-6;
  avaliação continua nos cards/listas e pode vir em change posterior).
- Alterar listagem, filtros, recomendações ou o modelo de características.

## Decisions

1. **Enriquecimento na coleta, não na aplicação.** O `ColetorSnapshot` passa a
   consultar `GET /api/game?id=<id>` por jogo após a listagem, gravando os
   campos novos no mesmo `jogos.json`. *Alternativas descartadas:* coletar sob
   demanda na API (viola o modo offline); scraping da página HTML (frágil,
   fora dos termos). Falha por jogo: uma tentativa, mantém os dados da
   listagem e registra a ocorrência em `metadados.json`
   (`detalhesIgnorados`), sem interromper a coleta.

2. **Versão de formato 2.** `MetadadosSnapshot.VersaoFormatoAtual` passa a
   `2`; o leitor continua rejeitando versões diferentes (comportamento já
   existente). *Consequência:* o snapshot v1 versionado deixa de ser válido —
   esta change precisa recolher o snapshot (`coletar`) antes do `sync`, com o
   registro em `docs/ambiente.md`. *Rollback:* reverter o código e o snapshot
   anterior pelo git (ambiente local/demonstração, sem produção).

3. **Novas colunas em `Jogo` (migration aditiva e nullable).**
   - `DescricaoCompleta` (`text`): sinopse completa; `Descricao` continua sendo
     o resumo usado nos cards.
   - `Publicadora` (`text`) e `DataLancamento` (`date` nullable).
   - `Screenshots` (`text[]` do Npgsql): lista ordenada de URLs. *Alternativas
     descartadas:* tabela `JogoScreenshot` (sem benefício para filtro/listagem)
     e JSONB (perde inspeção direta no banco).
   - `RequisitosMinimos` (`text` JSON nullable): objeto de exibição apenas —
     nenhum filtro ou recomendação depende dele; serializar como texto evita
     tabela extra sem perder a estrutura `{ os, processador, memoria,
     placaVideo, armazenamento }`.

4. **Contrato do detalhe.** `JogoDetalheDto` ganha `descricaoCompleta`,
   `publicadora`, `dataLancamento` (ISO `yyyy-MM-dd` ou `null`), `screenshots`
   (`string[]`) e `requisitosMinimos` (objeto opcional ou `null`). Campos
   ausentes chegam como `null`/vazio (cenário "Detalhes não sincronizados");
   a UI omite as seções vazias.

5. **Rota dedicada com rota aninhada no mesmo feature folder.** Nova rota
   `catalogo/:id` em `app.routes.ts`, com `autenticadoGuard`, carregando
   `features/catalogo/detalhe-jogo` lazy; `CatalogoService.obterDetalhe(id)`
   consome `/api/catalogo/{id}`. *Alternativa descartada:* dialog sobre a
   listagem (sem URL compartilhável, histórico do navegador quebrado — decisão
   do solicitante: rota).

6. **Card: âncora na imagem e no título, favorito como botão separado.** A
   imagem e o título do card passam a ser âncoras (`routerLink` para
   `/catalogo/{id}`) com foco visível; o botão de favorito permanece `<button>`
   fora da âncora para não gerar HTML inválido (âncora contendo botão) nem
   dupla ativação.

7. **Trailer como link externo.** URL montada
   `https://www.youtube.com/results?search_query=<título + desenvolvedor>`
   (encoded), sempre exibida, `target="_blank" rel="noopener noreferrer"` com
   rótulo acessível. *Alternativa descartada:* ocultar quando a fonte não
   fornece (a fonte nunca fornece; o solicitante escolheu o link externo).

8. **Galeria sem carrossel automático.** Imagem principal + miniaturas como
   botões que trocam a imagem principal, preservando a ordem do snapshot e a
   navegação por teclado; `alt` descritivo (`Capa de <título>` /
   `Imagem N de <título>`).

## Risks / Trade-offs

- [416 chamadas de detalhe por coleta] → CLI com timeout por chamada, uma
  tentativa e resumo de `detalhesIgnorados`; coleta é manual (DT-11) e não
  afeta a aplicação em execução.
- [Bump de versão invalida o snapshot v1 versionado] → recolher o snapshot na
  mesma change e documentar em `docs/ambiente.md`; falha de versão já aborta
  o `sync` com mensagem clara, sem tocar no banco.
- [Imagens hospedadas na FreeToGame podem quebrar (hotlink)] → `alt`
  descritivo e seções omitidas quando a lista é vazia; proxy de imagens fica
  fora do escopo.
- [Mais dados no contrato podem vazar para a listagem] → `JogoResumoDto`
  permanece inalterado; só o detalhe é ampliado.

## Migration Plan

1. Migration EF aditiva (colunas nullable) — sem perda de dados; rollback =
   reverter a migration antes de aplicada.
2. Executar `coletar` (snapshot v2) e `sync` no ambiente local.
3. Verificar suítes (`dotnet test`, `npm test`) e CA-24/CA-25 manualmente.
