/** The words people use for muscles and equipment, mapped to the words in the data. */

export const MOVEMENT_PATTERNS = ["squat", "press", "hinge", "pull", "accessory", "isolation"] as const

const ARMS = ["Biceps", "Triceps", "Forearms"]
const LEGS = ["Quads", "Glutes", "Hamstrings", "Adductors", "Calves", "Shins", "Hip flexor"]
const UPPER_BODY = ["Chest", "Back", "Shoulders", ...ARMS, "Neck"]

const MUSCLES: Record<string, string[]> = {
  quadriceps: ["Quads"],
  hamstring: ["Hamstrings"],
  adductor: ["Adductors"],
  "inner thigh": ["Adductors"],
  "inner thighs": ["Adductors"],
  "posterior thighs": ["Hamstrings", "Adductors"],
  calf: ["Calves"],
  shin: ["Shins"],
  tibialis: ["Shins"],
  "lower legs": ["Calves", "Shins"],
  core: ["Abs"],
  abdominals: ["Abs"],
  lats: ["Back"],
  delts: ["Shoulders"],
  deltoids: ["Shoulders"],
  pecs: ["Chest"],
  pectorals: ["Chest"],
  "hip flexors": ["Hip flexor"],
  arms: ARMS,
  legs: LEGS,
  "lower body": LEGS,
  "upper body": UPPER_BODY,
  push: ["Chest", "Shoulders", "Triceps"],
  pull: ["Back", "Biceps", "Forearms"],
  "full body": [...UPPER_BODY, ...LEGS, "Abs"],
}

const EQUIPMENT: Record<string, string> = {
  bodyweight: "body weight",
  cable: "cable machine",
  band: "resistance band",
}

/** Other names for common lifts, for searches that are not part of the exercise name. */
const LIFTS: Record<string, string> = {
  squat: "Barbell Squat",
  "back squat": "Barbell Squat",
  "barbell back squat": "Barbell Squat",
  bench: "Barbell Bench Press",
  "bench press": "Barbell Bench Press",
  "flat bench": "Barbell Bench Press",
  "flat bench press": "Barbell Bench Press",
  deadlift: "Barbell Deadlift",
  "conventional deadlift": "Barbell Deadlift",
  ohp: "Barbell Overhead Press",
  "overhead press": "Barbell Overhead Press",
  "military press": "Barbell Overhead Press",
  "shoulder press": "Barbell Overhead Press",
  "pull up": "Pull-ups",
  "push up": "Push-Up",
  "chin up": "Chin-Up",
  rdl: "Barbell Romanian Deadlift",
  "romanian deadlift": "Barbell Romanian Deadlift",
  "barbell row": "Barbell Bent Over Row",
  "bent over row": "Barbell Bent Over Row",
}

/** Lower case, with every run of spaces and punctuation turned into one space. */
export function normalize(text: string): string {
  return text.toLowerCase().replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
}

function lookUp<T>(table: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(table, key) ? table[key] : undefined
}

/** "inner thighs" → ["adductors"], in lower case for comparing. */
export function muscleTargets(label: string): string[] {
  const key = normalize(label)
  return (lookUp(MUSCLES, key) ?? [key]).map((muscle) => muscle.toLowerCase())
}

export function equipmentTarget(label: string): string {
  const key = normalize(label)
  return lookUp(EQUIPMENT, key) ?? key
}

/** Keep the entire family searchable for spellings like "pullup" and "pull ups". */
export function liftTerm(query: string): string {
  return normalize(query).replace(/^(pull|push|chin) ?ups?$/, "$1 up")
}

export function liftAlias(query: string): string | undefined {
  return lookUp(LIFTS, liftTerm(query))
}

/** Everything the search filters accept, for assistants that want to look before they search. */
export function filterWords(exercises: { primary_muscles: string[]; equipment: string }[]) {
  const sorted = (values: string[]) => [...new Set(values)].sort()
  return {
    muscles: sorted(exercises.flatMap((e) => e.primary_muscles)),
    other_muscle_words: MUSCLES,
    equipment: sorted(exercises.map((e) => e.equipment)),
    movement_patterns: MOVEMENT_PATTERNS,
  }
}
