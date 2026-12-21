Feature: Reading in each language
  The site is in English and Italian. English is at the top of the site, and Italian is under /it/.
  Each version of a post has its own address, and the versions link to each other.
  A list in one language also shows a post that has no version in that language,
  marked with the language it is in.
  The test site adds Arabic under /ar/. It proves that a right-to-left language
  needs no new code and no new styles, only its text.

  Background:
    Given the site has these posts:
      | language | title               | address             | published  | draft |
      | English  | First post          | first-post          | 2026-11-02 | no    |
      | Italian  | Primo post          | primo-post          | 2026-11-02 | no    |
      | Arabic   | المنشور الأول       | al-manshur-al-awwal | 2026-11-02 | no    |
      | English  | Second post         | second-post         | 2026-12-14 | no    |
      | English  | Unfinished thoughts | unfinished          | 2026-12-20 | yes   |

  Rule: Each page states its language and its direction, and the layout follows the direction

    Scenario Outline: A page in each language
      Given the visitor reads the site in <language>
      When a visitor opens the <page>
      Then the page states the language "<tag>" and the direction "<direction>"
      And the main heading starts at the <edge> edge of the content

      Examples:
        | language | page                   | tag   | direction     | edge  |
        | English  | home page              | en-GB | left-to-right | left  |
        | English  | post "First post"      | en-GB | left-to-right | left  |
        | English  | about page             | en-GB | left-to-right | left  |
        | Italian  | home page              | it-IT | left-to-right | left  |
        | Italian  | post "Primo post"      | it-IT | left-to-right | left  |
        | Italian  | about page             | it-IT | left-to-right | left  |
        | Arabic   | home page              | ar    | right-to-left | right |
        | Arabic   | post "المنشور الأول"   | ar    | right-to-left | right |
        | Arabic   | about page             | ar    | right-to-left | right |

    Scenario Outline: Code reads left to right in either direction
      When a visitor opens the <page>
      Then the code sample and the inline code read left to right

      Examples:
        | page                   |
        | post "First post"      |
        | post "المنشور الأول"   |

    Scenario: An Arabic list keeps an English title left to right
      Given the visitor reads the site in Arabic
      When a visitor opens the home page
      Then the post "Second post" reads left to right

    Scenario: The page-not-found page speaks every language
      When a visitor opens the address "/it/no-such-page/"
      Then the response status is 404
      And they see the heading "Page not found"
      And the page says "Pagina non trovata" in Italian, with a link to "/it/"
      And the page says "الصفحة غير موجودة" in Arabic, with a link to "/ar/"

  Rule: A visitor moves between the versions of a page

    Scenario: Each language link names its language in that language
      When a visitor opens the home page
      Then the language links are:
        | name     | language | address |
        | Italiano | it-IT    | /it/    |
        | العربية  | ar       | /ar/    |

    Scenario: A visitor moves from a post to its Italian version
      Given a visitor is on the post "First post"
      When they choose "Italiano" in the language links
      Then they see the heading "Primo post"
      And the address is "/it/posts/primo-post/"

    Scenario: A post with no Italian version leads to the Italian home page
      Given a visitor is on the post "Second post"
      When they choose "Italiano" in the language links
      Then the address is "/it/"

    Scenario: The page tells search engines where its other versions are
      When a visitor opens the post "Primo post"
      Then the page names these versions:
        | language  | address                                                      |
        | en-GB     | https://alexjeffcott.github.io/posts/first-post/             |
        | it-IT     | https://alexjeffcott.github.io/it/posts/primo-post/          |
        | ar        | https://alexjeffcott.github.io/ar/posts/al-manshur-al-awwal/ |
        | x-default | https://alexjeffcott.github.io/posts/first-post/             |

  Rule: A list in one language shows a post that has no version in that language

    Scenario: The Italian home page lists an English-only post, marked as English
      Given the visitor reads the site in Italian
      When a visitor opens the home page
      Then they see these posts in this order:
        | title       | language | label      |
        | Second post | en-GB    | in inglese |
        | Primo post  | it-IT    |            |

    Scenario: The Italian feed lists the same posts
      Given the visitor reads the site in Italian
      When a feed reader fetches the feed
      Then the feed lists these posts in this order:
        | title       | address                                             | language |
        | Second post | https://alexjeffcott.github.io/posts/second-post/   | en-GB    |
        | Primo post  | https://alexjeffcott.github.io/it/posts/primo-post/ | it-IT    |
