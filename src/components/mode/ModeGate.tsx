import { useState, useEffect } from 'react';
import {
  ArrowRight,
  Backpack,
  BookOpen,
  CircleHelp,
  Hand,
  MousePointer2,
  Presentation,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Logo } from '../layout/Logo';
import { Curio } from '../curio/Curio';
import { Button } from '../button';
import { Dialog, DialogTrigger, DialogTitle, DialogContent, DialogDescription, DialogClose } from '../dialog';
import { sfx } from '../../audio/sound';
import { useAuth } from '../../state/auth';
import type { Role } from '../../state/role';
import './mode.css';

type GateRole = Exclude<Role, 'choose'>;
function Guide() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="help">
          <CircleHelp size={21} strokeWidth={2.6} /> How to play
        </Button>
      </DialogTrigger>
      <DialogContent>
        <Curio size={94} mood="wave" />
        <DialogTitle>How to play</DialogTitle>
        <DialogDescription>Pick a city, then choose a glowing stop.</DialogDescription>
        <div className="guide-row">
          <Hand />
          Point with one finger to move. Open your hand like a high five to choose.
        </div>
        <div className="guide-row">
          <MousePointer2 />
          No camera? Tap or click to choose. Drag across a shape to slice it.
        </div>
        <div className="guide-row">
          <Star />
          Finish a level to earn coins, collect badges and unlock new adventures.
        </div>
        <DialogClose asChild>
          <Button>Got it!</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

export function ModeGate({ onLocalChoose }: { onLocalChoose: (role: GateRole) => void }) {
  const { serverUp, googleReady, authError, startGoogleRedirect } = useAuth();
  const [role, setRole] = useState<GateRole | null>(null);
  const [classCode, setClassCode] = useState('');
  const [muted, setMuted] = useState(sfx.isMuted());
  useEffect(() => sfx.subscribe(setMuted), []);
  const pick = (r: GateRole) => {
    sfx.play('tap');
    setRole(r);
  };
  return (
    <main className="park">
      <header className="park-nav">
        <Logo size={48} />
        <div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            onClick={() => {
              sfx.setMuted(!muted);
              if (muted) sfx.play('tap');
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </Button>
          <Guide />
        </div>
      </header>
      <section className="welcome">
        <h1 aria-label="Curio-City" className="park-title">
          <Star className="gleam left" aria-hidden="true" />
          <span aria-hidden="true">
            {[...'Curio-City'].map((c, i) => (
              <i key={i} data-letter={c} style={{ rotate: [-7, 2, -4, 5, -2, -6, 4, -5, 3, 7][i] + 'deg' }}>
                {c}
              </i>
            ))}
          </span>
          <Star className="gleam right" aria-hidden="true" />
        </h1>
        <p>Explore, play, and learn with your hands!</p>
        <div className="role-options">
          <Button size="lg" onClick={() => pick('student')}>
            <Backpack />
            I'm a student <ArrowRight />
          </Button>
          <Button size="lg" variant="ghost" onClick={() => pick('teacher')}>
            <Presentation />
            I'm a teacher <ArrowRight />
          </Button>
        </div>
        {authError && !role && (
          <p role="alert" className="mode-gate__error">
            {authError}
          </p>
        )}
      </section>
      <Dialog
        open={!!role}
        onOpenChange={(open) => {
          if (!open) setRole(null);
        }}
      >
        {role && (
          <DialogContent>
            {role === 'student' ? (
              <Curio size={104} mood="wave" />
            ) : (
              <BookOpen size={64} color="var(--violet-500)" />
            )}
            <DialogTitle>{role === 'student' ? 'Ready to explore?' : 'Welcome, teacher!'}</DialogTitle>
            <DialogDescription>
              {googleReady
                ? role === 'student'
                  ? 'Joining a class for the first time? Enter your teacher’s code.'
                  : 'Sign in to manage your class and see student progress.'
                : 'You can use this device while Google sign-in is unavailable.'}
            </DialogDescription>
            {authError && (
              <p role="alert" className="mode-gate__error">
                {authError}
              </p>
            )}
            {googleReady && (
              <form
                className="mode-gate__form"
                onSubmit={(e) => {
                  e.preventDefault();
                  sfx.play('tap');
                  startGoogleRedirect({ role, classCode: role === 'student' ? classCode : undefined });
                }}
              >
                {role === 'student' && (
                  <>
                    <label htmlFor="account-code">Class code</label>
                    <input
                      id="account-code"
                      value={classCode}
                      onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                      placeholder="From your teacher"
                      autoComplete="off"
                    />
                  </>
                )}
                <Button type="submit">Continue with Google</Button>
              </form>
            )}
            {serverUp === false && <small>Progress will be saved here.</small>}
            <Button
              variant={googleReady ? 'ghost' : 'default'}
              onClick={() => {
                sfx.play('tap');
                onLocalChoose(role);
              }}
            >
              {role === 'student' ? 'Play on this device' : 'Open local classroom'} <ArrowRight size={20} />
            </Button>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}
