Feature: Accessible pages
  Every page meets WCAG 2.2 AA in each language, in both directions and in both colour schemes.
  A visitor can use every page with a keyboard alone.

  Scenario Outline: An automated check finds no violations
    Given the visitor reads the site in <language>
    And the visitor's system prefers the <scheme> colour scheme
    When a visitor opens the <page>
    Then an automated check finds no WCAG 2.2 AA violations

    Examples:
      | language | scheme | page                 |
      | English  | light  | home page            |
      | English  | light  | post "First post"    |
      | English  | light  | post "Second post"   |
      | English  | light  | about page           |
      | English  | light  | page-not-found page  |
      | English  | dark   | home page            |
      | English  | dark   | post "First post"    |
      | English  | dark   | post "Second post"   |
      | English  | dark   | about page           |
      | English  | dark   | page-not-found page  |
      | Italian  | light  | home page            |
      | Italian  | light  | post "Primo post"    |
      | Italian  | light  | about page           |
      | Arabic   | light  | home page            |
      | Arabic   | light  | post "المنشور الأول" |
      | Arabic   | light  | about page           |
      | Arabic   | dark   | home page            |
      | Arabic   | dark   | post "المنشور الأول" |

  Scenario: A keyboard user skips to the content
    Given a visitor is on the post "First post"
    When they press Tab once
    Then the focused element is a visible link to the main content
    When they press Enter
    Then the next Tab moves focus into the main content

  Scenario Outline: A narrow screen needs no sideways scrolling
    Given the visitor reads the site in <language>
    And the visitor's screen is 320 pixels wide
    When a visitor opens the <page>
    Then the page does not scroll sideways

    Examples:
      | language | page                 |
      | English  | home page            |
      | English  | post "First post"    |
      | English  | post "Second post"   |
      | English  | about page           |
      | English  | page-not-found page  |
      | Italian  | home page            |
      | Arabic   | home page            |
      | Arabic   | post "المنشور الأول" |
