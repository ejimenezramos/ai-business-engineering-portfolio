import {
  Coffee,
  Files,
  Hourglass,
  KeyRound,
  Moon,
  PartyPopper,
  Shuffle,
  ShieldAlert,
  Unplug,
  Users,
  Wrench,
} from 'lucide-react'

/**
 * What the user reads for each error code of the backend (domain/errors.py).
 * The title may smile; the text always says what happened and what to do.
 * `final` marks the errors that the same text cannot get past by trying again.
 */
export const ERRORS = {
  ai_unavailable: {
    title: 'Everyone wants to talk to Gemini right now',
    text: 'Google’s models are overloaded. We knocked on several doors, more than once, and nobody could take the call. It usually passes in a minute or two.',
    mood: 'busy',
    icon: Coffee,
  },
  ai_rate_limited: {
    title: 'Slow down, Gemini is taking notes',
    text: 'It accepts a limited number of requests per minute and we have just reached it. A short pause fixes it.',
    mood: 'waiting',
    icon: Hourglass,
  },
  ai_quota_exhausted: {
    title: 'We drank all of today’s Gemini',
    text: 'The free quota of this demo is used up. It fills up again every day, so please come back later. The example analysis is still open.',
    mood: 'asleep',
    icon: Moon,
    final: true,
  },
  ai_timeout: {
    title: 'Gemini is still thinking. Very deeply.',
    text: 'It took too long to answer, so we stopped waiting. Try again, or shorten the requirements to make it easier.',
    mood: 'waiting',
    icon: Hourglass,
  },
  ai_blocked: {
    title: 'Gemini would rather not discuss this',
    text: 'Its safety filters stopped the text. Rephrase the sensitive parts, keep to what the business needs, and try again.',
    mood: 'silent',
    icon: ShieldAlert,
    final: true,
  },
  ai_answer_too_long: {
    title: 'That is a whole program, not a project',
    text: 'The analysis did not fit in one answer. Split the requirements into parts and analyze them one by one.',
    mood: 'busy',
    icon: Files,
    final: true,
  },
  ai_bad_response: {
    title: 'Gemini went off script',
    text: 'It answered, but not with an analysis we can show you. Trying again usually helps. If it does not, add a little more detail.',
    mood: 'confused',
    icon: Shuffle,
  },
  ai_not_configured: {
    title: 'Somebody forgot the key',
    text: 'The server has no valid Gemini key, so there is nothing you can do from here. The owner of the demo has to fix it.',
    mood: 'silent',
    icon: KeyRound,
    final: true,
  },
  rate_limited: {
    title: 'You are on a roll',
    text: 'You have reached the number of analyses each visitor can run for now. The limit keeps this demo free for everybody.',
    mood: 'waiting',
    icon: Hourglass,
  },
  daily_limit: {
    title: 'That was a busy day',
    text: 'This demo has run all the analyses it allows itself per day. Please come back tomorrow. The example analysis is still open.',
    mood: 'asleep',
    icon: PartyPopper,
  },
  server_busy: {
    title: 'There is a small queue',
    text: 'Other people are analyzing requirements at this very moment. It will be your turn in a few seconds.',
    mood: 'waiting',
    icon: Users,
  },
  network: {
    title: 'We lost the connection',
    text: 'The server could not be reached. Check that you are online and try again.',
    mood: 'confused',
    icon: Unplug,
  },
  invalid_requirements: {
    title: 'We need a bit more to work with',
    text: 'Describe the requirements in at least one sentence.',
    mood: 'confused',
    icon: Files,
    final: true,
  },
  requirements_too_long: {
    title: 'That is a lot of requirements',
    text: 'The text is over the limit. Shorten it, or split it into parts and analyze them one by one.',
    mood: 'busy',
    icon: Files,
    final: true,
  },
  preview_only: {
    title: 'This is only a preview',
    mood: 'silent',
    icon: Wrench,
    final: true,
  },
}

const UNKNOWN = {
  title: 'Something tripped on our side',
  text: 'The server failed in a way we did not expect. Your requirements had nothing to do with it. Try again.',
  mood: 'confused',
  icon: Wrench,
}

export const errorCopy = ({ code, message }) => {
  const copy = ERRORS[code] ?? UNKNOWN
  return { ...copy, text: copy.text ?? message }
}
