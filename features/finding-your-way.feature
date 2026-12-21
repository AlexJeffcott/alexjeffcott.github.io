Feature: Finding your way
  Every page has the same site navigation.
  The navigation marks the page the visitor is on.

  Scenario Outline: The navigation marks the current page
    When a visitor opens the <page>
    Then the site navigation has links to the home page and the about page
    And the navigation marks "<current>" as the current page

    Examples:
      | page       | current |
      | home page  | Home    |
      | about page | About   |

  Scenario: Italian pages have Italian navigation
    Given the visitor reads the site in Italian
    When a visitor opens the about page
    Then the site navigation has these links:
      | name     | address    |
      | Home     | /it/       |
      | Chi sono | /it/about/ |
    And the navigation marks "Chi sono" as the current page

  Scenario: A visitor goes from a post to the about page
    Given a visitor is on the post "First post"
    When they open "About" in the site navigation
    Then they see the heading "About"

  Scenario: An unknown address shows the page-not-found page
    When a visitor opens the address "/no-such-page/"
    Then the response status is 404
    And they see the heading "Page not found"
    And they can follow a link to the home page
