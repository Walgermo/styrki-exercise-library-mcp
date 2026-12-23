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
