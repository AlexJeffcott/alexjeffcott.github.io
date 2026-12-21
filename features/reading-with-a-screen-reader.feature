Feature: Reading with a screen reader
  A screen reader user moves through a page by its landmarks, headings and lists.
  Each code sample is a figure with a name, so they hear where the code starts and ends.
  The trees below are the accessibility tree that the browser gives to a screen reader.

  Scenario: A screen reader user finds the parts of the home page
    When a visitor opens the home page
    Then a screen reader finds this structure:
      """
      - link "Skip to content"
      - banner:
        - navigation "Site":
          - list:
            - listitem:
              - link "Home"
            - listitem:
              - link "About"
        - navigation "Languages":
          - list:
            - listitem:
              - link "Italiano"
            - listitem:
              - link "العربية"
      - main:
        - heading "Alex Jeffcott" [level=1]
        - heading "Posts" [level=2]
        - list:
          - listitem:
            - link "Second post"
            - time: 14 December 2026
          - listitem:
            - link "First post"
            - time: 2 November 2026
      """

  Scenario: A screen reader user hears which language a listed post is in
    Given the visitor reads the site in Italian
    When a visitor opens the home page
    Then a screen reader finds this structure:
      """
      - main:
        - heading "Alex Jeffcott" [level=1]
        - heading "Articoli" [level=2]
        - list:
          - listitem:
            - link "Second post"
            - text: in inglese
            - time: 14 dicembre 2026
          - listitem:
            - link "Primo post"
            - time: 2 novembre 2026
      """

  Scenario: A screen reader user reads a post
    When a visitor opens the post "First post"
    Then a screen reader finds this structure:
      """
      - main:
        - article:
          - heading "First post" [level=1]
          - paragraph:
            - text: Published on
            - time: 2 November 2026
          - heading "Waiting between attempts" [level=2]
          - 'figure "Code sample: long-line.ts"':
            - button "Copy code"
            - code
            - status
          - table:
            - rowgroup:
              - row:
                - columnheader "Attempt"
      """

  Scenario: A screen reader user reads a code sample with JavaScript turned off
    Given the visitor's browser runs no JavaScript
    When a visitor opens the post "First post"
    Then a screen reader finds this structure:
      """
      - 'figure "Code sample: long-line.ts"':
        - code
      """
    And they see no button to copy code
