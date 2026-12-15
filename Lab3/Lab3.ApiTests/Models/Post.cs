using System.Text.Json.Serialization;

namespace Lab3.ApiTests.Models;

// Моделі для JSONPlaceholder (https://jsonplaceholder.typicode.com)
public class Post
{
    [JsonPropertyName("userId")] public int UserId { get; set; }
    [JsonPropertyName("id")] public int Id { get; set; }
    [JsonPropertyName("title")] public string Title { get; set; } = "";
    [JsonPropertyName("body")] public string Body { get; set; } = "";
}

public class Comment
{
    [JsonPropertyName("postId")] public int PostId { get; set; }
    [JsonPropertyName("id")] public int Id { get; set; }
    [JsonPropertyName("name")] public string Name { get; set; } = "";
    [JsonPropertyName("email")] public string Email { get; set; } = "";
    [JsonPropertyName("body")] public string Body { get; set; } = "";
}

public class User
{
    [JsonPropertyName("id")] public int Id { get; set; }
    [JsonPropertyName("name")] public string Name { get; set; } = "";
    [JsonPropertyName("username")] public string Username { get; set; } = "";
    [JsonPropertyName("email")] public string Email { get; set; } = "";
}
