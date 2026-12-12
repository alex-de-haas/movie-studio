import { resolveLaunchMode, detectLaunchMode, LAUNCH_MODE_ATTRIBUTE, LAUNCH_MODE_PARAM, LAUNCH_MODE_STORAGE_KEY } from '@hosty-sdk/app';
export function initializeLaunchMode() {
  const url = new URL(location.href);
  let stored: string | null = null;
  try { stored = sessionStorage.getItem(LAUNCH_MODE_STORAGE_KEY); } catch { /* Storage can be unavailable in embedded views. */ }
  const result = resolveLaunchMode({ param: url.searchParams.get(LAUNCH_MODE_PARAM), stored, heuristic: detectLaunchMode(window) });
  document.documentElement.setAttribute(LAUNCH_MODE_ATTRIBUTE, result.mode);
  if (result.fromParam) {
    try { sessionStorage.setItem(LAUNCH_MODE_STORAGE_KEY, result.mode); } catch { /* The document attribute still applies. */ }
    url.searchParams.delete(LAUNCH_MODE_PARAM);
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
}
