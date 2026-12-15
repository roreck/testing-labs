using System.Text.Json.Serialization;

namespace Lab3.ApiTests.Models;

public class BookingDates
{
    [JsonPropertyName("checkin")] public string Checkin { get; set; } = "";
    [JsonPropertyName("checkout")] public string Checkout { get; set; } = "";
}

public class Booking
{
    [JsonPropertyName("firstname")] public string Firstname { get; set; } = "";
    [JsonPropertyName("lastname")] public string Lastname { get; set; } = "";
    [JsonPropertyName("totalprice")] public int Totalprice { get; set; }
    [JsonPropertyName("depositpaid")] public bool Depositpaid { get; set; }
    [JsonPropertyName("bookingdates")] public BookingDates Bookingdates { get; set; } = new();
    [JsonPropertyName("additionalneeds")] public string? Additionalneeds { get; set; }
}

public class CreatedBooking
{
    [JsonPropertyName("bookingid")] public int BookingId { get; set; }
    [JsonPropertyName("booking")] public Booking Booking { get; set; } = new();
}

public class BookingId
{
    [JsonPropertyName("bookingid")] public int Id { get; set; }
}

public class AuthRequest
{
    [JsonPropertyName("username")] public string Username { get; set; } = "";
    [JsonPropertyName("password")] public string Password { get; set; } = "";
}

public class AuthResponse
{
    [JsonPropertyName("token")] public string? Token { get; set; }
    [JsonPropertyName("reason")] public string? Reason { get; set; }
}
