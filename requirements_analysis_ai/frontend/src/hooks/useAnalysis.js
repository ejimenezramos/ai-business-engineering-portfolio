import { useCallback, useEffect, useReducer, useRef } from 'react'

const initial = { status: 'idle', analysis: null, error: null, startedAt: null }

function reducer(state, action) {
  switch (action.type) {
    case 'start':
      return { ...state, status: 'loading', error: null, startedAt: action.at }
    case 'success':
      return { status: 'success', analysis: action.analysis, error: null, startedAt: null }
    case 'failure': // the previous analysis, if any, stays available
      return { ...state, status: 'error', error: action.error, startedAt: null }
    case 'cancel':
      return { ...state, status: state.analysis ? 'success' : 'idle', startedAt: null }
    default:
      return state
  }
}

export function useAnalysis(requestAnalysis) {
  const [state, dispatch] = useReducer(reducer, initial)
  const controller = useRef(null)

  useEffect(() => () => controller.current?.abort(), [])

  const analyze = useCallback(
    async (requirements) => {
      controller.current?.abort()
      const current = new AbortController()
      controller.current = current
      dispatch({ type: 'start', at: Date.now() })
      try {
        const response = await requestAnalysis(requirements, { signal: current.signal })
        if (current.signal.aborted) return
        dispatch({ type: 'success', analysis: { ...response, requirements } })
      } catch (error) {
        if (!current.signal.aborted) dispatch({ type: 'failure', error })
      }
    },
    [requestAnalysis],
  )

  const cancel = useCallback(() => {
    controller.current?.abort()
    dispatch({ type: 'cancel' })
  }, [])

  const show = useCallback((analysis) => dispatch({ type: 'success', analysis }), [])

  return { ...state, analyze, cancel, show }
}
