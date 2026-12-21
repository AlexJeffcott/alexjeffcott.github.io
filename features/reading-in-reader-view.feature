Feature: Reading in reader view
  A browser's reader view shows a post as plain text: its title once, the author, the date
  and the whole body, without the site navigation or the copy button.
  Firefox builds its reader view with Mozilla's Readability, so these checks run Readability
  on the page as the browser has it.
  Readability matches the post's heading to its title by ASCII letters and digits only.
  A title in another script, such as Arabic, never matches, so reader view shows it twice.

  Scenario Outline: A reader opens a post in reader view
    When a visitor opens the post "<title>"
    Then the browser offers reader view
    And reader view shows the title "<title>"
    And reader view names the author "Alex Jeffcott" and the site "Alex Jeffcott"
    And reader view gives the summary "<summary>"
    And reader view gives the publication date "2026-11-02"
    And reader view shows the text "<published>"
    And reader view shows all of the post <heading>
    And reader view leaves out the navigation and the copy button
    And reader view reads <direction>, with the code left to right

    Examples:
      | title         | summary         | published                    | heading               | direction     |
      | First post    | The first post. | Published on 2 November 2026 | below its title       | left-to-right |
      | المنشور الأول | المنشور الأول.  | نُشر في 2 نوفمبر، 2026        | with its title again  | right-to-left |

  @firefox-only
  Scenario Outline: Firefox shows a post in its own reader view
    When a visitor opens the post "<title>" in Firefox's reader view
    Then reader view shows the title "<title>"
    And reader view names the author "Alex Jeffcott"
    And reader view shows the text "<published>"
    And reader view leaves out the navigation and the copy button
    And reader view reads <direction>, with the code left to right

    Examples:
      | title         | published                    | direction     |
      | First post    | Published on 2 November 2026 | left-to-right |
      | المنشور الأول | نُشر في 2 نوفمبر، 2026        | right-to-left |

  Scenario: A reader opens the about page in reader view
    When a visitor opens the about page
    Then the browser offers reader view
    And reader view shows the title "About"
    And reader view shows all of the page below its title
    And reader view leaves out the navigation

  Scenario: The home page is a list, so the browser offers no reader view
    When a visitor opens the home page
    Then the browser does not offer reader view
