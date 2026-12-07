export type TocItem = {
  id: string
  text: string
  level: 2 | 3
}

export function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "section"
}

export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split(/\r?\n/)
  const items: TocItem[] = []
  const counts = new Map<string, number>()
  let inCodeBlock = false

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCodeBlock = !inCodeBlock
      continue
    }
    if (inCodeBlock) continue

    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/)
    if (!match) continue

    const level = match[1].length as 2 | 3
    const rawText = match[2].replace(/`([^`]+)`/g, "$1").trim()
    const baseId = slugifyHeading(rawText)
    const count = counts.get(baseId) ?? 0
    counts.set(baseId, count + 1)
    const id = count === 0 ? baseId : `${baseId}-${count}`

    items.push({ id, text: rawText, level })
  }

  return items
}
