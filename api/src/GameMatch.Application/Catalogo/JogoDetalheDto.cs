namespace GameMatch.Application.Catalogo;

/// <summary>
/// Dados completos de um jogo, incluindo as características, os detalhes
/// vindos do snapshot e a URL da fonte.
/// </summary>
public sealed record JogoDetalheDto(
    int Id,
    string Titulo,
    string Descricao,
    string Thumbnail,
    string Desenvolvedor,
    string UrlFonte,
    IReadOnlyList<string> Generos,
    IReadOnlyList<string> Plataformas,
    IReadOnlyList<string> Tags,
    string? DescricaoCompleta,
    string? Publicadora,
    string? DataLancamento,
    IReadOnlyList<string> Screenshots,
    RequisitosMinimosDto? RequisitosMinimos);

/// <summary>
/// Requisitos mínimos de sistema exibidos na página de detalhes.
/// </summary>
public sealed record RequisitosMinimosDto(
    string? Os,
    string? Processador,
    string? Memoria,
    string? PlacaVideo,
    string? Armazenamento);
