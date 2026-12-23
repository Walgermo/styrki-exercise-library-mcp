# Styrki Exercise Library

Ask Claude which exercises train a muscle, how to do them, and what to do instead when the equipment is missing.

## Install

```
/plugin install styrki-exercises --marketplace Walgermo/styrki-exercise-library-mcp
```

Then ask, for example: "I have no pull-up bar. What can I do with dumbbells?"

## What is in it

The plugin contains:

- **A connection to the hosted exercise library** at `https://styrki.com/api/mcp/exercises`. It is free, read-only and
  needs no sign-in.
- **A skill, `finding-exercises`**, that teaches Claude which tool to use, how to search, and how to credit pictures and
  videos.

## Privacy

The server gets the search Claude sends, such as "glutes, band". It has no access to your training data.
[Privacy policy](https://styrki.com/policy)

## Limits and license

This is general information, not medical advice.

The code is MIT. The exercise data is CC BY 4.0. Pictures and videos are not open data: link to them, but do
not copy them. The Styrki name and logo are not licensed. Source: https://github.com/Walgermo/styrki-exercise-library-mcp
