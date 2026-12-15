using Lab3.ApiTests.Models;
using RestSharp;

namespace Lab3.ApiTests.Clients;

/// <summary>
/// Обгортка RestSharp над JSONPlaceholder — категорія "Development / Test Data"
/// зі списку https://github.com/public-api-lists/public-api-lists
/// </summary>
public class JsonPlaceholderClient : IDisposable
{
    public const string BaseUrl = "https://jsonplaceholder.typicode.com";
    private readonly RestClient _client;

    public JsonPlaceholderClient()
    {
        _client = new RestClient(new RestClientOptions(BaseUrl) { Timeout = TimeSpan.FromSeconds(30) });
    }

    public Task<RestResponse<List<Post>>> GetPostsAsync(int? userId = null)
    {
        var req = new RestRequest("/posts");
        if (userId != null) req.AddQueryParameter("userId", userId.Value.ToString());
        return _client.ExecuteAsync<List<Post>>(req);
    }

    public Task<RestResponse<Post>> GetPostAsync(int id) =>
        _client.ExecuteAsync<Post>(new RestRequest($"/posts/{id}"));

    public Task<RestResponse<List<Comment>>> GetCommentsAsync(int postId) =>
        _client.ExecuteAsync<List<Comment>>(new RestRequest($"/posts/{postId}/comments"));

    public Task<RestResponse<User>> GetUserAsync(int id) =>
        _client.ExecuteAsync<User>(new RestRequest($"/users/{id}"));

    public Task<RestResponse<Post>> CreatePostAsync(Post post) =>
        _client.ExecuteAsync<Post>(new RestRequest("/posts", Method.Post).AddJsonBody(post));

    public Task<RestResponse<Post>> UpdatePostAsync(int id, Post post) =>
        _client.ExecuteAsync<Post>(new RestRequest($"/posts/{id}", Method.Put).AddJsonBody(post));

    public Task<RestResponse<Post>> PatchPostAsync(int id, object patch) =>
        _client.ExecuteAsync<Post>(new RestRequest($"/posts/{id}", Method.Patch).AddJsonBody(patch));

    public Task<RestResponse> DeletePostAsync(int id) =>
        _client.ExecuteAsync(new RestRequest($"/posts/{id}", Method.Delete));

    public void Dispose() => _client.Dispose();
}
