import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
/** False on the server and during hydration, true afterwards. A prerendered page is the same HTML for every
 *  query string, so anything driven by `?query` waits for this, or the first client render would not match it. */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false)
