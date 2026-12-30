// Input validation shared by every LIVDAR tool.
//
// Each reader returns { value, error }. A tool shows the error next to the
// field and computes nothing from a field in error, so an empty box, a letter
// in a number box or a negative distance never becomes a confident result.
//
// Separators are read as the engine tools read them (readNumberText in
// lib/tools-engine/core.js): `lang` is the page language, so "1,200" is 1200
// on an English page and "6,5" is 6.5 everywhere.

import { readNumberText, numberFormatOf } from '../tools-engine/core.js';

export function readNumber(raw, { label = 'This value', min = -Infinity, max = Infinity, required = true, integer = false, lang } = {}) {
  const text = raw === null || raw === undefined ? '' : readNumberText(String(raw), numberFormatOf(lang)).text;
  if (text === '') return required ? { value: null, error: label + ' is required.' } : { value: null, error: null };
  if (!/^-?\d*\.?\d+$/.test(text)) return { value: null, error: label + ' must be a number.' };
  const value = Number(text);
  if (!Number.isFinite(value)) return { value: null, error: label + ' must be a number.' };
  if (integer && !Number.isInteger(value)) return { value: null, error: label + ' must be a whole number.' };
  if (value < min) return { value: null, error: label + ' must be at least ' + min + '.' };
  if (value > max) return { value: null, error: label + ' must be at most ' + max + '.' };
  return { value, error: null };
}

export function firstError(...results) {
  for (const r of results) if (r && r.error) return r.error;
  return null;
}

export function clampText(raw, max = 60) {
  return String(raw === null || raw === undefined ? '' : raw).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}
