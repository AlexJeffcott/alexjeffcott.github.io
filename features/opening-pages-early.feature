@chromium-only
Feature: Opening pages early
  When a visitor points at a link to another page of the site,
  a browser that reads speculation rules loads that page before the click.
  Other browsers ignore the rules and load the page on the click.

  Scenario: A visitor points at a post and then opens it
    Given a visitor is on the home page
    When they point at the post "First post" and then open it
    Then they see the heading "First post"
    And the page was loaded before they clicked
