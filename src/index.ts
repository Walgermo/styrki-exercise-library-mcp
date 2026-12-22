#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { loadDataset } from "./data.js"
import { ExerciseLibrary } from "./library.js"
import { createServer } from "./server.js"

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string }
const library = new ExerciseLibrary(loadDataset().exercises)

serveStdio(() => createServer(library, version))
