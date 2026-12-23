---
name: logging-workouts
description: Saves a finished workout, run or other cardio session to the user's Styrki account from a description in plain words. Use when a Styrki user says what they trained and wants it logged, for example "log today's workout, bench 80 kg 3x5" or "I rowed for 30 minutes yesterday".
---

# Logging workouts in Styrki

A saved workout counts toward records and statistics, and it cannot be edited or deleted from here. Get it right first.

## Strength

1. Find each exercise with `search_exercises`. If several fit ("row" can be barbell, dumbbell or cable), ask which.
2. Turn the words into sets: "3x5 at 80" is three sets of 5 reps at `weight_kg: 80`. Convert pounds to kilograms.
   For dumbbells, use the weight of one dumbbell.
3. Ask about what is missing and matters: weight, reps or day. Do not fill in a guess. Effort (RPE) is optional.
4. Show the workout: date, exercises, sets, reps and weights. Wait for a yes.
5. Call `log_session` with an `idempotency_key`. If the call fails or times out, retry with the same key, so that the
   workout is not saved twice.

If the workout was planned in Styrki, find it with `get_planned_workouts` and pass its `session_id`, so that the plan is
marked as done.

## Cardio

Use `log_cardio_session` with the type, start time and duration. Everything except running also needs `environment`:
indoor or outdoor. Ask if it is not clear. Add distance and effort if given. No map is saved.

## Limits

Workouts can be up to 14 days old. For older ones, use the importing-history skill.

## After saving

Say what was saved, with the total from the answer. To fix a mistake, the user edits the workout in the Styrki app.
