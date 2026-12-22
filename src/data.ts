import { readFileSync } from "node:fs"

/** One exercise as stored in data/exercises.json. See data/exercises.schema.json. */
export type Exercise = {
  slug: string
  name: string
  description: string | null
  primary_muscles: string[]
  secondary_muscles: string[]
  equipment: string
  movement_pattern: string | null
  is_unilateral: boolean
  instructions: string | null
  form_tips: string[]
  common_mistakes: string[]
  url: string
  video_page_url: string | null
}

export type Dataset = {
  version: string
  date: string
  language: string
  license: string
  attribution: string
  exercises: Exercise[]
}

export function loadDataset(): Dataset {
  return JSON.parse(readFileSync(new URL("../data/exercises.json", import.meta.url), "utf8"))
}
