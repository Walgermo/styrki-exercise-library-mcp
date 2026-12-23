import { readFileSync, readdirSync } from "node:fs"
import { expect, test } from "vitest"

const root = new URL("../", import.meta.url)
const read = (path: string) => readFileSync(new URL(path, root), "utf8")
const json = (path: string) => JSON.parse(read(path))

const SKIP = new Set(["node_modules", "dist", ".git", "package-lock.json"])
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => `${f.parentPath}/${f.name}`.slice(root.pathname.length).replace(/^\/+/, ""))
  .filter((path) => !path.split("/").some((part) => SKIP.has(part)))

test("only the public support address appears", () => {
  const found = files.flatMap((path) => read(path).match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? [])
  expect([...new Set(found)]).toEqual(["support@styrki.com"])
})

test("no paths from someone's computer", () => {
  expect(files.filter((path) => /\/(Users|home|private)\/[a-z]/.test(read(path)) && !path.startsWith("test/"))).toEqual([])
})

test("package, data, changelog and registry file carry the same version and name", () => {
  const pkg = json("package.json")
  const server = json("server.json")
  expect(json("data/exercises.json").version).toBe(pkg.version)
  expect(server.version).toBe(pkg.version)
  expect(server.name).toBe(pkg.mcpName)
  expect(server.description.length).toBeLessThanOrEqual(100)
  expect(json("plugins/styrki-exercises/.claude-plugin/plugin.json").version).toBe(pkg.version)
  expect(read("CHANGELOG.md")).toContain(`## ${pkg.version} (${json("data/exercises.json").date})`)
})

test("the credit line is the same everywhere", () => {
  const { attribution } = json("data/exercises.json")
  for (const path of ["README.md", "LICENSE-DATA"]) expect(read(path)).toContain(attribution)
})

test("the exercise count in the README is right", () => {
  expect(read("README.md")).toContain(`${json("data/exercises.json").exercises.length} exercises`)
})

test("the skills in the member plugin only name tools that exist", () => {
  const dir = "plugins/styrki/skills"
  // Tools of https://styrki.com/api/mcp that the skills use. Update together with the server.
  const tools = `activate_program cancel_planned_workout create_program generate_cardio_prescription generate_program_blueprint
    generate_session_prescription get_active_program get_cardio_sessions get_exercise_history get_personal_best_history
    get_personal_bests get_plan_workout_quota get_planned_workouts get_progression get_recent_sessions get_recovery_vitals
    get_sleep_summary get_styrki_score get_training_profile get_volume_summary get_weekly_progress import_history
    list_frequent_exercises log_cardio_session log_session pause_program plan_workout preview_history_import resume_program
    search_exercises skip_program undo_skip_program update_planned_workout`.split(/\s+/)
  const named = readdirSync(new URL(dir, root)).flatMap(
    (skill) =>
      read(`${dir}/${skill}/SKILL.md`).match(
        /\b(?:get|list|search|log|plan|update|cancel|create|activate|pause|resume|skip|undo|generate|preview|import)_[a-z_]+\b/g,
      ) ?? [],
  )
  expect([...new Set(named)].sort()).toEqual(tools.sort())
})
