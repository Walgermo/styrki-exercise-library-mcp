import { Client } from "@modelcontextprotocol/client"
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio"
import { afterAll, beforeAll, expect, test } from "vitest"

/** Talks to the built server over stdio, the way an assistant does. */
const client = new Client({ name: "test", version: "1.0.0" })

beforeAll(() => client.connect(new StdioClientTransport({ command: process.execPath, args: ["dist/index.js"] })))
afterAll(() => client.close())

type Row = { id: string; name: string; primary_muscles: string[]; equipment: string; page_url: string }

async function call(name: string, args: Record<string, unknown>) {
  const result = await client.callTool({ name, arguments: args })
  return { isError: result.isError === true, data: result.structuredContent as any, text: (result.content as any)[0].text as string }
}

test("offers the same three read-only tools as the hosted server", async () => {
  const { tools } = await client.listTools()
  expect(tools.map((t) => t.name).sort()).toEqual(["find_similar_exercises", "get_exercise", "search_exercises"])
  for (const tool of tools) expect(tool.annotations?.readOnlyHint).toBe(true)
})

test("search combines muscle and equipment", async () => {
  const { data } = await call("search_exercises", { muscle: "hamstrings", equipment: "Band" })
  expect(data.exercises.length).toBeGreaterThan(0)
  for (const e of data.exercises as Row[]) {
    expect(e.primary_muscles).toContain("Posterior thighs")
    expect(e.equipment).toBe("Resistance band")
  }
})

test("search puts the common lift first and reports a cut list", async () => {
  const { data } = await call("search_exercises", { query: "bench press", limit: 1 })
  expect(data.exercises[0].id).toBe("barbell-bench-press")
  const chest = await call("search_exercises", { muscle: "Chest", limit: 1 })
  expect(chest.data.truncated).toBe(true)
})

test("search needs a filter", async () => {
  expect((await call("search_exercises", {})).isError).toBe(true)
})

test.each(["barbell-deadlift", "Barbell Deadlift", "deadlift"])("get_exercise finds %s", async (exercise) => {
  const { data, text } = await call("get_exercise", { exercise })
  expect(data.exercise.id).toBe("barbell-deadlift")
  expect(data.exercise.instructions).toBeTruthy()
  expect(data.exercise.page_url).toBe("https://styrki.com/exercise-library/barbell-deadlift?utm_source=exercise-library-mcp")
  expect(JSON.parse(text)).toEqual(data)
})

test("an unknown or unclear name is a tool error, not a guess", async () => {
  expect((await call("get_exercise", { exercise: "moon walk press" })).isError).toBe(true)
  expect((await call("get_exercise", { exercise: "press" })).isError).toBe(true)
})

test("find_similar_exercises respects the equipment and leaves out the original", async () => {
  const { data } = await call("find_similar_exercises", { exercise: "Pull-ups", equipment: "Dumbbell" })
  const any = await call("find_similar_exercises", { exercise: "Pull-ups" })
  for (const e of data.alternatives as Row[]) expect(e.equipment).toBe("Dumbbell")
  expect((any.data.alternatives as Row[]).length).toBeGreaterThan(0)
  expect((any.data.alternatives as Row[]).map((e) => e.id)).not.toContain("pull-ups")
})
