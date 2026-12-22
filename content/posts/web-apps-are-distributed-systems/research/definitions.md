# What is a distributed system?

All sources read 2026-12-22. "Mark" is relative to the claim "web applications are distributed systems". "u" means the page shows no date.

## Verdict

The three right-hand columns are our inference, not the sources'.

| Definition              | Page and its server                      | Page and several APIs                   | Two tabs, one machine                                    |
| ----------------------- | ---------------------------------------- | --------------------------------------- | -------------------------------------------------------- |
| Lamport 1978            | Yes                                      | Yes                                     | Arguable: he says one computer can have similar problems |
| Lamport 1987            | Weak                                     | Yes, with "page" in place of "computer" | No                                                       |
| Waldo et al. 1994       | Yes                                      | Yes                                     | Partly: separate address spaces, but one machine         |
| Kleppmann 2021          | Yes                                      | Yes                                     | No: one computer                                         |
| Tanenbaum and van Steen | Yes, if "sufficiently spread" is granted | Yes                                     | No: one computer                                         |

A page and its server meet nearly every definition. Two tabs fail most of them. By these wordings, two tabs are concurrency on one machine. The practical problems are the same: see `inside-the-page.md`.

## Findings

### Lamport, 1978 (supports)

Leslie Lamport, "Time, Clocks, and the Ordering of Events in a Distributed System", CACM 21(7), July 1978. <https://lamport.azurewebsites.net/pubs/time-clocks.pdf>

> A distributed system consists of a collection of distinct processes which are spatially separated, and which communicate with one another by exchanging messages.

> A system is distributed if the message transmission delay is not negligible compared to the time between events in a single process.

On one computer with several processes, he says the problems are similar "because of the unpredictable order in which certain events can occur".

The delay test is the most useful one for a general reader. It needs no machine count, and a web page passes it.

### Lamport, 1987 (neutral)

Leslie Lamport, email with the subject "distribution", 28 May 1987. <https://lamport.azurewebsites.net/pubs/distributed-system.txt>

> A distributed system is one in which the failure of a computer you didn't even know existed can render your own computer unusable.

The date and the wording in the live post are correct. The context is missing there: this is a dry remark in an internal email about dependence on other machines, introduced by "It would appear that the following definition has been adopted at SRC". It is not a formal definition.

### Waldo, Wyant, Wollrath, Kendall, 1994 (supports)

"A Note on Distributed Computing", Sun Microsystems. Read in the 1997 Springer reprint. <https://dthain.github.io/distsys-fa21/papers/Waldo1997_Chapter_ANoteOnDistributedComputing.pdf>

> The hard problems in distributed computing concern dealing with partial failure and the lack of a central resource manager.

> there is no common agent that is able to determine what component has failed and inform the other components of that failure

The paper also says that in a distributed system the failure of a link looks the same as the failure of the processor at the other end. This is the exact position of a page whose request gets no reply.

It cuts both ways. A web app has partial failure. Two tabs on one machine do have a common agent, the browser.

### Kleppmann, 2021 (supports for a page and server, against for two tabs)

Martin Kleppmann, Cambridge lecture notes, Concurrent and Distributed Systems, 2021/22. <https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf>

> a node can be any type of communicating computing device

> Different computers can only communicate by sending each other messages over a network.

### Tanenbaum and van Steen (mixed)

Books not opened. Wording is from slides based on them.

- 4th edition, Linköping slides, 2025. <https://www.ida.liu.se/~TDTS04/timetable/slides/TDTS04-Distsys-Le1-2025.pdf>: processes and resources "sufficiently spread across multiple computers".
- 2nd edition, van Steen slides, 2009. <https://www.dcc.fc.up.pt/~ines/aulas/1314/SDM/ch1.pdf>: "appears to its users as a single coherent system".

### The fallacies of distributed computing (neutral)

A list of false assumptions. It is not a definition.

- Arnon Rotem-Gal-Oz, u. <https://arnon.me/wp-content/uploads/Files/fallacies.pdf>: Peter Deutsch "drafted 7 assumptions" in 1994. James Gosling added the eighth in 1997.
- Gosling's own copy, u. <https://nighthacks.com/jag/res/Fallacies.html>

Not verified: which of Bill Joy, Dave Lyon and Tom Lyon wrote the first four. Sources differ.
