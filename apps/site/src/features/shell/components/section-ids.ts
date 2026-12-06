/**
 * Anchors of the landing page sections linked from the header and footer. A plain module, not
 * the client header: values exported from a 'use client' file are not readable on the server.
 */
export const SECTION_IDS = { features: 'life', moves: 'moves', how: 'how', faq: 'faq' } as const;
