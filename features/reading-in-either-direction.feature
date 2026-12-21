Feature: Reading in either direction
  Each page states its language and its direction.
  The layout follows the direction, so a right-to-left language needs no new styles.

  Scenario Outline: The layout follows the direction
    Given the site is built in <direction> direction
    When a visitor opens the <page>
    Then the page states the language "en-GB" and the direction "<direction>"
    And the main heading starts at the <edge> edge of the content

    Examples:
      | direction     | page                   | edge  |
      | left-to-right | home page              | left  |
      | left-to-right | post "First post"      | left  |
      | left-to-right | about page             | left  |
      | left-to-right | page-not-found page    | left  |
      | right-to-left | home page              | right |
      | right-to-left | post "First post"      | right |
      | right-to-left | about page             | right |
      | right-to-left | page-not-found page    | right |

  Scenario Outline: Code reads left to right in either direction
    Given the site is built in <direction> direction
    When a visitor opens the post "First post"
    Then the code sample and the inline code read left to right

    Examples:
      | direction     |
      | left-to-right |
      | right-to-left |
