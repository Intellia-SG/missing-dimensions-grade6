// src/utils/audio.js
//
// Core audio engine (Alice voice via ElevenLabs):
// 1. Pre-generated static .mp3 in audioMap (guaranteed offline playback).
// 2. Dynamic ElevenLabs TTS API call (Alice voice Xb7hH8MSUJpSbSDYk0k2) if API key present.
// 3. Optional segment.fallbackText pointing to a pre-generated Alice .mp3 if dynamic TTS is unavailable.
// Session-token gated so overlapping voices NEVER occur across rapid phase/slide switches.

import { audioMap } from './audioMap.js';
import { VOICE_ID, VOICE_MODEL, VOICE_SETTINGS } from '../config/audio.config.js';

const BASE_URL = import.meta.env.BASE_URL || '/';

let _currentAudio = null;
let _isMuted = false;
let _sessionId = 0;
const _elevenLabsCache = new Map();

export function setMuted(muted) {
  _isMuted = Boolean(muted);
  if (_isMuted) {
    stopAudio();
  }
}

export function isMuted() {
  return _isMuted;
}

export function isAudioMuted() {
  return _isMuted;
}

function resolveStaticPath(text) {
  if (!text || !audioMap[text]) return null;
  const path = audioMap[text];
  return path.startsWith('http') ? path : `${BASE_URL}${path.replace(/^\//, '')}`;
}

export async function getAudioUrl(segment) {
  const seg = typeof segment === 'string' ? { text: segment } : segment;
  if (!seg || !seg.text) return null;

  const { text, style = 'statement', fallbackText = null } = seg;

  // 1. Pre-generated Alice .mp3 in audioMap
  const directStatic = resolveStaticPath(text);
  if (directStatic) return directStatic;

  // 2. Dynamic generation via ElevenLabs Alice voice (requires API key)
  const apiKey = import.meta.env?.VITE_ELEVENLABS_API_KEY;
  if (apiKey) {
    const cacheKey = `${style}::${text}`;
    if (_elevenLabsCache.has(cacheKey)) {
      return _elevenLabsCache.get(cacheKey);
    }

    try {
      const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': apiKey,
          },
          body: JSON.stringify({
            text,
            model_id: VOICE_MODEL,
            voice_settings: settings,
          }),
        }
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        _elevenLabsCache.set(cacheKey, url);
        return url;
      }
    } catch {
      // Fall through to pre-generated Alice fallback if provided
    }
  }

  // 3. Offline Alice fallback clip (never silent when a pre-generated Alice line is mapped)
  if (fallbackText) {
    return resolveStaticPath(fallbackText);
  }
  return null;
}

export function stopAudio() {
  _sessionId++;
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.onended = null;
    _currentAudio.onerror = null;
    _currentAudio.src = '';
    _currentAudio = null;
  }
}

export function stopNarration() {
  stopAudio();
}

export async function speak(segment) {
  if (_isMuted) return;
  const mySession = _sessionId;
  const url = await getAudioUrl(segment);
  if (!url || mySession !== _sessionId || _isMuted) return;

  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.onended = null;
    _currentAudio.onerror = null;
    _currentAudio = null;
  }

  return new Promise((resolve) => {
    const audio = new Audio(url);
    _currentAudio = audio;
    const done = () => {
      if (_currentAudio === audio) _currentAudio = null;
      resolve();
    };
    audio.onended = done;
    audio.onerror = done;
    audio.play().catch(done);
  });
}

/**
 * Play one or an array of narration segments sequentially.
 * Pass `restart = true` (or `{ shouldContinue }`) to cancel any prior narration cleanly.
 */
export async function narrate(segments, optionsOrRestart = true) {
  const opts = typeof optionsOrRestart === 'boolean'
    ? { restart: optionsOrRestart }
    : (optionsOrRestart || {});

  const { restart = true, onSegmentStart, shouldContinue } = opts;

  if (restart) stopAudio();
  if (_isMuted) return;

  const list = Array.isArray(segments) ? segments : [segments];
  if (list.length === 0) return;

  const mySession = _sessionId;
  const normalized = list.map((s) => (typeof s === 'string' ? { text: s } : s)).filter((s) => s?.text);
  if (normalized.length === 0) return;

  let nextUrlPromise = getAudioUrl(normalized[0]);

  for (let i = 0; i < normalized.length; i++) {
    if (mySession !== _sessionId || _isMuted) return;
    if (shouldContinue && !shouldContinue()) return;

    const url = await nextUrlPromise;
    if (mySession !== _sessionId || _isMuted) return;
    if (shouldContinue && !shouldContinue()) return;

    if (i + 1 < normalized.length) {
      nextUrlPromise = getAudioUrl(normalized[i + 1]);
    }

    onSegmentStart?.(i, normalized[i]);
    if (!url) continue;

    await new Promise((resolve) => {
      if (_currentAudio) {
        _currentAudio.pause();
        _currentAudio.onended = null;
        _currentAudio.onerror = null;
      }
      const audio = new Audio(url);
      _currentAudio = audio;
      const finish = () => {
        if (_currentAudio === audio) _currentAudio = null;
        resolve();
      };
      audio.onended = finish;
      audio.onerror = finish;
      audio.play().catch(finish);
    });
  }
}

export function preloadNarration(segment) {
  return getAudioUrl(segment);
}

// ── Web Audio tactile UI sound effects ──
let _audioCtx = null;
function getCtx() {
  if (!_audioCtx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) _audioCtx = new AudioCtx();
  }
  if (_audioCtx && _audioCtx.state === 'suspended') {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
}

function tone(freq, dur, type = 'sine', vol = 0.16) {
  if (_isMuted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* ignore */ }
}

export const sounds = {
  click:   () => tone(580, 0.05, 'sine', 0.09),
  correct: () => { tone(523.25, 0.09, 'triangle', 0.14); setTimeout(() => tone(783.99, 0.16, 'triangle', 0.14), 85); },
  wrong:   () => tone(190, 0.2, 'sawtooth', 0.12),
  streak:  () => { tone(659.25, 0.09, 'triangle', 0.14); setTimeout(() => tone(880, 0.18, 'triangle', 0.15), 80); },
  badge:   () => { tone(523.25, 0.1, 'triangle', 0.14); setTimeout(() => tone(659.25, 0.1, 'triangle', 0.14), 95); setTimeout(() => tone(880, 0.2, 'triangle', 0.16), 190); },
};

export function playClickSound() {
  sounds.click();
}

export function playCorrectChime() {
  sounds.correct();
}
