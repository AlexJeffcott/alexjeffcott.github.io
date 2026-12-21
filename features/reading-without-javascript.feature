Feature: Reading without JavaScript
  Every page reads completely with JavaScript turned off.
  JavaScript only adds behaviour.

  Scenario Outline: A page reads with JavaScript turned off
    Given the visitor's browser runs no JavaScript
    When a visitor opens the <page>
    Then they see the heading "<heading>"
    And the site navigation has links to the home page and the about page

    Examples:
      | page                | heading        |
      | home page           | Alex Jeffcott  |
      | post "First post"   | First post     |
      | about page          | About          |
      | page-not-found page | Page not found |

  Scenario: A code sample reads with JavaScript turned off
    Given the visitor's browser runs no JavaScript
    When a visitor opens the post "First post"
    Then they see the code sample "first-post/long-line.ts"
    And they see no button to copy code
