import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CITIES, CITY_ORDER, type CityId } from '../../data/cities';
import { useProgress } from '../../state/progress';
import { useClassroom } from '../../state/classroom';
import { useAuth } from '../../state/auth';
import { sfx } from '../../audio/sound';
import { DwellTarget } from '../../tracker/DwellTarget';
import { Progress } from '../progress';
import { Curio } from '../curio/Curio';
import { CITY_ILLUSTRATIONS } from './CityIllustrations';
import './world.css';

export function WorldScene({ onEnterCity }: { onEnterCity: (id: CityId) => void }) {
  const { cityProgress, isLevelComplete } = useProgress();
  const { activeStudent } = useClassroom();
  const { user } = useAuth();
  const name = (user?.name || activeStudent?.name || 'explorer').split(' ')[0];
  const enter = (id: CityId) => {
    sfx.play('travel');
    onEnterCity(id);
  };
  return (
    <motion.main
      className="sky-map"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.32 }}
    >
      <section className="world-heading">
        <Curio size={100} mood="wave" />
        <div>
          <p>Hi, {name}!</p>
          <h1>Where shall we go?</h1>
        </div>
      </section>
      <div className="destinations">
        {CITY_ORDER.map((id, i) => {
          const city = CITIES[id];
          const Art = CITY_ILLUSTRATIONS[id];
          const { done, total } = cityProgress(id);
          const next = city.levels.find((l) => l.status === 'playable' && !isLevelComplete(id, l.id));
          return (
            <motion.div
              key={id}
              data-city={id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + i * 0.08, duration: 0.36 }}
            >
              <DwellTarget onActivate={() => enter(id)} dwellMs={950}>
                <button
                  className="city-island"
                  onClick={() => enter(id)}
                  onMouseEnter={() => sfx.play('hover')}
                  aria-label={city.name + ' · ' + done + ' of ' + total + ' levels finished'}
                >
                  <span className="city-art">
                    <Art />
                  </span>
                  <span className="city-ticket">
                    <strong>
                      {city.name}
                      <ArrowRight />
                    </strong>
                    <span className="next-stop">{next ? next.name : 'Replay a level'}</span>
                    <span className="ticket-progress">
                      <Progress value={(100 * done) / total} aria-label={city.name + ' progress'} />
                      {done}/{total}
                    </span>
                  </span>
                </button>
              </DwellTarget>
            </motion.div>
          );
        })}
      </div>
      <p className="world-tip">
        <Sparkles size={18} /> Pick an island to explore
      </p>
    </motion.main>
  );
}
