import { McpServer, ProtocolError, ProtocolErrorCode, ResourceTemplate } from "@modelcontextprotocol/server"
import type { SkillCatalog } from "@modelcontextprotocol/server/ext/skills"
import * as z from "zod"
import type { Exercise } from "./data.js"
import type { ExerciseLibrary } from "./library.js"
import { SOURCE, tagged } from "./links.js"
import { MOVEMENT_PATTERNS, filterWords } from "./vocabulary.js"

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

const MUSCLE = "Muscle or body region, such as Chest, Hamstrings, Calves, legs or push."
const EQUIPMENT =
  "Equipment, such as Barbell, Dumbbell, Bodyweight, Kettlebell, Cable, Machine, Band or Smith Machine."

const exerciseShape = {
  id: z.string(),
  name: z.string(),
  primary_muscles: z.array(z.string()),
  secondary_muscles: z.array(z.string()),
  equipment: z.string(),
  movement_pattern: z.string().nullable(),
  page_url: z.string().nullable(),
}
const sourceShape = {
  source: z.object({ name: z.string(), url: z.string() }),
}

const summary = (e: Exercise) => ({
  id: e.slug,
  name: e.name,
  primary_muscles: e.primary_muscles,
  secondary_muscles: e.secondary_muscles,
  equipment: e.equipment,
  movement_pattern: e.movement_pattern,
  page_url: tagged(e.url),
})

const detail = (e: Exercise) => ({
  ...summary(e),
  is_unilateral: e.is_unilateral,
  description: e.description,
  instructions: e.instructions,
  video_page_url: e.video_page_url && tagged(e.video_page_url),
})

function result(data: Record<string, unknown>) {
  const structuredContent = { ...data, ...SOURCE }
  return { structuredContent, content: [{ type: "text" as const, text: JSON.stringify(structuredContent) }] }
}

function failure(text: string) {
  return { isError: true, content: [{ type: "text" as const, text }] }
}

const notFound = (value: string) =>
  failure(`No single exercise matches "${value}". search_exercises lists the exact names.`)

export function createServer(library: ExerciseLibrary, version: string, skills: SkillCatalog): McpServer {
  const server = new McpServer(
    { name: "styrki-exercises", title: "Styrki Exercise Library", version, websiteUrl: "https://styrki.com/mcp" },
    {
      instructions:
        "Exercise library from Styrki: muscles worked, equipment, instructions and substitutes. Read-only. Every exercise has a page_url that can be linked as the source.",
      extensions: [skills],
    },
  )

  server.registerTool(
    "search_exercises",
    {
      title: "Search exercises",
      description:
        "Find exercises by name, muscle, equipment or movement pattern. At least one filter is required. truncated is true when more exercises match than were returned.",
      inputSchema: z.object({
        query: z.string().trim().min(1).max(80).optional().describe("Words from the exercise name, such as bench press."),
        muscle: z.string().trim().min(1).max(40).optional().describe(MUSCLE),
        include_secondary: z.boolean().optional().describe("Also match exercises where the muscle only assists."),
        equipment: z.string().trim().min(1).max(40).optional().describe(EQUIPMENT),
        movement_pattern: z.enum(MOVEMENT_PATTERNS).optional(),
        limit: z.number().int().min(1).max(25).optional().describe("Default 10."),
      }),
      outputSchema: z.object({ exercises: z.array(z.object(exerciseShape)), truncated: z.boolean(), ...sourceShape }),
      annotations: { ...READ_ONLY, title: "Search exercises" },
    },
    async (args) => {
      if (!args.query && !args.muscle && !args.equipment && !args.movement_pattern) {
        return failure("Give a query, muscle, equipment or movement_pattern.")
      }
      const { exercises, truncated } = library.search(args)
      return result({ exercises: exercises.map(summary), truncated })
    },
  )

  server.registerTool(
    "get_exercise",
    {
      title: "Get one exercise",
      description:
        "One exercise in full: muscles, equipment, description, step-by-step instructions, its page and its video page when there is one.",
      inputSchema: z.object({
        exercise: z.string().trim().min(1).max(120).describe("Exercise id, page slug (barbell-deadlift) or name."),
      }),
      outputSchema: z.object({
        exercise: z.object({
          ...exerciseShape,
          is_unilateral: z.boolean(),
          description: z.string().nullable(),
          instructions: z.string().nullable(),
          video_page_url: z.string().nullable(),
        }),
        ...sourceShape,
      }),
      annotations: { ...READ_ONLY, title: "Get one exercise" },
    },
    async ({ exercise }) => {
      const entry = library.find(exercise)
      return entry ? result({ exercise: detail(entry) }) : notFound(exercise)
    },
  )

  server.registerTool(
    "find_similar_exercises",
    {
      title: "Find a substitute",
      description:
        "Exercises that work the same muscles as a given one, best match first. Optional equipment filter for when the original gear is missing. truncated is true when there are more than were returned.",
      inputSchema: z.object({
        exercise: z.string().trim().min(1).max(120).describe("Exercise id, page slug or name to replace."),
        equipment: z.string().trim().min(1).max(40).optional().describe(EQUIPMENT),
        limit: z.number().int().min(1).max(20).optional().describe("Default 8."),
      }),
      outputSchema: z.object({
        original: z.object(exerciseShape),
        alternatives: z.array(z.object(exerciseShape)),
        truncated: z.boolean(),
        ...sourceShape,
      }),
      annotations: { ...READ_ONLY, title: "Find a substitute" },
    },
    async ({ exercise, equipment, limit }) => {
      const original = library.find(exercise)
      if (!original) return notFound(exercise)
      const { exercises, truncated } = library.similar(original, equipment, limit)
      return result({ original: summary(original), alternatives: exercises.map(summary), truncated })
    },
  )

  server.registerResource(
    "filter-words",
    "styrki://exercises/filter-words",
    {
      title: "Filter words",
      description: "The muscles, equipment and movement patterns that search_exercises understands.",
      mimeType: "application/json",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(filterWords(library.exercises)) }],
    }),
  )

  server.registerResource(
    "exercise",
    new ResourceTemplate("styrki://exercises/by-id/{id}", { list: undefined }),
    {
      title: "Exercise",
      description: "One exercise by its id, such as barbell-deadlift. Same content as get_exercise.",
      mimeType: "application/json",
    },
    async (uri, { id }) => {
      const entry = library.exercises.find((e) => e.slug === id)
      if (!entry) throw new ProtocolError(ProtocolErrorCode.InvalidParams, `No exercise has the id "${id}".`)
      const text = JSON.stringify({ exercise: detail(entry), ...SOURCE })
      return { contents: [{ uri: uri.href, mimeType: "application/json", text }] }
    },
  )

  return server
}
