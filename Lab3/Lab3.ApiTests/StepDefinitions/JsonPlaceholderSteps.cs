using FluentAssertions;
using Lab3.ApiTests.Clients;
using Lab3.ApiTests.Models;
using RestSharp;
using TechTalk.SpecFlow;

namespace Lab3.ApiTests.StepDefinitions;

[Binding]
public class JsonPlaceholderSteps : IDisposable
{
    private readonly JsonPlaceholderClient _api = new();
    private RestResponse? _response;
    private List<Post>? _posts;
    private Post? _post;
    private List<Comment>? _comments;
    private User? _user;

    [When(@"^I request all posts$")]
    public async Task WhenAllPosts()
    {
        var r = await _api.GetPostsAsync();
        _response = r; _posts = r.Data;
    }

    [When(@"^I request the post with id (-?[0-9]+)$")]
    public async Task WhenPost(int id)
    {
        var r = await _api.GetPostAsync(id);
        _response = r; _post = r.IsSuccessful ? r.Data : null;
    }

    [When(@"^I request posts of user (-?[0-9]+)$")]
    public async Task WhenPostsOfUser(int userId)
    {
        var r = await _api.GetPostsAsync(userId);
        _response = r; _posts = r.Data;
    }

    [When(@"^I request comments of post (-?[0-9]+)$")]
    public async Task WhenComments(int postId)
    {
        var r = await _api.GetCommentsAsync(postId);
        _response = r; _comments = r.Data;
    }

    [When(@"^I request the user with id (-?[0-9]+)$")]
    public async Task WhenUser(int id)
    {
        var r = await _api.GetUserAsync(id);
        _response = r; _user = r.Data;
    }

    [When(@"^I create a post with title ""([^""]*)"" body ""([^""]*)"" for user (-?[0-9]+)$")]
    public async Task WhenCreate(string title, string body, int userId)
    {
        var r = await _api.CreatePostAsync(new Post { Title = title, Body = body, UserId = userId });
        _response = r; _post = r.Data;
    }

    [When(@"^I replace post (-?[0-9]+) with title ""([^""]*)"" body ""([^""]*)""$")]
    public async Task WhenPut(int id, string title, string body)
    {
        var r = await _api.UpdatePostAsync(id, new Post { Id = id, UserId = 1, Title = title, Body = body });
        _response = r; _post = r.Data;
    }

    [When(@"^I patch post (-?[0-9]+) title to ""([^""]*)""$")]
    public async Task WhenPatch(int id, string title)
    {
        var r = await _api.PatchPostAsync(id, new { title });
        _response = r; _post = r.Data;
    }

    [When(@"^I delete post (-?[0-9]+)$")]
    public async Task WhenDelete(int id) => _response = await _api.DeletePostAsync(id);

    [Then(@"^the posts response status code should be (-?[0-9]+)$")]
    public void ThenStatus(int code) => ((int)_response!.StatusCode).Should().Be(code);

    [Then(@"^the post list should contain (-?[0-9]+) items$")]
    public void ThenCount(int n) => _posts.Should().HaveCount(n);

    [Then(@"^the post should have id (-?[0-9]+) and user id (-?[0-9]+)$")]
    public void ThenPostIds(int id, int userId)
    {
        _post!.Id.Should().Be(id);
        _post.UserId.Should().Be(userId);
        _post.Title.Should().NotBeNullOrWhiteSpace();
    }

    [Then(@"^every post in the list should belong to user (-?[0-9]+)$")]
    public void ThenAllOfUser(int userId)
    {
        _posts.Should().NotBeEmpty();
        _posts!.Should().OnlyContain(p => p.UserId == userId);
    }

    [Then(@"^every comment should belong to post (-?[0-9]+) and have a valid email$")]
    public void ThenComments(int postId)
    {
        _comments.Should().NotBeEmpty();
        _comments!.Should().OnlyContain(c => c.PostId == postId && c.Email.Contains('@'));
    }

    [Then(@"^the user username should be ""([^""]*)""$")]
    public void ThenUsername(string u) => _user!.Username.Should().Be(u);

    [Then(@"^the created post should have id (-?[0-9]+) and title ""([^""]*)""$")]
    public void ThenCreated(int id, string title)
    {
        _post!.Id.Should().Be(id);
        _post.Title.Should().Be(title);
    }

    [Then(@"^the post title should be ""([^""]*)""$")]
    public void ThenTitle(string title) => _post!.Title.Should().Be(title);

    public void Dispose() => _api.Dispose();
}
