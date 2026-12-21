Feature: Accessible pages
  Every page meets WCAG 2.2 AA in both directions and in both colour schemes.
  A visitor can use every page with a keyboard alone.

  Scenario Outline: An automated check finds no violations
    Given the site is built in <direction> direction
    And the visitor's system prefers the <scheme> colour scheme
    When a visitor opens the <page>
    Then an automated check finds no WCAG 2.2 AA violations

    Examples:
      | direction     | scheme | page                |
      | left-to-right | light  | home page           |
      | left-to-right | light  | post "First post"   |
      | left-to-right | light  | about page          |
      | left-to-right | light  | page-not-found page |
      | left-to-right | dark   | home page           |
      | left-to-right | dark   | post "First post"   |
      | left-to-right | dark   | about page          |
      | left-to-right | dark   | page-not-found page |
      | right-to-left | light  | home page           |
      | right-to-left | light  | post "First post"   |
      | right-to-left | dark   | home page           |
      | right-to-left | dark   | post "First post"   |

  Scenario: A keyboard user skips to the content
    Given a visitor is on the post "First post"
    When they press Tab once
    Then the focused element is a visible link to the main content
    When they press Enter
    Then the next Tab moves focus into the main content

  Scenario Outline: A narrow screen needs no sideways scrolling
    Given the site is built in <direction> direction
    And the visitor's screen is 320 pixels wide
    When a visitor opens the <page>
    Then the page does not scroll sideways

    Examples:
      | direction     | page                |
      | left-to-right | home page           |
      | left-to-right | post "First post"   |
      | left-to-right | about page          |
      | left-to-right | page-not-found page |
      | right-to-left | home page           |
      | right-to-left | post "First post"   |
