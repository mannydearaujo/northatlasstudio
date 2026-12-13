# Goal factoring

Turns the bottleneck into a short list of concrete actions. Do it after the call; it takes about 15
minutes. Keep asking "how would we achieve that?" until each line is something one person or one
system can do this week.

## Steps

1. Write the goal as a number that should move: "Answer 90% of enquiries within an hour, up from 70%."
2. List three to five ways to achieve it.
3. Ask the same question of each way. Stop when the line is an action.
4. Cross out anything that doesn't move the goal's number, however useful it looks.
5. Label what is left:

| Label | Meaning |
|---|---|
| **Person** | A habit or rule, with no tool needed |
| **Existing tool** | A setting or feature they already pay for. Check this before anything else |
| **Catalog install** | One of the AI Operations installs |
| **Other tool** | An off-the-shelf product, checked against `tool-research-sources.md` |
| **Custom** | Flag for Manny. Don't price it |

6. Choose the smallest set of actions likely to move the number. Everything else goes on a "later" list.

## Example (made-up business)

```
Goal: answer 90% of enquiries within an hour (now 70%)
├── Catch calls nobody picks up
│   ├── Turn on the phone system's missed-call text, if it has one   [Existing tool]
│   ├── Missed-call text-back                                        [Catalog install]
│   └── Send a daily list of missed calls to the owner               [Catalog install]
├── Answer web forms faster
│   ├── Send form alerts to a phone as well as email                 [Existing tool]
│   └── Agree who replies on which days                              [Person]
└── Redesign the website                                             crossed out: doesn't change reply time
```

## Checks before building

- **The process already exists and works at least some of the time.** Improve it; don't invent a new
  one. If the process is broken, fix it before automating it.
- **One named person at the business owns it.** With no owner, don't build it.
- **Every action traces to the bottleneck** in the RACE scorecard.
- **A person approves** every message before a customer sees it. The one exception is a fixed
  missed-call text whose wording the owner has approved in advance.
