Feature: Reading in reader view
  A browser's reader view shows a post as plain text: its title once, the author, the date
  and the whole body, without the site navigation or the copy button.
  Firefox builds its reader view with Mozilla's Readability, so these checks run Readability
  on the page as the browser has it.

  Scenario Outline: A reader opens a post in reader view
    Given the site is built in <direction> direction
    When a visitor opens the post "First post"
    Then the browser offers reader view
    And reader view shows the title "First post"
    And reader view names the author "Alex Jeffcott" and the site "Alex Jeffcott"
    And reader view gives the summary "The first post."
    And reader view gives the publication date "2026-11-02"
    And reader view shows the text "Published on 2 November 2026"
    And reader view shows all of the post below its title
    And reader view leaves out the navigation and the copy button
    And reader view reads <direction>, with the code left to right

    Examples:
      | direction     |
      | left-to-right |
      | right-to-left |

  @firefox-only
  Scenario Outline: Firefox shows a post in its own reader view
    Given the site is built in <direction> direction
    When a visitor opens the post "First post" in Firefox's reader view
    Then reader view shows the title "First post"
    And reader view names the author "Alex Jeffcott"
    And reader view shows the text "Published on 2 November 2026"
    And reader view leaves out the navigation and the copy button
    And reader view reads <direction>, with the code left to right

    Examples:
      | direction     |
      | left-to-right |
      | right-to-left |

  Scenario: A reader opens the about page in reader view
    When a visitor opens the about page
    Then the browser offers reader view
    And reader view shows the title "About"
    And reader view shows all of the page below its title
    And reader view leaves out the navigation

  Scenario: The home page is a list, so the browser offers no reader view
    When a visitor opens the home page
    Then the browser does not offer reader view
