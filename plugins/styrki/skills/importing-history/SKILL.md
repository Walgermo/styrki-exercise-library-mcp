---
name: importing-history
description: Moves training history from another app, spreadsheet, notes or a FIT or GPX file into the user's Styrki account. Use when a Styrki user shares an export or old training log and wants it in Styrki, or asks how to switch to Styrki without losing their history.
---

# Importing history to Styrki

Always preview first. An import can add hundreds of workouts, and they cannot be removed from here.

## 1. Preview

Call `preview_history_import` with `provider` (the app it came from) and one source:

| The user has | Pass |
|---|---|
| CSV export | `csv_text` |
| Excel workbook | `file_base64` and `file_name` |
| Notes in plain text | `notes_text` |
| FIT file | `file_base64` and `file_name` |
| GPX file | `gpx_text` |

Pass the text as it is. Do not tidy, translate or shorten it. Split a long file by date, between workouts.

## 2. Settle what is unclear

Ask the user, do not guess:

- `unresolved_exercises` and `ambiguous_exercises`: which Styrki exercise is it?
- Dates such as 03/04/2024: day first or month first? Pass `date_order`.
- Weights without a unit: kilograms or pounds? Pass `weight_unit`.
- Cardio without a place: indoor or outdoor? Pass `cardio_environment`.

Preview again after each change.

## 3. Confirm

Show the number of workouts, the first and last date, the exercises that will be created as new, and anything left out.
Wait for a yes.

## 4. Import

Call `import_history` with the same source and the confirmed `mappings`:

- `map` with an `exercise_id` for a known exercise
- `create` only when the user wants a new exercise
- `ignore` to leave it out

The same import can be run again safely. Workouts that are already there are not added twice.

## 5. Report

Say how many were saved, how many were skipped and why, and list any errors. FIT and GPX files give a summary, not the
map.
