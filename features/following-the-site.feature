Feature: Following the site
  A feed reader learns about new posts from the site's Atom feed.
  The feed gives full addresses, so a reader can open a post from anywhere.

  Background:
    Given the site has these posts:
      | language | title               | address             | published  | draft |
      | English  | First post          | first-post          | 2026-11-02 | no    |
      | Italian  | Primo post          | primo-post          | 2026-11-02 | no    |
      | Arabic   | المنشور الأول       | al-manshur-al-awwal | 2026-11-02 | no    |
      | English  | Second post         | second-post         | 2026-12-14 | no    |
      | English  | Unfinished thoughts | unfinished          | 2026-12-20 | yes   |

  Scenario: The feed lists the published posts, newest first
    When a feed reader fetches the feed
    Then the feed lists these posts in this order:
      | title       | address                                           |
      | Second post | https://alexjeffcott.github.io/posts/second-post/ |
      | First post  | https://alexjeffcott.github.io/posts/first-post/  |

  Scenario: Every page tells a feed reader where the feed is
    When a visitor opens the home page
    Then the page names the feed for feed readers
