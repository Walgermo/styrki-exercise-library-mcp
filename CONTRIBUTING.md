# Contributing

## Something wrong with an exercise?

[Open a data issue](https://github.com/Walgermo/styrki-exercise-library-mcp/issues/new?template=wrong-exercise.yml).
Name the exercise, what is wrong and what it should say. A source helps, but is not required.

Please do not edit `data/exercises.json` in a pull request. The file is exported from the library on styrki.com, so we
fix the exercise there and it comes back here in the next version.

Do not paste text from other exercise sites or databases, even when they are free to read.

## Code changes

You need Node.js 22.12 or newer.

```bash
npm install
npm test
npm run typecheck
```

To compare common searches against the hosted server, run `STYRKI_CHECK_HOSTED=1 npm test` in a POSIX shell.
This sends only the fixed exercise queries in the test file. The default tests work offline.

The tool names, inputs and result fields match the hosted server at `https://styrki.com/api/mcp/exercises`, so that
people can switch between them. Open an issue before you change any of them.

Your code contributions are licensed under the MIT license.
