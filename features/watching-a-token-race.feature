Feature: Watching a token race
  A post shows a page and an iframe that share a refresh token.
  The server accepts each refresh token once, unless the visitor chooses otherwise.
  A lock in the browser keeps both signed in, and so does a server that accepts a repeat.

  Scenario: With no protection, one of the two is signed out
    Given a visitor is on the post "Second post"
    When they expire the access token
    Then one of the page and the iframe is signed out
    And they are told which one was signed out

  Scenario: With a lock, both stay signed in
    Given a visitor is on the post "Second post"
    And they turn the lock on
    When they expire the access token
    Then the page and the iframe are both signed in
    And they are told "Both are still signed in. Only one refresh reached the server."

  Scenario: When the server accepts a repeat, both stay signed in
    Given a visitor is on the post "Second post"
    And they let the server accept a repeat
    When they expire the access token
    Then the page and the iframe are both signed in
    And one of them got the same new tokens as the other
    And they are told "Both are still signed in. The server got the same token twice and gave the same answer."

  Scenario: The protections are one choice
    Given a visitor is on the post "Second post"
    When they turn the lock on
    And they let the server accept a repeat
    Then the lock is off

  Scenario: A visitor runs the race again with the lock
    Given a visitor is on the post "Second post"
    When they expire the access token
    Then one of the page and the iframe is signed out
    When they turn the lock on
    And they expire the access token
    Then the page and the iframe are both signed in

  Scenario: The finished race has no accessibility violations
    Given a visitor is on the post "Second post"
    When they expire the access token
    Then one of the page and the iframe is signed out
    And an automated check finds no WCAG 2.2 AA violations

  Scenario: The race is not shown when JavaScript is turned off
    Given the visitor's browser runs no JavaScript
    When a visitor opens the post "Second post"
    Then they see no token race
