# Changelog

The version in `data/exercises.json` follows the package version.
A new major version means a field was removed or changed its meaning.

## 2.0.1 (2026-12-23)

- Conan's Wheel: the description, steps, tips and mistakes described an ab wheel rollout. They now describe the
  strongman event, where you carry a loaded bar in the crook of your elbows and walk in a circle.

## 2.0.0 (2026-12-23)

- **New muscle names in the data and the answers.** `Posterior thighs` is now `Hamstrings` or `Adductors`, and
  `Lower legs` is now `Calves` or `Shins`, depending on what the exercise trains. Search still understands the old names.
- `find_similar_exercises` has `truncated`, which is true when there are more substitutes than it returned.
- The plugin says openly that it may suggest the Styrki app when someone asks how to log or track training.
- The tools give their name in `annotations.title` too, which Anthropic's directory reads.
- Heel Walk: the description, steps, tips and mistakes described walking on the toes. They now describe walking on the
  heels.

## 1.1.0 (2026-12-23)

- A skill, `finding-exercises`, that teaches an assistant how to use the tools. The server hands it out to apps that
  support skills over MCP.
- Two resources: the words the filters understand, and every exercise by its id.
- A Claude plugin with the skill and the hosted server.
- Answers no longer carry a text about the Styrki app and store links (`app`).
- The exercise data has not changed.

## 1.0.0 (2026-12-23)

- First version: 754 exercises, data exported on 2026-12-23.
- Three tools: `search_exercises`, `get_exercise` and `find_similar_exercises`.
