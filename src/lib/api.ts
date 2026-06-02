/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ServerDetails } from '../types/server';
import { sanitizeConfig } from './config';

// CS2 RCON passwords can contain non-ASCII bytes; base64 the UTF-8 form so the
// JSON body stays transport-safe.
const encodePassword = (password: string): string => btoa(unescape(encodeURIComponent(password)));

// Single entry point for the RCON backend (POST /api/rcon/*). Sanitizes the
// config, encodes the password, merges any extra body fields, and returns the
// parsed JSON. Callers own success/error handling on the resolved payload.
export async function rconRequest(
  path: string,
  config: ServerDetails,
  extra: Record<string, unknown> = {},
) {
  const sanitized = sanitizeConfig(config);
  const res = await fetch(`${window.location.origin}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...sanitized,
      password: encodePassword(config.password),
      ...extra,
    }),
  });
  return res.json();
}

// Normalize a thrown value to a message for logging.
export const errorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : String(err);
