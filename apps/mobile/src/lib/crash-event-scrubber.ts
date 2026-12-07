import type { Breadcrumb, ErrorEvent } from '@sentry/react-native';

/**
 * Crash reports carry the error, the stack and device facts only. Health values, food, photos,
 * names, emails and tokens can sit in request bodies, URLs, console lines, extras and the user
 * record, so all of those are removed before anything leaves the phone (rulebook: never log
 * health data, photos or tokens).
 */
const KEPT_CONTEXTS = ['app', 'device', 'os', 'runtime', 'react_native_context'] as const;
const KEPT_BREADCRUMBS = new Set(['navigation', 'app.lifecycle']);

export function scrubCrashEvent(event: ErrorEvent): ErrorEvent {
  const { contexts, ...rest } = event;
  delete rest.user;
  delete rest.request;
  delete rest.extra;
  const keptContexts = Object.fromEntries(
    KEPT_CONTEXTS.flatMap((name) => (contexts?.[name] ? [[name, contexts[name]]] : [])),
  );
  return {
    ...rest,
    contexts: keptContexts,
    breadcrumbs: (event.breadcrumbs ?? []).flatMap((crumb) => {
      const kept = scrubBreadcrumb(crumb);
      return kept ? [kept] : [];
    }),
  };
}

/** Keeps screen changes (route names, no params) and app lifecycle; drops console, http, taps. */
export function scrubBreadcrumb(crumb: Breadcrumb): Breadcrumb | null {
  if (!crumb.category || !KEPT_BREADCRUMBS.has(crumb.category)) return null;
  const kept = { ...crumb };
  delete kept.data;
  return kept;
}
