using System.Text.Json.Serialization;

namespace GameMatch.Seed.Coleta;

/// <summary>
/// Registro de jogo como retornado pela API da FreeToGame. Os nomes são
/// preservados em snake_case no snapshot.
/// </summary>
public sealed class JogoDaApi
{
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [JsonPropertyName("title")]
    public string? Title { get; set; }

    [JsonPropertyName("thumbnail")]
    public string? Thumbnail { get; set; }

    [JsonPropertyName("short_description")]
    public string? ShortDescription { get; set; }

    [JsonPropertyName("description")]
    public string? Description { get; set; }

    [JsonPropertyName("status")]
    public string? Status { get; set; }

    [JsonPropertyName("screenshots")]
    public List<ImagemDaApi>? Screenshots { get; set; }

    [JsonPropertyName("minimum_system_requirements")]
    public RequisitosMinimosDaApi? MinimumSystemRequirements { get; set; }

    [JsonPropertyName("game_url")]
    public string? GameUrl { get; set; }

    [JsonPropertyName("genre")]
    public string? Genre { get; set; }

    [JsonPropertyName("platform")]
    public string? Platform { get; set; }

    [JsonPropertyName("publisher")]
    public string? Publisher { get; set; }

    [JsonPropertyName("developer")]
    public string? Developer { get; set; }

    [JsonPropertyName("release_date")]
    public string? ReleaseDate { get; set; }

    [JsonPropertyName("freetogame_profile_url")]
    public string? FreeToGameProfileUrl { get; set; }
}

/// <summary>
/// Imagem de detalhe do jogo, exposta pela fonte no endpoint de detalhe.
/// </summary>
public sealed class ImagemDaApi
{
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [JsonPropertyName("image")]
    public string? Image { get; set; }
}

/// <summary>
/// Requisitos mínimos de sistema informados pela fonte (podem estar ausentes).
/// </summary>
public sealed class RequisitosMinimosDaApi
{
    [JsonPropertyName("os")]
    public string? Os { get; set; }

    [JsonPropertyName("processor")]
    public string? Processor { get; set; }

    [JsonPropertyName("memory")]
    public string? Memory { get; set; }

    [JsonPropertyName("graphics")]
    public string? Graphics { get; set; }

    [JsonPropertyName("storage")]
    public string? Storage { get; set; }
}
