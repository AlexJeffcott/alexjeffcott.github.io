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
