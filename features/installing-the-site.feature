Feature: Installing the site
  A visitor can install the site as an app.
  The app opens at the home page in its own window.
  It describes itself in the visitor's language where the browser supports that.

  Scenario Outline: Every page names the same app
    Given the visitor reads the site in <language>
    When a visitor opens the <page>
    Then the page names the app manifest

    Examples:
      | language | page                |
      | English  | home page           |
      | English  | post "First post"   |
      | English  | about page          |
      | English  | page-not-found page |
      | Italian  | home page           |
      | Arabic   | about page          |

  Scenario: The manifest describes the app
    When a visitor opens the home page
    Then the app manifest says:
      | name        | Alex Jeffcott          |
      | description | Posts by Alex Jeffcott |
      | language    | en-GB                  |
      | direction   | ltr                    |
      | id          | /                      |
      | start       | /                      |
      | scope       | /                      |
      | display     | standalone             |
    And the app manifest describes the app in these languages:
      | language | key | description               | direction |
      | Italian  | it  | Articoli di Alex Jeffcott | ltr       |
      | Arabic   | ar  | منشورات Alex Jeffcott     | rtl       |
    And the app manifest has these icons:
      | size    | purpose  |
      | 192x192 | any      |
      | 512x512 | any      |
      | 512x512 | maskable |
    And every icon in the app manifest loads at its stated size

  @chromium-only
  Scenario: Chromium can install the site
    When a visitor opens the home page
    Then the browser finds no reason the site cannot be installed
