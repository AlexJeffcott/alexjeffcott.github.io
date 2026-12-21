Feature: Copying code
  A visitor copies a code sample with one button.
  The page tells them whether the copy worked.

  Scenario: A visitor copies a code sample
    Given a visitor is on the post "First post"
    When they copy the code sample
    Then the text of "first-post/long-line.ts" goes to the clipboard
    And they are told "Copied"

  Scenario: A keyboard user copies a code sample
    Given a visitor is on the post "First post"
    When they copy the code sample with the keyboard
    Then the text of "first-post/long-line.ts" goes to the clipboard
    And they are told "Copied"

  Scenario: The browser refuses the copy
    Given a visitor is on the post "First post"
    And their browser refuses to write to the clipboard
    When they copy the code sample
    Then they are told "Copy failed"
