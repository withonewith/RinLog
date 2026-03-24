export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\sㄱ-힣-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
