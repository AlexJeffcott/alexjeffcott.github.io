Feature: Guessing a diagram
  A post shows a row of system diagrams with abstract labels.
  Each diagram keeps its answer hidden until the visitor asks for it.

  Scenario: The answers are hidden at first
    When a visitor opens the post "Second post"
    Then they see 2 diagrams
    And the answer "A backend service." is hidden

  Scenario: A visitor reveals one answer with the keyboard
    Given a visitor is on the post "Second post"
    When they reveal diagram 2 with the keyboard
    Then they see the answer "A backend service."
    And the answer "A browser tab." is hidden

  Scenario: The answers can be revealed with JavaScript turned off
    Given the visitor's browser runs no JavaScript
    And a visitor is on the post "Second post"
    When they reveal diagram 1 with the keyboard
    Then they see the answer "A browser tab."

  Scenario: A revealed answer has no accessibility violations
    Given a visitor is on the post "Second post"
    When they reveal diagram 1 with the keyboard
    Then they see the answer "A browser tab."
    And an automated check finds no WCAG 2.2 AA violations

  Scenario: The arrows move one diagram at a time
    Given a visitor is on the post "Second post"
    Then "Diagram 1" fills the width of the article
    And the "Previous" arrow is off
    When they press the "Next" arrow
    Then "Diagram 2" fills the width of the article
    And the arrows name "Diagram 2"
    And the "Next" arrow is off
    When they press the "Previous" arrow
    Then "Diagram 1" fills the width of the article

  Scenario: The arrows follow a visitor who scrolls by hand
    Given a visitor is on the post "Second post"
    When they scroll to "Diagram 2"
    Then the arrows name "Diagram 2"
    And the "Next" arrow is off

  Scenario: The arrows work right to left
    Given a visitor is on the post "Second post"
    And the page is laid out right to left
    When they press the "Next" arrow
    Then "Diagram 2" fills the width of the article

  Scenario: The arrows are not shown when JavaScript is turned off
    Given the visitor's browser runs no JavaScript
    When a visitor opens the post "Second post"
    Then they see no arrows
