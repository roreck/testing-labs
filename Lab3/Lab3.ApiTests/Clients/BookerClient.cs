using Lab3.ApiTests.Models;
using RestSharp;

namespace Lab3.ApiTests.Clients;

/// <summary>
/// Обгортка RestSharp над API http://restful-booker.herokuapp.com
/// </summary>
public class BookerClient : IDisposable
{
    public const string BaseUrl = "https://restful-booker.herokuapp.com";
    private readonly RestClient _client;

    public BookerClient()
    {
        _client = new RestClient(new RestClientOptions(BaseUrl)
        {
            Timeout = TimeSpan.FromSeconds(30),
            ThrowOnAnyError = false
        });
    }

    public Task<RestResponse> PingAsync() =>
        _client.ExecuteAsync(new RestRequest("/ping", Method.Get));

    public Task<RestResponse<AuthResponse>> AuthAsync(string username, string password)
    {
        var req = new RestRequest("/auth", Method.Post)
            .AddJsonBody(new AuthRequest { Username = username, Password = password });
        return _client.ExecuteAsync<AuthResponse>(req);
    }

    public Task<RestResponse<CreatedBooking>> CreateAsync(Booking booking)
    {
        var req = new RestRequest("/booking", Method.Post)
            .AddHeader("Accept", "application/json")
            .AddJsonBody(booking);
        return _client.ExecuteAsync<CreatedBooking>(req);
    }

    public Task<RestResponse<Booking>> GetAsync(int id)
    {
        var req = new RestRequest($"/booking/{id}", Method.Get)
            .AddHeader("Accept", "application/json");
        return _client.ExecuteAsync<Booking>(req);
    }

    public Task<RestResponse<List<BookingId>>> GetIdsAsync(string? firstname = null, string? lastname = null)
    {
        var req = new RestRequest("/booking", Method.Get);
        if (firstname != null) req.AddQueryParameter("firstname", firstname);
        if (lastname != null) req.AddQueryParameter("lastname", lastname);
        return _client.ExecuteAsync<List<BookingId>>(req);
    }

    public Task<RestResponse<Booking>> UpdateAsync(int id, Booking booking, string? token)
    {
        var req = new RestRequest($"/booking/{id}", Method.Put)
            .AddHeader("Accept", "application/json")
            .AddJsonBody(booking);
        if (token != null) req.AddHeader("Cookie", $"token={token}");
        return _client.ExecuteAsync<Booking>(req);
    }

    public Task<RestResponse<Booking>> PartialUpdateAsync(int id, object patch, string? token)
    {
        var req = new RestRequest($"/booking/{id}", Method.Patch)
            .AddHeader("Accept", "application/json")
            .AddJsonBody(patch);
        if (token != null) req.AddHeader("Cookie", $"token={token}");
        return _client.ExecuteAsync<Booking>(req);
    }

    public Task<RestResponse> DeleteAsync(int id, string? token)
    {
        var req = new RestRequest($"/booking/{id}", Method.Delete);
        if (token != null) req.AddHeader("Cookie", $"token={token}");
        return _client.ExecuteAsync(req);
    }

    public void Dispose() => _client.Dispose();
}
