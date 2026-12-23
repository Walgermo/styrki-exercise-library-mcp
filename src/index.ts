#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { loadSkills } from "@modelcontextprotocol/server/ext/skills/node"
import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { fileURLToPath } from "node:url"
import { loadDataset } from "./data.js"
import { ExerciseLibrary } from "./library.js"
import { createServer } from "./server.js"

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string }
const library = new ExerciseLibrary(loadDataset().exercises)
// The plugin folder holds the only copy of the skill.
const skills = await loadSkills(fileURLToPath(new URL("../plugins/styrki-exercises/skills", import.meta.url)), { strict: true })

serveStdio(() => createServer(library, version, skills))
