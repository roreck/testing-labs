Feature: JSONPlaceholder posts API
    Category "Development / Test Data" from https://github.com/public-api-lists/public-api-lists
    As an API client of https://jsonplaceholder.typicode.com
    I want to work with posts, comments and users
    So that I can verify the fake REST API responds correctly

@read
Scenario: Get all posts
    When I request all posts
    Then the posts response status code should be 200
    And the post list should contain 100 items

@read
Scenario Outline: Get a single post by id
    When I request the post with id <id>
    Then the posts response status code should be 200
    And the post should have id <id> and user id <userId>

    Examples:
        | id | userId |
        | 1  | 1      |
        | 15 | 2      |
        | 100| 10     |

@read
Scenario: Filter posts by user
    When I request posts of user 3
    Then the posts response status code should be 200
    And every post in the list should belong to user 3

@read
Scenario: Get comments of a post
    When I request comments of post 1
    Then the posts response status code should be 200
    And every comment should belong to post 1 and have a valid email

@read
Scenario: Get a user
    When I request the user with id 1
    Then the posts response status code should be 200
    And the user username should be "Bret"

@read @negative
Scenario: Non-existing post returns 404
    When I request the post with id 9999
    Then the posts response status code should be 404

@create
Scenario: Create a post
    When I create a post with title "BDD lab" body "SpecFlow + RestSharp" for user 1
    Then the posts response status code should be 201
    And the created post should have id 101 and title "BDD lab"

@update
Scenario: Update a post with PUT
    When I replace post 1 with title "Updated" body "New body"
    Then the posts response status code should be 200
    And the post title should be "Updated"

@update
Scenario: Patch a post title
    When I patch post 1 title to "Patched"
    Then the posts response status code should be 200
    And the post title should be "Patched"

@delete
Scenario: Delete a post
    When I delete post 1
    Then the posts response status code should be 200
