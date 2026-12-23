---
name: reviewing-progress
description: Reviews the user's own training from their Styrki account, such as progress in a lift, personal bests, weekly volume, runs, streaks and Styrki Score. Use when a Styrki user asks how their training is going, whether they are getting stronger, what their records are, what they did last week, or why a lift has stalled.
---

# Reviewing progress from Styrki

## Pick the tool

| The question | Tool |
|---|---|
| Am I getting stronger in X? | `get_personal_best_history` and `get_exercise_history` |
| Which lifts improve or stall? | `get_progression` |
| What are my records? | `get_personal_bests` |
| What did I do last week? | `get_recent_sessions`, `get_cardio_sessions` |
| Am I on track this week? | `get_weekly_progress` |
| How much do I train each muscle? | `get_volume_summary` |
| Styrki Score | `get_styrki_score` |
| How did I sleep or recover? | `get_sleep_summary`, `get_recovery_vitals` (health access) |

`get_exercise_history` and `get_personal_best_history` take an `exercise_id`. Find it with `search_exercises`.

## Read the numbers right

- Volume records (`max_volume`, `max_set_volume`) are weight times reps. Never present one as a weight lifted.
- An estimated one-rep max is an estimate. Call it that, unless `estimated_1rm_is_estimate` is false.
- `get_personal_bests` gives lifetime records by default. Use `scope: "year"` for this year.
- Weights are in kilograms. Convert if the user uses pounds.
- When an answer has `next_offset` or `truncated: true`, there is more. Fetch it, or say that the answer is partial.

## Answer

1. Start with the answer: up, flat or down, and by how much.
2. Show the two or three numbers behind it, with dates.
3. End with one thing to do next, if the numbers support it.

Few workouts, or a long break, means there is no clear trend. Say so. An empty answer means that nothing is logged, not
that the user did not train.

If health access is missing, say that it is off and how to turn it on: disconnect, connect again and tick it. Do not
push for it.
