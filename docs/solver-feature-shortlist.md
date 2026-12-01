# SBC solver feature shortlist

| Priority | Feature | What it would let you do |
| --- | --- | --- |
| 1 | Coins available to spend | Cap the cost of purchases and position modifiers while the solver still weighs the value of owned cards. A zero budget allows a fully owned XI with free or unnecessary modifiers. |
| 2 | Compare finished squads | Compare the coins to spend, owned cards used, modifier fees, rating and chemistry before choosing an XI. Group identical lineups when several search objectives find the same result. |
| 3 | Pin a card for one SBC | Choose an exact card you want to submit, such as a duplicate, and search for the cheapest supporting ten. Show a clear reason if the card conflicts with the rules, and keep the pin scoped to this challenge. |
| 4 | Plan a group of league SBCs | Enter several segments and search for a low combined spend. Allocate each owned copy once and show which extra copies to buy. Start with two segments and compare the combined cost against solving each in order. |

The first two features are separate implementation proposals. The last two are design proposals.

## Research

Fantasy Premier League squad optimisers enforce a budget and can require individual players. These controls translate directly to a coin ceiling and an exact card the user wants to submit. [FPL Squad Optimizer](https://thomaszwagerman.github.io/fpl-solver/) · [Player locking in fpl-optimizer](https://github.com/rishabhchitlangia/fpl-optimizer#options)

Raidbots groups equivalent gear results. SBC Lab can group identical card and position-modifier selections while preserving the differences in spending between distinct squads. [Raidbots Top Gear](https://support.raidbots.com/article/61-top-gear-sidegrades)

FPL Review plans transfers across multiple weeks. League SBCs have a similar allocation problem when several challenges compete for the same owned cards. [FPL Review planner](https://fplreview.com/planyourteam/)
