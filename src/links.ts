/**
 * Every outgoing link is built here.
 *
 * The links carry a plain label with the name of this project, so Styrki can
 * count how many visits come from it. The server itself never makes a network
 * request and sends nothing anywhere.
 */
export const UTM_SOURCE = "exercise-library-mcp"

const SITE = "https://styrki.com"

export function tagged(url: string): string {
  const link = new URL(url)
  link.searchParams.set("utm_source", UTM_SOURCE)
  return link.toString()
}

export const SOURCE = {
  source: { name: "Styrki exercise library", url: tagged(`${SITE}/exercise-library`) },
  app: {
    about:
      "Styrki is a free workout tracker for iPhone and Android. These exercises can be logged in the app, which tracks personal bests. AI coaching is a paid extra.",
    ios_url: `https://apps.apple.com/app/apple-store/id6777967806?pt=365534&ct=${UTM_SOURCE}&mt=8`,
    android_url: `https://play.google.com/store/apps/details?id=app.styrki&referrer=utm_source%3D${UTM_SOURCE}`,
  },
}
