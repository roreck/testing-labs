using System.Net;
using FluentAssertions;
using Lab3.ApiTests.Clients;
using Lab3.ApiTests.Models;
using RestSharp;
using TechTalk.SpecFlow;

namespace Lab3.ApiTests.StepDefinitions;

[Binding]
public class BookingSteps : IDisposable
{
    private readonly BookerClient _api = new();
    private RestResponse? _response;
    private string? _token;
    private int _bookingId;
    private Booking? _sentBooking;
    private Booking? _returnedBooking;
    private List<BookingId>? _ids;
    private AuthResponse? _auth;

    private static Booking NewBooking(string first, string last) => new()
    {
        Firstname = first,
        Lastname = last,
        Totalprice = 100,
        Depositpaid = true,
        Bookingdates = new BookingDates { Checkin = "2026-12-20", Checkout = "2026-12-22" },
        Additionalneeds = "Breakfast"
    };

    [Given(@"^the Restful Booker API is available$")]
    public async Task GivenApiAvailable()
    {
        var ping = await _api.PingAsync();
        ping.StatusCode.Should().Be(HttpStatusCode.Created, "API must be up before running scenarios");
    }

    [Given(@"^a booking exists for ""([^""]*)"" ""([^""]*)""$")]
    public async Task GivenBookingExists(string first, string last)
    {
        _sentBooking = NewBooking(first, last);
        var r = await _api.CreateAsync(_sentBooking);
        r.StatusCode.Should().Be(HttpStatusCode.OK);
        _bookingId = r.Data!.BookingId;
    }

    [Given(@"^I am authenticated as ""([^""]*)"" with password ""([^""]*)""$")]
    public async Task GivenAuthenticated(string user, string pass)
    {
        var r = await _api.AuthAsync(user, pass);
        _token = r.Data?.Token;
        _token.Should().NotBeNullOrEmpty();
    }

    [When(@"^I send a ping request$")]
    public async Task WhenPing() => _response = await _api.PingAsync();

    [When(@"^I request a token with username ""([^""]*)"" and password ""([^""]*)""$")]
    public async Task WhenRequestToken(string user, string pass)
    {
        var r = await _api.AuthAsync(user, pass);
        _response = r;
        _auth = r.Data;
    }

    [When(@"^I create a booking with the following data$")]
    public async Task WhenCreateBooking(Table table)
    {
        var row = table.Rows[0];
        _sentBooking = new Booking
        {
            Firstname = row["firstname"],
            Lastname = row["lastname"],
            Totalprice = int.Parse(row["totalprice"]),
            Depositpaid = bool.Parse(row["depositpaid"]),
            Bookingdates = new BookingDates { Checkin = row["checkin"], Checkout = row["checkout"] },
            Additionalneeds = row["additionalneeds"]
        };
        var r = await _api.CreateAsync(_sentBooking);
        _response = r;
        _bookingId = r.Data?.BookingId ?? 0;
        _returnedBooking = r.Data?.Booking;
    }

    [When(@"^I get the booking by its id$")]
    public Task WhenGetById() => WhenGetBookingWithId(_bookingId);

    [When(@"^I get the booking with id (-?[0-9]+)$")]
    public async Task WhenGetBookingWithId(int id)
    {
        var r = await _api.GetAsync(id);
        _response = r;
        _returnedBooking = r.IsSuccessful ? r.Data : null;
    }

    [When(@"^I get booking ids filtered by firstname ""([^""]*)"" and lastname ""([^""]*)""$")]
    public async Task WhenFilterIds(string first, string last)
    {
        var r = await _api.GetIdsAsync(first, last);
        _response = r;
        _ids = r.Data;
    }

    [When(@"^I update the booking with firstname ""([^""]*)"" lastname ""([^""]*)"" and totalprice (-?[0-9]+)$")]
    public async Task WhenUpdate(string first, string last, int price)
    {
        var b = NewBooking(first, last);
        b.Totalprice = price;
        var r = await _api.UpdateAsync(_bookingId, b, _token);
        _response = r;
        _returnedBooking = r.Data;
    }

    [When(@"^I partially update the booking firstname to ""([^""]*)""$")]
    public async Task WhenPatch(string first)
    {
        var r = await _api.PartialUpdateAsync(_bookingId, new { firstname = first }, _token);
        _response = r;
        _returnedBooking = r.Data;
    }

    [When(@"^I update the booking without a token$")]
    public async Task WhenUpdateNoToken() =>
        _response = await _api.UpdateAsync(_bookingId, NewBooking("Hacker", "Hacker"), null);

    [When(@"^I delete the booking$")]
    public async Task WhenDelete() => _response = await _api.DeleteAsync(_bookingId, _token);

    [When(@"^I delete the booking without a token$")]
    public async Task WhenDeleteNoToken() => _response = await _api.DeleteAsync(_bookingId, null);

    [Then(@"^the response status code should be (-?[0-9]+)$")]
    public void ThenStatus(int code) => ((int)_response!.StatusCode).Should().Be(code);

    [Then(@"^the response should contain a non-empty token$")]
    public void ThenToken() => _auth!.Token.Should().NotBeNullOrWhiteSpace();

    [Then(@"^the auth response reason should be ""([^""]*)""$")]
    public void ThenReason(string reason)
    {
        _auth!.Token.Should().BeNull();
        _auth.Reason.Should().Be(reason);
    }

    [Then(@"^the response should contain a booking id$")]
    public void ThenHasId() => _bookingId.Should().BePositive();

    [Then(@"^the created booking should match the sent data$")]
    public void ThenMatches() => _returnedBooking.Should().BeEquivalentTo(_sentBooking);

    [Then(@"^the returned booking firstname should be ""([^""]*)""$")]
    public void ThenFirst(string v) => _returnedBooking!.Firstname.Should().Be(v);

    [Then(@"^the returned booking lastname should be ""([^""]*)""$")]
    public void ThenLast(string v) => _returnedBooking!.Lastname.Should().Be(v);

    [Then(@"^the returned booking totalprice should be (-?[0-9]+)$")]
    public void ThenPrice(int v) => _returnedBooking!.Totalprice.Should().Be(v);

    [Then(@"^the id list should contain the created booking id$")]
    public void ThenIdsContain() => _ids!.Select(i => i.Id).Should().Contain(_bookingId);

    [Then(@"^getting the booking again should return 404$")]
    public async Task ThenGone()
    {
        var r = await _api.GetAsync(_bookingId);
        r.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    public void Dispose() => _api.Dispose();
}
