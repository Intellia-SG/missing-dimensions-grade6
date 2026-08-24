import React from 'react';
import PhaseNav from './PhaseNav.jsx';
import { HomeButton, AudioButton } from './TopBar.jsx';

/**
 * Fixed, top-centre header cluster: [Home] [Wonder Story Simulate Practice
 * Reflect] [Audio] — all three pieces sit in one flex row so they read as
 * a single continuous control bar, rather than three separately-positioned
 * elements pinned to the screen corners.
 */
export default function AppHeader({ currentPhase, onPhaseClick, audioEnabled, onToggleAudio, onHome }) {
  if (currentPhase === 'intro') {
    return (
      <div className="app-header intro-header">
        <AudioButton audioEnabled={audioEnabled} onToggleAudio={onToggleAudio} />
      </div>
    );
  }

  return (
    <div className="app-header">
      <HomeButton onHome={onHome} show />
      <PhaseNav currentPhase={currentPhase} onPhaseClick={onPhaseClick} />
      <AudioButton audioEnabled={audioEnabled} onToggleAudio={onToggleAudio} />
    </div>
  );
}
