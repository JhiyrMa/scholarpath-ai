/** Authentication is intentionally disabled in the public showcase. */
import { DEMO_USER } from './api.js';
export async function loadSession(){ return {...DEMO_USER}; }
export async function requireLogin(){ return {...DEMO_USER}; }
export function safeNext(fallback){ return fallback; }
export async function logout(){ location.href='index.html'; }
