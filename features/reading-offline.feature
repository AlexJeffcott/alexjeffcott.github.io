Feature: Reading offline
  A page the visitor opened before opens again without a connection, with its styles.
  With a connection, the visitor always gets the newest version of a page.
  The site downloads nothing ahead, so a page the visitor never opened does not open offline.

  Background:
    Given the visitor is online

  Scenario: The first page a visitor opens is kept
    Given a visitor opened the post "First post"
    When they lose their connection
    And they open the post "First post" again
    Then they see the heading "First post"
    And the page has its styles

  Scenario: A page opened from a link is kept
    Given a visitor opened the home page
    And they opened the post "First post" from it
    When they lose their connection
    And they open the post "First post" again
    Then they see the heading "First post"
    And the page has its styles

  Scenario: A page the visitor never opened does not open offline
    Given a visitor opened the home page
    When they lose their connection
    And they open the about page
    Then the page does not open

  Scenario: With a connection, the visitor gets the newest version
    Given a visitor opened the post "First post"
    And the heading of the post "First post" has since changed to "First post, revised"
    When they open the post "First post" again
    Then they see the heading "First post, revised"
