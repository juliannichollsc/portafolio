import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef } from 'react';
import { ArrowDownIcon } from '../components/ui/Icons';
import { profile } from '../content/profile';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface BootSequenceProps {
  reducedMotion: boolean;
  onOpenBrief: () => void;
}

/** Scene 01. The name holds while the camera approaches the city, then hands over to the next scene. */
export function BootSequence({ reducedMotion, onOpenBrief }: BootSequenceProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.fromTo(
        '.boot__content',
        { opacity: 1, y: 0, scale: 1 },
        {
          opacity: 0,
          y: -48,
          scale: 0.97,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 55%', scrub: true },
        },
      );
    },
    { scope: root, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <section id="boot" ref={root} className="boot" aria-labelledby="boot-title">
      <div className="boot__sticky">
        <div className="boot__content">
          <p className="boot__terminal mono" aria-hidden="true">
            <span>&gt; sys.boot · node MDE · {profile.coordinates}</span>
            <span>&gt; loading profile: julian_nicholls … ok</span>
          </p>
          <div className="boot__id">
            <figure className="boot__portrait">
              <img src={profile.portraits.cyberpunk} alt={`Portrait of ${profile.name}`} width={506} height={507} decoding="async" />
            </figure>
            <h1 id="boot-title" className="boot__name">
              <span className="boot__first">Julian</span> <span className="boot__last">Nicholls</span>
            </h1>
          </div>
          <p className="boot__role">{profile.headline}</p>
          <p className="boot__disciplines mono">{profile.disciplines.join(' / ')}</p>
          <p className="boot__years">
            <span className="boot__years-value mono">{String(profile.yearsExperience).padStart(2, '0')}</span>
            <span>years of software development experience</span>
          </p>
          <div className="boot__actions">
            <a className="action action--primary" href="#identity">
              <span>Enter the world</span>
              <span className="action__icon" aria-hidden="true">
                <ArrowDownIcon />
              </span>
            </a>
            <a className="action action--ghost" href="#saas">
              Skip to projects
            </a>
            <button type="button" className="action action--ghost" onClick={onOpenBrief}>
              Recruiter brief · 30s
            </button>
          </div>
        </div>
        <p className="boot__hint mono" aria-hidden="true">
          scroll to explore · the world follows your position
        </p>
      </div>
    </section>
  );
}
