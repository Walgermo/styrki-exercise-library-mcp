# Styrki

Let Claude read your training, plan your week and log your workouts in your own [Styrki](https://styrki.com) account.

## You need

- A Styrki account. It is free. You create it in the app for iPhone or Android.
- Styrki AI (paid) only if you want Styrki to make workouts, programs or run suggestions for you. A free account gets
  three AI workouts to try. Everything else works without it.

## Install

```
/plugin install styrki --marketplace Walgermo/styrki-exercise-library-mcp
```

Then connect and sign in to Styrki. In Claude Code, open `/mcp` and choose `styrki`.

## You choose what Claude can do

| Access | What it allows | From the start |
|---|---|---|
| Read training | Workouts, records, programs, profile, and excerpts from chats with your Styrki coach | Always on |
| Plan workouts | Add, change and remove planned workouts | On |
| Programs | Save, start, pause and skip | On |
| Log workouts | Save finished workouts and import history | On |
| Health data | Sleep, resting heart rate, HRV, body measurements | **Off** |

You can untick everything except reading. To change it later, disconnect and connect again.

## Try it

- "Plan my training for next week, based on what I have done lately."
- "Am I getting stronger in the squat?"
- "Log today's workout: bench press 80 kg, 3 sets of 5, and rows 60 kg, 3 sets of 10."
- "Here is my export from another app. Move my history to Styrki."

## What is in it

- **A connection to Styrki** at `https://styrki.com/api/mcp`.
- **Four skills** that teach Claude how to plan training, review progress, log workouts and import history. They tell Claude
  to show you what it will save, and wait for your yes, before it writes to your account.

## Privacy

Claude gets the training data it asks for with the access you gave. Styrki keeps a log of these requests. What Claude
receives is handled under Anthropic's privacy policy. Disconnect at any time in Claude or in the Styrki app.
[Styrki privacy policy](https://styrki.com/policy)

## Limits and license

This is general training information, not medical advice.

The code is MIT. The Styrki name and logo are not licensed.

Questions, mistakes and security reports: support@styrki.com or the
[issue list](https://github.com/Walgermo/styrki-exercise-library-mcp/issues). Help: https://styrki.com/help/mcp
