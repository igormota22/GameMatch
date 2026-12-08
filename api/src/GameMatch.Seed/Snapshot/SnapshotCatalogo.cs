using System.Text.Json.Serialization;

namespace GameMatch.Seed.Snapshot;

/// <summary>
/// Jogo do snapshot já validado e pronto para a sincronização.
/// </summary>
public sealed record JogoSnapshot(
    int Id,
    string IdExterno,
    string Titulo,
    string Descricao,
    string Thumbnail,
    string Desenvolvedor,
    string UrlFonte,
    string Genero,
    string Plataforma,
    string? DescricaoCompleta,
    string? Publicadora,
    DateOnly? DataLancamento,
    IReadOnlyList<string> Screenshots,
    RequisitosMinimosSnapshot? RequisitosMinimos);

/// <summary>
/// Requisitos mínimos de sistema de um jogo, serializados como texto no banco
/// com os nomes em português usados na interface.
/// </summary>
public sealed record RequisitosMinimosSnapshot(
    [property: JsonPropertyName("os")] string? Os,
    [property: JsonPropertyName("processador")] string? Processador,
    [property: JsonPropertyName("memoria")] string? Memoria,
    [property: JsonPropertyName("placaVideo")] string? PlacaVideo,
    [property: JsonPropertyName("armazenamento")] string? Armazenamento);

/// <summary>
/// Snapshot validado do catálogo.
/// </summary>
public sealed record SnapshotCatalogo(
    IReadOnlyList<JogoSnapshot> Jogos,
    IReadOnlyDictionary<string, IReadOnlyList<string>> Tags,
    MetadadosSnapshot Metadados);

/// <summary>
/// Indica que o snapshot está ausente ou não respeita o formato esperado. Nesse
/// caso a sincronização não altera o banco.
/// </summary>
public sealed class FormatoSnapshotInvalidoException(string mensagem)
    : Exception(mensagem);
