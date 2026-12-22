# How good explanatory posts order their material

All sources read 2026-12-22. Every entry is neutral to the claim. Word counts are approximate. Points are the highest Hacker News score found, reported by the research agent: a measure of popularity, not of quality.

| Post                                                                                                                                                      | Opens with                | Thesis             | First example            | Ideas                          | Words  | Points |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | ------------------ | ------------------------ | ------------------------------ | ------ | ------ |
| [Hohpe, Starbucks Does Not Use Two-Phase Commit](https://www.enterpriseintegrationpatterns.com/ramblings/18_starbucks.html), 2004                         | A coffee queue            | At the end         | At once                  | 4, on 1 example                | 1,000  | 119    |
| [Hale, You Can't Sacrifice Partition Tolerance](https://codahale.com/you-cant-sacrifice-partition-tolerance/), 2010                                       | A mistake others make     | Word 30            | After some hundred words | 1                              | 2,700  | 136    |
| [Hodges, Notes on Distributed Systems for Young Bloods](https://www.somethingsimilar.com/2013/01/14/notes-on-distributed-systems-for-young-bloods/), 2013 | A gap in training         | Word 100           | Word 330                 | 18                             | 3,700  | 386    |
| [Kreps, The Log](https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying), 2013  | His own project           | Word 100           | Word 230                 | 1, applied 4 times             | 11,000 | 271    |
| [Case and Hart, Parable of the Polygons](https://ncase.me/polygons/), 2014                                                                                | Characters and one rule   | After two games    | Word 100                 | 1                              | 900    | 357    |
| [Rose, Load Balancing](https://samwho.dev/load-balancing/), 2023                                                                                          | A short problem statement | None, only a scope | Word 120                 | 7, each repairs the one before | 2,500  | 1,143  |

The live copies of Hale and Kreps did not open. Both were read through web.archive.org.

## Patterns

- Most start from something the reader can picture. None starts with a definition.
- 4 of 6 carry one main idea or one main example. Hodges is a list, and Rose is a series.
- In both interactive posts the demo makes the argument. It does not decorate it.
- Rose's order is useful here: show a method, show how it fails, repair it, repeat.

## What this says about the live post (our reading)

It has four bugs of equal weight, a mapping table, a critique of React and a list of habits: at least 4 ideas. Its demo repeats a point that the text has already made.
