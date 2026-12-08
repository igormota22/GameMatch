# Seed do catálogo

Este diretório guarda o snapshot local do catálogo da FreeToGame, usado para que
a demonstração funcione sem depender de chamadas à API externa.

## Estado atual

O snapshot foi coletado da fonte oficial e está versionado:

| Arquivo | Conteúdo |
|---|---|
| `jogos.json` | 417 jogos de `https://www.freetogame.com/api/games`, enriquecidos com os detalhes de `GET /api/game?id=` |
| `tags.json` | mapa de 30 tags para os identificadores externos dos jogos |
| `metadados.json` | data da coleta, contagens, origem, tags ignoradas, detalhes ignorados e versão de formato |

As tags `third-person` e `zombies` não entram no mapa porque a fonte responde
`500` para elas; a ocorrência fica registrada em `tagsIgnoradas`. Da mesma
forma, jogos cujo detalhe falha mantêm apenas os dados da listagem e têm o
identificador registrado em `detalhesIgnorados`.

### Tradução das descrições

Desde 2026-11-18 as `short_description` de `jogos.json` estão traduzidas para
**PT-BR** (change `recomendacoes-descoberta`), porque a `descricao` do banco —
exibida na interface e nos cards de recomendação — vem deste arquivo. A
tradução preserva ids, ordem e todos os demais campos, que seguem o formato
original da fonte; `metadados.json` continua registrando a data da coleta. A
`description` completa, coletada do endpoint de detalhe, permanece no idioma da
fonte.

Atenção: uma nova `coletar` substitui o snapshot pelo conteúdo da fonte e
descarta a tradução. Após qualquer coleta, as descrições devem ser traduzidas
de novo antes do `sync`.

## Esquemas

### `jogos.json`

Array com os objetos exatamente como retornados pela API (snake_case), um por
jogo:

```json
[
  {
    "id": 540,
    "title": "Overwatch",
    "thumbnail": "https://www.freetogame.com/g/540/thumbnail.jpg",
    "short_description": "Descrição curta do jogo.",
    "description": "Sinopse completa do jogo.",
    "status": "Live",
    "screenshots": [
      { "id": 1334, "image": "https://www.freetogame.com/g/540/overwatch-2-1.jpg" }
    ],
    "minimum_system_requirements": {
      "os": "Windows 10 64-bit",
      "processor": "Intel Core i3",
      "memory": "6 GB RAM",
      "graphics": "NVIDIA GeForce GTX 600 series",
      "storage": "50 GB"
    },
    "game_url": "https://www.freetogame.com/open/overwatch",
    "genre": "Shooter",
    "platform": "PC (Windows)",
    "publisher": "Blizzard Entertainment",
    "developer": "Blizzard Entertainment",
    "release_date": "2016-05-24",
    "freetogame_profile_url": "https://www.freetogame.com/overwatch"
  }
]
```

O `id` é o identificador externo e é único. `genre` e `platform` vêm como
strings únicas. Desde a versão de formato 2, `description`, `screenshots`,
`minimum_system_requirements`, `publisher` e `release_date` também são
sincronizados com o banco e exibidos nos detalhes do jogo; `status` permanece
apenas no snapshot. Os campos de detalhe são opcionais e ficam vazios quando a
coleta do jogo falha.

### `tags.json`

Mapa de tag para os identificadores externos dos jogos que a possuem:

```json
{
  "tags": {
    "action": [1, 2, 3],
    "moba": [2, 7]
  }
}
```

As tags são reconstruídas com uma chamada por tag candidata
(`https://www.freetogame.com/api/filter?tag=<tag>`), porque o payload de jogo não
traz as tags. A lista de tags candidatas fica em
`api/src/GameMatch.Seed/Coleta/OpcoesColeta.cs` e pode ser ajustada em
`Coleta:TagsCandidatas` na configuração do CLI.

### `metadados.json`

```json
{
  "coletadoEm": "2026-12-08T07:18:43.9978311+00:00",
  "totalJogos": 417,
  "totalTags": 30,
  "tagsIgnoradas": ["third-person", "zombies"],
  "detalhesIgnorados": [5, 641],
  "origem": "https://www.freetogame.com/api/",
  "versaoFormato": 2
}
```

A sincronização grava `coletadoEm` em `SincronizadoEm` e recusa snapshots com
`versaoFormato` diferente de `2`, contagens divergentes dos arquivos ou
identificador duplicado. Um snapshot v1 precisa ser recolhido com `coletar`
antes do `sync`.

## Procedimento de atualização

Na raiz do repositório, com acesso à internet:

```powershell
dotnet run --project api/src/GameMatch.Seed -- coletar
```

A coleta consulta a listagem e, depois, os detalhes de cada jogo com uma única
tentativa por identificador; falhas individuais são registradas em
`detalhesIgnorados` e não interrompem a coleta. Os três arquivos são gravados de
forma atômica (temporário + troca) e só substituem o snapshot anterior se a
fonte responder. Depois, com o PostgreSQL no ar e a string de conexão
configurada:

```powershell
$env:ConnectionStrings__GameMatch = "Host=localhost;Port=5432;Database=gamematch;Username=gamematch;Password=gamematch-dev"
dotnet run --project api/src/GameMatch.Seed -- sync
```

O `sync` valida o snapshot inteiro antes de abrir a transação, faz upsert por
`id` externo e substitui as características de cada jogo. Jogos que saem da
fonte não são removidos pelo `sync`; a limpeza é manual e está descrita em
[`docs/ambiente.md`](../docs/ambiente.md).

## Regras

- Os arquivos são somente leitura para a aplicação: o banco é populado a partir
  deles, não o contrário. A API e a interface web nunca escrevem aqui.
- Toda alteração no snapshot deve registrar a data de coleta em
  `metadados.json`.
- Nenhum dado sensível ou credencial entra neste diretório.
- A origem dos dados é a FreeToGame (https://www.freetogame.com); a atribuição
  é exibida no rodapé da aplicação web.
