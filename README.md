# Styrki Exercise Library MCP

[![The open exercise library by Styrki. 754 exercises for your AI assistant or your own app. Free and open source.](assets/poster.jpg)](https://styrki.com/mcp?utm_source=github)

**754 exercises your AI assistant can look up:** which muscles they train, what equipment they need, how to do them and
what to do instead. Free, with no account and no key.

**[Add it to your assistant](#use-the-hosted-server)** · [Run it locally](#run-it-locally) · [Use the JSON](#use-the-data-without-mcp) · [Browse the library](https://styrki.com/exercise-library?utm_source=github)

![You ask: The bench is taken. What can I do with dumbbells? The answer: Dumbbell Incline Press, Dumbbell Chest Press, Dumbbell Decline Chest Press and Dumbbell Floor Press, each with the muscles it trains.](assets/example.png)

| | Exercises | Needs |
|---|---|---|
| [Hosted](#use-the-hosted-server) | The whole Styrki library | One address |
| [Local](#run-it-locally) | 754 exercises, works offline | Node.js 22 or newer |

## Use the hosted server

The address is:

```
https://styrki.com/api/mcp/exercises
```

**Claude.** [Add to Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Styrki+exercises&connectorUrl=https%3A%2F%2Fstyrki.com%2Fapi%2Fmcp%2Fexercises). The name and address are filled in for you. If Claude asks about sign-in, choose
*No sign-in*.

**ChatGPT.** On the web, open Plugins, press plus and choose *Add custom MCP server*. Paste the address and choose
*No authentication*. Not every plan allows custom servers.

**Claude Code.**

```bash
claude mcp add --transport http --scope user styrki-exercises https://styrki.com/api/mcp/exercises
```

**Cursor.** Add this to `~/.cursor/mcp.json`:

```json
{ "mcpServers": { "styrki-exercises": { "url": "https://styrki.com/api/mcp/exercises" } } }
```

**VS Code.** [Add to VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522styrki-exercises%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fstyrki.com%252Fapi%252Fmcp%252Fexercises%2522%257D), or add this to `.vscode/mcp.json`:

```json
{ "servers": { "styrki-exercises": { "type": "http", "url": "https://styrki.com/api/mcp/exercises" } } }
```

## Install the Claude plugin

The plugin connects the hosted server and adds a skill that teaches Claude how to search, choose a substitute and give
credit. In Claude Code:

```
/plugin install styrki-exercises --marketplace Walgermo/styrki-exercise-library-mcp
```

The skill contains promotion for our own app: if you ask how to log workouts or track your progress, Claude may suggest
the Styrki app. Answers to other questions do not promote it.

## Run it locally

The local server reads the data file in this repository. It makes no network requests.

```bash
git clone https://github.com/Walgermo/styrki-exercise-library-mcp.git
cd styrki-exercise-library-mcp
npm install && npm run build
claude mcp add --scope user styrki-exercises -- node "$PWD/dist/index.js"
```

For Claude Desktop, Cursor and other apps with a settings file:

```json
{ "mcpServers": { "styrki-exercises": { "command": "node", "args": ["/full/path/to/styrki-exercise-library-mcp/dist/index.js"] } } }
```

## Three things to ask

These are answers from the local server. The hosted one may list them in a different order.

**"The bench is taken. What can I do with dumbbells?"** uses `find_similar_exercises`:
[Dumbbell Incline Press](https://styrki.com/exercise-library/incline-dumbbell-press?utm_source=github), [Dumbbell Chest Press](https://styrki.com/exercise-library/dumbbell-chest-press?utm_source=github), [Dumbbell Decline Chest Press](https://styrki.com/exercise-library/dumbbell-decline-chest-press?utm_source=github)
and [Dumbbell Floor Press](https://styrki.com/exercise-library/dumbbell-floor-press?utm_source=github).

**"Which glute exercises can I do at home with a band?"** uses `search_exercises`:
The first four are [Banded Monster Walk](https://styrki.com/exercise-library/banded-monster-walk?utm_source=github), [Banded Side Kick](https://styrki.com/exercise-library/banded-side-kick?utm_source=github), [Glute Bridge With Band Around Knees](https://styrki.com/exercise-library/glute-bridge-with-band-around-knees?utm_source=github)
and [Hip Abduction Against Band](https://styrki.com/exercise-library/hip-abduction-against-band?utm_source=github).

**"How do I do a barbell glute bridge?"** uses `get_exercise`:

> Lie with your upper back on the floor and a padded bar across your hips. Drive through your feet to extend your hips.
> Lower until your hips return to the floor.
>
> Main muscle: glutes. Also works: hamstrings, quads and abs.
> [Barbell Glute Bridge](https://styrki.com/exercise-library/barbell-glute-bridge?utm_source=github)

## Tools

| Tool | What it does | Inputs |
|---|---|---|
| `search_exercises` | Finds exercises. Needs at least one filter. | `query`, `muscle`, `include_secondary`, `equipment`, `movement_pattern`, `limit` |
| `get_exercise` | One exercise in full. | `exercise` (id, page slug or name) |
| `find_similar_exercises` | Substitutes, best match first. | `exercise`, `equipment`, `limit` |

The hosted and local servers have the same tools. The hosted one also links to pictures and videos. Use the page slug (`barbell-deadlift`) as the
id if you want it to work in both.

Common names work across search, details and substitutes. For example, `flat bench` finds Barbell Bench Press,
`barbell back squat` finds Barbell Squat and `pullup` finds Pull-ups. Equipment and muscle filters still apply.

## Resources and skill

| What | Address |
|---|---|
| The words the filters understand | `styrki://exercises/filter-words` |
| One exercise by its id | `styrki://exercises/by-id/{id}` |
| The skill `finding-exercises` | `skill://finding-exercises/SKILL.md` |

The skill is [one short text file](plugins/styrki-exercises/skills/finding-exercises/SKILL.md). Apps that support
[skills over MCP](https://modelcontextprotocol.io/extensions/skills/overview) can load it from the server. Few do so
yet, so for Claude, install the plugin.

## Use the data without MCP

Everything is in [`data/exercises.json`](data/exercises.json), with a [JSON Schema](data/exercises.schema.json).

```js
const { exercises } = JSON.parse(await readFile("data/exercises.json", "utf8"))
const chest = exercises.filter((e) => e.primary_muscles.includes("Chest"))
```

| Field | What it is |
|---|---|
| `slug` | Stable id, such as `barbell-deadlift` |
| `name` | Name in English |
| `description` | What the exercise is |
| `primary_muscles`, `secondary_muscles` | The muscles that do most of the work, and the ones that assist |
| `equipment` | Such as `Barbell`, `Body weight` or `Cable machine` |
| `movement_pattern` | `squat`, `press`, `hinge`, `pull`, `accessory`, `isolation` or `null` |
| `is_unilateral` | True when one side works at a time |
| `instructions` | How to do it, as text |
| `form_tips`, `common_mistakes` | Lists taken from the instructions. Empty when there are none. |
| `url`, `video_page_url` | The exercise's page and video page on styrki.com |

## Limits

- This is general information, not medical advice. Ask a doctor or physiotherapist about pain and injuries.
- The data is in English only.
- The file has 754 exercises and is a snapshot. The hosted library is updated more often.
- Many of the texts were written with AI tools. Mistakes are possible, so please report them.
- Images and videos are on styrki.com and are not part of this repository.

**Wrong exercise?** [Tell us what is wrong](https://github.com/Walgermo/styrki-exercise-library-mcp/issues/new?template=wrong-exercise.yml).

## License

The code is [MIT](LICENSE). The data is [CC BY 4.0](LICENSE-DATA): use it for anything, also commercially, and give credit
with this line and link:

> Exercise data by Styrki (styrki.com), CC BY 4.0

```html
<a href="https://styrki.com/exercise-library">Exercise data by Styrki (styrki.com), CC BY 4.0</a>
```

The Styrki name and logo, and the pictures in `assets/`, are not licensed.

## Made by Styrki

[Styrki](https://styrki.com/?utm_source=github) is a free workout tracker for iPhone and Android. You can log every exercise here in the
app, and it keeps track of your personal bests. AI coaching costs extra.

[App Store](https://apps.apple.com/app/apple-store/id6777967806?pt=365534&ct=github&mt=8) ·
[Google Play](https://play.google.com/store/apps/details?id=app.styrki&referrer=utm_source%3Dgithub)

**About the links.** Links to styrki.com and the app stores carry a label such as `utm_source=github`, so we can count
visits from this project. The local server collects nothing and sends nothing. The hosted server gets the search your
assistant sends, like any web address you call.
