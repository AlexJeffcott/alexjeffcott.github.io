Feature: Reading posts
  The home page lists the published posts, newest first.
  Each post has its own page. A draft stays off the site.

  Background:
    Given the site has these posts:
      | language | title               | address             | published  | draft |
      | English  | First post          | first-post          | 2026-11-02 | no    |
      | Italian  | Primo post          | primo-post          | 2026-11-02 | no    |
      | Arabic   | المنشور الأول       | al-manshur-al-awwal | 2026-11-02 | no    |
      | English  | Second post         | second-post         | 2026-12-14 | no    |
      | English  | Unfinished thoughts | unfinished          | 2026-12-20 | yes   |

  Rule: The home page lists every published post, newest first

    Scenario: A visitor sees the posts newest first
      When a visitor opens the home page
      Then they see these posts in this order:
        | title       |
        | Second post |
        | First post  |

    Scenario: A draft is not on the site
      When a visitor opens the home page
      Then they do not see the post "Unfinished thoughts"
      And the post address "unfinished" shows the page-not-found page

  Rule: Each post has its own page

    Scenario: A visitor reads a post
      Given a visitor is on the home page
      When they open the post "First post"
      Then they see the heading "First post"
      And they see that it was published on "2 November 2026"
