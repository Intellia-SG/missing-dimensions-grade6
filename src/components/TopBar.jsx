import React from 'react';
import { Volume2, VolumeX, Home } from 'lucide-react';

/**
 * Home and audio-toggle controls, styled as circular gold-ring buttons
 * that sit flush against either end of the journey pill (see
 * AppHeader.jsx, which composes HomeButton + PhaseNav + AudioButton into
 * one continuous header cluster).
 */
export function HomeButton({ onHome, show = true }) {
  if (!show) return <span className="nav-end-spacer" aria-hidden="true" />;
  return (
    <button className="nav-end-btn home-btn" aria-label="Go to home / intro screen" onClick={onHome}>
      <Home size={22} />
    </button>
  );
}

export function AudioButton({ audioEnabled, onToggleAudio }) {
  return (
    <button
      className="nav-end-btn audio-toggle-btn"
      aria-label={audioEnabled ? 'Mute narration' : 'Unmute narration'}
      onClick={onToggleAudio}
    >
      {audioEnabled ? <Volume2 size={22} /> : <VolumeX size={22} />}
    </button>
  );
}

// Default export kept for parity with the reference module's component
// naming — combines both buttons for any standalone usage.
export default function TopBar({ audioEnabled, onToggleAudio, onHome, showHome = true }) {
  return (
    <>
      <HomeButton onHome={onHome} show={showHome} />
      <AudioButton audioEnabled={audioEnabled} onToggleAudio={onToggleAudio} />
    </>
  );
}
