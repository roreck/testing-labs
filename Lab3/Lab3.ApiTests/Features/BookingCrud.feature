Feature: Restful Booker CRUD
    As an API client of http://restful-booker.herokuapp.com
    I want to create, read, update and delete bookings
    So that I can verify the booking API behaves according to its specification

Background:
    Given the Restful Booker API is available

@smoke
Scenario: Health check returns 201
    When I send a ping request
    Then the response status code should be 201

@auth
Scenario: Create auth token with valid credentials
    When I request a token with username "admin" and password "password123"
    Then the response status code should be 200
    And the response should contain a non-empty token

@auth @negative
Scenario: Auth with invalid credentials returns no token
    When I request a token with username "admin" and password "wrong"
    Then the response status code should be 200
    And the auth response reason should be "Bad credentials"

@create
Scenario Outline: Create a new booking
    When I create a booking with the following data
        | firstname   | lastname   | totalprice   | depositpaid   | checkin   | checkout   | additionalneeds   |
        | <firstname> | <lastname> | <totalprice> | <depositpaid> | <checkin> | <checkout> | <additionalneeds> |
    Then the response status code should be 200
    And the response should contain a booking id
    And the created booking should match the sent data

    Examples:
        | firstname | lastname  | totalprice | depositpaid | checkin    | checkout   | additionalneeds |
        | Vlad      | Brunets   | 150        | true        | 2026-12-20 | 2026-12-25 | Breakfast       |
        | Olena     | Shevchuk  | 999        | false       | 2027-01-10 | 2027-01-15 | Parking         |

@read
Scenario: Get an existing booking by id
    Given a booking exists for "Ivan" "Franko"
    When I get the booking by its id
    Then the response status code should be 200
    And the returned booking firstname should be "Ivan"
    And the returned booking lastname should be "Franko"

@read
Scenario: Filter booking ids by name
    Given a booking exists for "Taras" "Filterov"
    When I get booking ids filtered by firstname "Taras" and lastname "Filterov"
    Then the response status code should be 200
    And the id list should contain the created booking id

@read @negative
Scenario: Get a non-existing booking returns 404
    When I get the booking with id 999999999
    Then the response status code should be 404

@update
Scenario: Fully update a booking with PUT
    Given a booking exists for "Lesya" "Ukrainka"
    And I am authenticated as "admin" with password "password123"
    When I update the booking with firstname "Larysa" lastname "Kosach" and totalprice 500
    Then the response status code should be 200
    And the returned booking firstname should be "Larysa"
    And the returned booking lastname should be "Kosach"
    And the returned booking totalprice should be 500

@update
Scenario: Partially update a booking with PATCH
    Given a booking exists for "Mykola" "Lysenko"
    And I am authenticated as "admin" with password "password123"
    When I partially update the booking firstname to "Nick"
    Then the response status code should be 200
    And the returned booking firstname should be "Nick"
    And the returned booking lastname should be "Lysenko"

@update @negative
Scenario: Update without token is forbidden
    Given a booking exists for "No" "Token"
    When I update the booking without a token
    Then the response status code should be 403

@delete
Scenario: Delete a booking
    Given a booking exists for "To" "Delete"
    And I am authenticated as "admin" with password "password123"
    When I delete the booking
    Then the response status code should be 201
    And getting the booking again should return 404

@delete @negative
Scenario: Delete without token is forbidden
    Given a booking exists for "Keep" "Me"
    When I delete the booking without a token
    Then the response status code should be 403
