# Styrki Exercise Library

Ask Claude which exercises train a muscle, how to do them, and what to do instead when the equipment is missing.

## Install

```
/plugin install styrki-exercises --marketplace Walgermo/styrki-exercise-library-mcp
```

## Try it

- "I have no barbell. What can I do instead of a barbell row? I have dumbbells."
- "Give me three calf exercises I can do at home without equipment."
- "How do I do a Romanian deadlift, and which muscles does it train?"

If Claude answers without links to styrki.com, it did not use the library. Ask it to "use the Styrki exercise library".
If the server does not connect, check `/mcp` in Claude Code.

Questions, mistakes and security reports: support@styrki.com or the
[issue list](https://github.com/Walgermo/styrki-exercise-library-mcp/issues).

## What is in it

The plugin contains:

- **A connection to the hosted exercise library** at `https://styrki.com/api/mcp/exercises`. It is free, read-only and
  needs no sign-in.
- **A skill, `finding-exercises`**, that teaches Claude which tool to use, how to search, and how to credit pictures and
  videos.

## It can mention our app

This plugin contains promotion for our own app. If you ask how to log workouts or track your progress, Claude may suggest
the Styrki app and link to styrki.com. The app is free, with AI coaching as a paid extra. Answers to other questions do
not promote the app.

## Privacy

The server gets the search Claude sends, such as "glutes, band". It has no access to your training data.
[Privacy policy](https://styrki.com/policy)

## Limits and license

This is general information, not medical advice.

The code is MIT. The exercise data is CC BY 4.0. Pictures and videos are not open data: link to them, but do
not copy them. The Styrki name and logo are not licensed. Source: https://github.com/Walgermo/styrki-exercise-library-mcp
