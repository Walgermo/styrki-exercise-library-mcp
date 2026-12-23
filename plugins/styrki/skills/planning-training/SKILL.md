---
name: planning-training
description: Plans workouts and training programs in the user's Styrki account, based on what they have actually trained. Use when a Styrki user asks what to train today, wants the coming week planned, wants a planned workout moved, changed or removed, or wants to make, start, pause or skip part of a program.
---

# Planning training in Styrki

## Read first

Call these together before suggesting anything:

- `get_training_profile`: goal, level, equipment at home
- `get_recent_sessions`: what was trained, and when
- `get_planned_workouts` and `get_active_program`: what is already planned

If there is an active program, plan around it. Do not replace it unless the user asks.

Use `get_recovery_vitals` only if the user brings up sleep or recovery. It needs health access, which is off by default.

## Plan a workout

1. Choose lifts the user already does (`list_frequent_exercises`), or find others with `search_exercises`.
2. Base weights on `get_exercise_history`. With no history, leave the weight out and say so.
3. Show the plan: date, exercises, sets, reps and weights.
4. After a yes, call `plan_workout` once per date. Pass `exercise_id`, not only a name.
5. Read `unresolved_exercises` and `ambiguous_exercises` in the answer. Fix them with `update_planned_workout`.

At most 7 workouts can be planned for the next 7 days. `get_plan_workout_quota` shows what is left.

The user starts the workout in the Styrki app.

## Let Styrki make it

`generate_session_prescription`, `generate_cardio_prescription` and `generate_program_blueprint` use the account's AI
allowance. Use them when the user asks Styrki to make the workout or program, and say that it counts. If the account has
none left, say so once and offer to plan by hand instead.

## Programs

- `create_program` with `activate: true`, and `activate_program`, end the program that is active now. Name that program
  and get a yes first.
- `pause_program`, `resume_program`, `skip_program` and `undo_skip_program` work on the active program.

## Change or remove

`update_planned_workout` overwrites and `cancel_planned_workout` removes. Say which workout and date, and get a yes first.

## Pain or injury

Suggest a doctor or physiotherapist. Do not present a plan as treatment.
