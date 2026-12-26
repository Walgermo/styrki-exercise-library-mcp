import type { Exercise } from "./data.js"
import { equipmentTarget, liftAlias, liftTerm, muscleTargets, normalize } from "./vocabulary.js"

export type SearchFilters = {
  query?: string
  muscle?: string
  include_secondary?: boolean
  equipment?: string
  movement_pattern?: string
  limit?: number
}

function prepare(exercise: Exercise) {
  const name = normalize(exercise.name)
  return {
    exercise,
    name,
    words: name.split(" "),
    compact: name.replaceAll(" ", ""),
    equipment: normalize(exercise.equipment),
    primary: exercise.primary_muscles.map((m) => m.toLowerCase()),
    secondary: exercise.secondary_muscles.map((m) => m.toLowerCase()),
  }
}

type Entry = ReturnType<typeof prepare>
type Hit = { exercise: Exercise; score: number }

function page(hits: Hit[], limit: number) {
  hits.sort((a, b) => b.score - a.score || a.exercise.name.localeCompare(b.exercise.name))
  return { exercises: hits.slice(0, limit).map(({ exercise }) => exercise), truncated: hits.length > limit }
}

function nameScorer(query: string) {
  const wanted = liftTerm(query)
  const alias = liftAlias(query)
  const words = wanted.split(" ")
  const compact = wanted.replaceAll(" ", "")
  return (entry: Entry) => {
    if (!wanted) return 0
    if (entry.name === wanted) return 100
    if (entry.exercise.name === alias) return 90
    if (entry.name.startsWith(`${wanted} `)) return 70
    if (words.every((word) => entry.words.includes(word))) return 60
    return entry.compact.includes(compact) ? 40 : 0
  }
}

export class ExerciseLibrary {
  private readonly entries: Entry[]
  private readonly exact = new Map<string, Exercise>()

  constructor(readonly exercises: Exercise[]) {
    this.entries = exercises.map(prepare)
    for (const { exercise, name } of this.entries) {
      // Keep the first match when punctuation makes two keys identical.
      for (const key of [name, normalize(exercise.slug)]) {
        if (!this.exact.has(key)) this.exact.set(key, exercise)
      }
    }
  }

  search(filters: SearchFilters) {
    const { query, muscle, include_secondary, equipment, movement_pattern, limit = 10 } = filters
    const targets = muscle ? muscleTargets(muscle) : null
    const gear = equipment ? equipmentTarget(equipment) : null
    const rank = query ? nameScorer(query) : null
    const hits: Hit[] = []
    for (const entry of this.entries) {
      if (gear !== null && entry.equipment !== gear) continue
      if (movement_pattern && entry.exercise.movement_pattern !== movement_pattern) continue
      if (targets && !targets.some((m) => entry.primary.includes(m) || (include_secondary && entry.secondary.includes(m)))) continue
      const score = rank ? rank(entry) : 1
      if (score > 0) hits.push({ exercise: entry.exercise, score })
    }
    return page(hits, limit)
  }

  /** By slug, by exact name, by common lift name, or by a name that only one exercise matches. */
  find(value: string): Exercise | null {
    const exact = this.exact.get(normalize(value))
    if (exact) return exact
    const alias = liftAlias(value)
    const known = alias && this.exact.get(normalize(alias))
    if (known) return known
    const { exercises, truncated } = this.search({ query: value, limit: 1 })
    return truncated ? null : (exercises[0] ?? null)
  }

  /** Score each eligible exercise once, before sorting the substitutes. */
  similar(original: Exercise, equipment?: string, limit = 8) {
    const gear = equipment ? equipmentTarget(equipment) : null
    const primary = new Set(original.primary_muscles)
    const secondary = new Set(original.secondary_muscles)
    const hits: Hit[] = []
    for (const { exercise, equipment: label } of this.entries) {
      if (exercise === original || (gear !== null && label !== gear)) continue
      let score = 0
      for (const muscle of exercise.primary_muscles) if (primary.has(muscle)) score += 100
      if (!score) continue
      for (const muscle of exercise.secondary_muscles) if (primary.has(muscle)) score += 25
      for (const muscle of exercise.primary_muscles) if (secondary.has(muscle)) score += 40
      if (exercise.movement_pattern === original.movement_pattern) score += 50
      if (exercise.equipment === original.equipment) score += 10
      if (exercise.is_unilateral === original.is_unilateral) score += 5
      hits.push({ exercise, score })
    }
    return page(hits, limit)
  }
}
