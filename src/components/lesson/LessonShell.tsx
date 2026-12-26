import { Progress } from '../progress';
import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { sfx } from '../../audio/sound';
import { CameraStage } from '../../tracker/CameraStage';
import { AirTrail } from '../../tracker/AirTrail';
import { TrackerModeControl } from '../../tracker/TrackerModeControl';
import { DwellTarget } from '../../tracker/DwellTarget';
import { tracker } from '../../tracker/trackerStore';
import { useTrackerState } from '../../tracker/useTracker';
import { WorkshopBackdrop } from './WorkshopBackdrop';
import './lesson.css';

export interface LessonScene {
  id: string;
  title: string;
  challenge?: number;
  render: (next: () => void) => ReactNode;
}

interface LessonShellProps {
  /** Shown in the crumb trail, e.g. "Math City / Thirds & Sixths / Level 02". */
  pathLabel: string;
  scenes: LessonScene[];
  onExit: () => void;
}
export function LessonShell({ pathLabel, scenes, onExit }: LessonShellProps) {
  const [index, setIndex] = useState(0);
  const { mode, status } = useTrackerState();

  const scene = scenes[index];
  const isChallenge = Boolean(scene.challenge);
  const isComplete = scene.id === 'complete';
  const cameraActive = mode === 'hand' && status === 'ready';
  // pathLabel is always "<City Name> / <Level name> / Level NN" - the city
  // name alone is exactly what the back button needs, and every lesson
  // already builds pathLabel, so this needs no new prop threaded through
  // every lesson component.
  const cityName = pathLabel.split(' / ')[0] ?? 'Home';

  useEffect(() => {
    return () => tracker.setDwell(0);
  }, []);

  const next = () => {
    sfx.play('tap');
    setIndex((current) => Math.min(current + 1, scenes.length - 1));
  };

  return (
    <motion.div
      className={`lesson ${isChallenge ? 'lesson--challenge' : ''} ${cameraActive ? 'lesson--camera' : ''}`}
      data-city={cityName.split(' ')[0].toLowerCase()}
      data-scene={scene.id}
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <WorkshopBackdrop />
      {cameraActive && <CameraStage />}
      {cameraActive && <AirTrail />}

      {!isComplete && (
        <header className="lesson__hud">
          <DwellTarget onActivate={onExit}>
            <button className="city__back" onClick={onExit}>
              ← {cityName}
            </button>
          </DwellTarget>

          <div className="lesson__crumbs">
            <div className="lesson-meta">
              <span>{pathLabel.split(' / ')[1]}</span>{' '}
              <span>
                {index + 1} / {scenes.length - 1}
              </span>
            </div>
            <strong>{scene.title}</strong>
            <Progress aria-label="Lesson progress" value={(100 * (index + 1)) / (scenes.length - 1)} />
          </div>

          <div className="lesson__tools">
            <TrackerModeControl />
          </div>
        </header>
      )}

      <div className="lesson__stage">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            className="lesson__scene"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            {scene.render(next)}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
