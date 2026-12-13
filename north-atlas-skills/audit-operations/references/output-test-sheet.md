# Output test sheet

Use before an install goes live and again after any change. AI gives a slightly different answer every
time, so one good result proves little. The worst result matters more than the average, because that
is the one a customer might see.

## Which test to use

| The system produces | Test | Passes when |
|---|---|---|
| **Numbers** (payouts, job costs, totals) | Rerun at least 3 past periods and compare with the owner's finished reports | Every number matches, or the owner agrees their original was wrong |
| **Writing** (replies, summaries, follow-ups) | 5 real past inputs, run twice each, 10 results in all | No must-pass failure, and no score below 7 |
| **Triggers** (missed-call text, reminders) | Every path, using our own phone or inbox | Every path behaves as expected |

A report with numbers and writing needs both tests.

## Choosing the 5 inputs

Two ordinary ones, one difficult one, one with missing information, and one that should go to a
person. Replace customer names and contact details. Never use patient information. Keep the same five
so later runs can be compared.

## Must-pass checks for writing

Any "no" is a failure, whatever the score:

- [ ] Every fact comes from the input. Nothing is invented.
- [ ] No promises on price, dates or results that the owner hasn't approved.
- [ ] No private details about another customer.
- [ ] Anything uncertain, angry, medical or legal goes to a person.
- [ ] Right language, and it sounds like the business.

## Trigger paths

- [ ] Normal case
- [ ] After hours and quiet hours (no texts from 9pm to 7am)
- [ ] Same person twice: no duplicate message
- [ ] Opt-out: STOP is honored
- [ ] The customer replies partway through
- [ ] The connected tool is down: someone is told, and nothing fails silently
- [ ] The off switch works

## Results

```
System:             Version or date:            Model:
Tested by:          Reviewed by (owner):

| Input | Run | Must-pass (Y/N) | Score 1-10 | What was wrong |
|-------|-----|-----------------|------------|----------------|

Average:      Lowest:      Must-pass failures:
Decision: launch / fix and rerun all 10
```

A person gives the scores. AI can help spot problems, but it doesn't sign off. The owner or their
named person reviews the final set.

## When to run it again

- The instructions, model or connected tool changed
- The client's export or form changed format
- Someone reports a bad result. Add that case to the inputs
- Monthly, if the client is on maintenance

If a change lowers the lowest score or adds a failure, go back to the previous version.
