Feature: Open account by bank manager
  As a bank manager
  I want to open an account for an existing customer in a chosen currency
  So that the customer can start using the bank services

Background:
  Given the bank manager is logged in

Scenario Outline: Manager opens an account for an existing customer
  When the manager opens an account for customer "<customer>" in "<currency>" currency
  Then the message "Account created successfully" is shown
  And the new account number is listed for customer "<customer>" in the customers table

Examples:
  | customer         | currency |
  | Harry Potter     | Dollar   |
  | Hermoine Granger | Pound    |
  | Ron Weasly       | Rupee    |

Scenario: Manager opens two accounts for the same customer
  When the manager opens an account for customer "Albus Dumbledore" in "Dollar" currency
  And the manager opens one more account for customer "Albus Dumbledore" in "Pound" currency
  Then both new account numbers are different
  And both new account numbers are listed for customer "Albus Dumbledore" in the customers table
