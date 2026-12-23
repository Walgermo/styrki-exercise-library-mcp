import type { Exercise } from "./data.js"
import { equipmentTarget, liftAlias, muscleTargets, normalize } from "./vocabulary.js"

export type SearchFilters = {
  query?: string
  muscle?: string
  include_secondary?: boolean
  equipment?: string
  movement_pattern?: string
  limit?: number
}

const hasAny = (muscles: string[], targets: string[]) => muscles.some((m) => targets.includes(m.toLowerCase()))
const shared = (a: string[], b: string[]) => a.filter((m) => b.includes(m)).length

function matchesEquipment(exercise: Exercise, label: string | undefined): boolean {
  return !label || normalize(exercise.equipment) === equipmentTarget(label)
}

/** 0 is no match. Higher is closer. */
function nameScore(query: string, name: string): number {
  const wanted = normalize(query)
  const actual = normalize(name)
  if (!wanted) return 0
  if (actual === wanted) return 100
  if (liftAlias(query) === name) return 90
  const words = actual.split(" ")
  if (actual.startsWith(`${wanted} `)) return 70
  if (wanted.split(" ").every((word) => words.includes(word))) return 60
  // "pullup" finds "Pull-ups".
  return actual.replaceAll(" ", "").includes(wanted.replaceAll(" ", "")) ? 40 : 0
}

export class ExerciseLibrary {
  constructor(readonly exercises: Exercise[]) {}

  search(filters: SearchFilters): { exercises: Exercise[]; truncated: boolean } {
    const { query, muscle, include_secondary, equipment, movement_pattern, limit = 10 } = filters
    const targets = muscle ? muscleTargets(muscle) : null
    const hits = this.exercises
      .filter(
        (e) =>
          (!targets || hasAny(e.primary_muscles, targets) || (include_secondary && hasAny(e.secondary_muscles, targets))) &&
          matchesEquipment(e, equipment) &&
          (!movement_pattern || e.movement_pattern === movement_pattern),
      )
      .map((exercise) => ({ exercise, score: query ? nameScore(query, exercise.name) : 1 }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || a.exercise.name.localeCompare(b.exercise.name))
    return { exercises: hits.slice(0, limit).map(({ exercise }) => exercise), truncated: hits.length > limit }
  }

  /** By slug, by exact name, by common lift name, or by a name that only one exercise matches. */
  find(value: string): Exercise | null {
    const wanted = normalize(value)
    const name = liftAlias(value)
    const exact = this.exercises.find((e) => normalize(e.slug) === wanted || normalize(e.name) === wanted)
    if (exact) return exact
    const known = this.exercises.find((e) => e.name === name)
    if (known) return known
    const { exercises, truncated } = this.search({ query: value, limit: 1 })
    return truncated ? null : (exercises[0] ?? null)
  }

  /** Exercises that share a main muscle, best match first. */
  similar(original: Exercise, equipment?: string, limit = 8): { exercises: Exercise[]; truncated: boolean } {
    const score = (e: Exercise) =>
      100 * shared(e.primary_muscles, original.primary_muscles) +
      25 * shared(e.secondary_muscles, original.primary_muscles) +
      40 * shared(e.primary_muscles, original.secondary_muscles) +
      (e.movement_pattern === original.movement_pattern ? 50 : 0) +
      (e.equipment === original.equipment ? 10 : 0) +
      (e.is_unilateral === original.is_unilateral ? 5 : 0)
    const hits = this.exercises
      .filter((e) => e !== original && shared(e.primary_muscles, original.primary_muscles) > 0 && matchesEquipment(e, equipment))
      .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name))
    return { exercises: hits.slice(0, limit), truncated: hits.length > limit }
  }
}
