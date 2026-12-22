import { readFileSync } from "node:fs"
import { Ajv } from "ajv"
import { expect, test } from "vitest"
import { loadDataset } from "../src/data.js"

const dataset = loadDataset()
const schema = JSON.parse(readFileSync(new URL("../data/exercises.schema.json", import.meta.url), "utf8"))

test("the data follows its schema", () => {
  const ajv = new Ajv({ strictTuples: false, strictTypes: false })
  const valid = ajv.validate(schema, dataset)
  expect(ajv.errors ?? []).toEqual([])
  expect(valid).toBe(true)
})

test("slugs and names are unique", () => {
  for (const key of ["slug", "name"] as const) {
    const values = dataset.exercises.map((e) => e[key])
    expect(new Set(values).size).toBe(values.length)
  }
})

test("links point at the exercise's own page", () => {
  for (const { slug, url, video_page_url } of dataset.exercises) {
    expect(url).toBe(`https://styrki.com/exercise-library/${slug}`)
    if (video_page_url) expect(video_page_url).toBe(`${url}/video`)
  }
})

test("no muscle is both primary and secondary", () => {
  const both = dataset.exercises.filter((e) => e.primary_muscles.some((m) => e.secondary_muscles.includes(m)))
  expect(both.map((e) => e.slug)).toEqual([])
})
