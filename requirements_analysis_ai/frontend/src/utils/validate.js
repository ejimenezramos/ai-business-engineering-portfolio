// Same limits as the backend (api/routes.py and MAX_REQUIREMENTS_CHARS).
export const MIN_CHARS = 10
export const MAX_CHARS = 8000

export function validateRequirements(text) {
  const value = text.trim()
  if (!value) return 'Enter the business requirements to start the analysis.'
  if (value.length < MIN_CHARS || !/\p{L}/u.test(value)) {
    return 'Describe the requirements in at least one sentence.'
  }
  if (value.length > MAX_CHARS) {
    const extra = (value.length - MAX_CHARS).toLocaleString('en')
    return `The text is ${extra} characters over the limit. Shorten it or split it into parts.`
  }
  return null
}
