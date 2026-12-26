import { Client } from "@modelcontextprotocol/client"
import { SkillsClient } from "@modelcontextprotocol/client/ext/skills"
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
  for (const tool of tools) {
    expect(tool.annotations?.readOnlyHint).toBe(true)
    expect(tool.annotations?.title).toBe(tool.title)
  }
})

test("search combines muscle and equipment", async () => {
  const { data } = await call("search_exercises", { muscle: "hamstrings", equipment: "Band" })
  expect(data.exercises.length).toBeGreaterThan(0)
  for (const e of data.exercises as Row[]) {
    expect(e.primary_muscles).toContain("Hamstrings")
    expect(e.equipment).toBe("Resistance band")
  }
})

test("hamstrings and inner thighs are two muscles, and the old group name finds both", async () => {
  const ids = async (muscle: string) =>
    ((await call("search_exercises", { muscle, equipment: "Machine", limit: 25 })).data.exercises as Row[]).map((e) => e.id)
  expect(await ids("hamstrings")).not.toContain("hip-adduction-machine")
  expect(await ids("inner thighs")).toContain("hip-adduction-machine")
  expect(await ids("Posterior thighs")).toEqual(expect.arrayContaining(["hip-adduction-machine", "seated-leg-curl"]))
})

test("search puts the common lift first and reports a cut list", async () => {
  const { data } = await call("search_exercises", { query: "bench press", limit: 1 })
  expect(data.exercises[0].id).toBe("barbell-bench-press")
  const chest = await call("search_exercises", { muscle: "Chest", limit: 1 })
  expect(chest.data.truncated).toBe(true)
})

const commonLifts = [
  ["flat bench", "Barbell Bench Press"],
  ["flat bench press", "Barbell Bench Press"],
  ["barbell back squat", "Barbell Squat"],
  ["shoulder press", "Barbell Overhead Press"],
  ["back squat", "Barbell Squat"],
  ["bench press", "Barbell Bench Press"],
  ["pullup", "Pull-ups"],
  ["pull up", "Pull-ups"],
  ["pull-ups", "Pull-ups"],
  ["pushups", "Push-Up"],
  ["chin up", "Chin-Up"],
] as const

test.each(commonLifts)("search and details agree on %s", async (query, expected) => {
  const { data } = await call("search_exercises", { query, limit: 1 })
  const first = data.exercises[0] as Row
  expect(first.name).toBe(expected)
  const detail = await call("get_exercise", { exercise: query })
  expect(detail.data.exercise.id).toBe(first.id)
})

test("pullup still finds variants and respects equipment filters", async () => {
  const { data } = await call("search_exercises", { query: "pullup", limit: 1 })
  expect(data.truncated).toBe(true)
  const filtered = await call("search_exercises", { query: "flat bench", equipment: "Dumbbell" })
  expect(filtered.data.exercises.some((e: Row) => e.name === "Barbell Bench Press")).toBe(false)
})

// The normal test suite stays offline. Compare public page slugs since server IDs differ.
if (process.env.STYRKI_CHECK_HOSTED === "1") {
  test.each(commonLifts)("hosted search agrees with the local first choice for %s", async (query) => {
    const args = { query, limit: 1 }
    const local = await call("search_exercises", args)
    const response = await fetch("https://styrki.com/api/mcp/exercises", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "search_exercises", arguments: args } }),
      signal: AbortSignal.timeout(15000),
    })
    expect(response.status).toBe(200)
    const body = await response.json() as { result?: { structuredContent?: { exercises: Row[] } } }
    const hosted = body.result?.structuredContent?.exercises[0]
    expect(hosted?.name).toBe(local.data.exercises[0].name)
    expect(new URL(hosted!.page_url).pathname).toBe(new URL(local.data.exercises[0].page_url).pathname)
  }, 20000)
}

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

test("find_similar_exercises says when the list is cut", async () => {
  expect((await call("find_similar_exercises", { exercise: "Pull-ups", limit: 1 })).data.truncated).toBe(true)
  const few = await call("find_similar_exercises", { exercise: "Pull-ups", equipment: "Kettlebell", limit: 20 })
  expect(few.data.alternatives.length).toBeLessThan(20)
  expect(few.data.truncated).toBe(false)
})

test("hands out one skill with every file it points to", async () => {
  const skills = new SkillsClient(client)
  const { skills: entries } = await skills.list()
  expect(entries.map((e) => e.frontmatter.name)).toEqual(["finding-exercises"])
  const uris = (entries[0]!.resources as { uri: string }[]).map((r) => r.uri)
  expect(uris.map((u) => u.split("finding-exercises/")[1]).sort()).toEqual(["SKILL.md", "references/vocabulary.md"])
  const { tools } = await client.listTools()
  const body = ((await client.readResource({ uri: entries[0]!.uri })).contents[0] as { text: string }).text
  for (const { name } of tools) expect(body).toContain(name)
})

test("the words in the skill are the words in the data", async () => {
  const words = JSON.parse(((await client.readResource({ uri: "styrki://exercises/filter-words" })).contents[0] as { text: string }).text)
  const uri = "skill://finding-exercises/references/vocabulary.md"
  const text = ((await client.readResource({ uri })).contents[0] as { text: string }).text
  expect(words.muscles).toEqual(expect.arrayContaining(["Hamstrings", "Adductors", "Calves", "Shins"]))
  const known = ["Other", "Cardio"] // Too vague to be worth searching for.
  for (const word of [...words.muscles, ...words.equipment, ...words.movement_patterns]) if (!known.includes(word)) expect(text).toContain(word)
})

test("an exercise can be read by its id, and an unknown id is an error", async () => {
  const { contents } = await client.readResource({ uri: "styrki://exercises/by-id/barbell-deadlift" })
  expect(JSON.parse((contents[0] as { text: string }).text).exercise.name).toBe("Barbell Deadlift")
  await expect(client.readResource({ uri: "styrki://exercises/by-id/moon-walk" })).rejects.toThrow("No exercise has the id")
})
