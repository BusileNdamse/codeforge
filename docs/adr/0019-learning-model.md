# ADR 0019 · Local concept learning and optional practice

Accepted 5 December 2026.

## Decision

Track ten concept estimates independently for each profile. Initialize knowledge at 0.2. Model guessing at 0.2, slips at 0.1 and learning after an observation at 0.15. The learning package exposes a default parameter table with per-concept overrides. On success compute the Bayesian posterior using the likelihoods 0.9 for known and 0.2 for unknown. On an incorrect observation use 0.1 and 0.8. Apply the learning transition to the posterior. Cap an incorrect update at the prior.

An attempt spans runs on one visit. A solve after at most one unsuccessful run and at most one hint counts as correct. Other solves and leaving after at least two unsuccessful runs count as incorrect. Leaving earlier supplies no observation. Apply one update per concept. Learned cards record first exposure through successful practice separately from reaching the 0.85 mastery threshold.

Schedule the first review two local calendar days after first mastery. Advance successful reviews to 7, 21 and 60 days, repeating 60 thereafter. A failed review returns to 2 days. The clock enters at the boundary of the pure scheduling functions. Pick the oldest due concept on the current island, rotate its two puzzles and allow two starts across the islands per local day. Ignored cards stay available. Smaller versions keep the child's full plan and provide practice without currency or stars.

IndexedDB v6 adds mastery, reviews and reflections. Save related changes, including wallet awards, atomically with the profile. Migrate earned cards from v5 clears and start mastery observation counts at zero. Historical runs lack an attempt boundary. The grown-up can download all profiles' JSON or a mastery CSV. All processing takes place on the device.

## Consequences

Bay skills average concept estimates. Sensing stays reserved for a later region. Optional chapter reflections describe the child's experience without affecting the estimate. A mastery bar is an estimate from this game's observations and can change after a later attempt.
