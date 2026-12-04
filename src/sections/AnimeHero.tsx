import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef } from 'react';
import { ArrowDownIcon } from '../components/ui/Icons';
import { experience } from '../content/experience';
import { profile } from '../content/profile';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface AnimeHeroProps {
  reducedMotion: boolean;
  onOpenBrief: () => void;
}

const firstYear = experience.reduce((min, e) => Math.min(min, Number(e.start.slice(0, 4))), Infinity);

/**
 * Scene 01 in the Retro Anime universe: a cinematic opening page — a
 * "personnel file" laid out as manga panels over the illustrated city.
 * Same id, height and actions as the Cyberpunk BootSequence, so navigation,
 * deep links and the scroll map behave identically in both universes.
 */
export function AnimeHero({ reducedMotion, onOpenBrief }: AnimeHeroProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 55%', scrub: true },
      });
      tl.fromTo('.anime-hero__title', { xPercent: 0, opacity: 1 }, { xPercent: -14, opacity: 0 }, 0)
        .fromTo('.anime-hero__file', { xPercent: 0, rotation: 0, opacity: 1 }, { xPercent: 22, rotation: 4, opacity: 0 }, 0)
        .fromTo('.anime-hero__bar', { scaleX: 1 }, { scaleX: 0 }, 0)
        .fromTo('.anime-hero__actions', { y: 0, opacity: 1 }, { y: 40, opacity: 0 }, 0.1);
    },
    { scope: root, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <section id="boot" ref={root} className="boot anime-hero" aria-labelledby="boot-title">
      <div className="boot__sticky anime-hero__sticky">
        <div className="anime-hero__grid">
          <div className="anime-hero__title">
            <p className="anime-hero__kicker mono">PERSONNEL FILE // ENGINEERING DIVISION</p>
            <div className="anime-hero__head">
              <h1 id="boot-title" className="anime-hero__name">
                <span>Julian</span> <span className="anime-hero__last">Nicholls</span>
              </h1>
              {/* Narrow screens hide the file, so the portrait moves beside the name (only one is ever displayed). */}
              <figure className="anime-hero__photo anime-hero__photo--inline">
                <img src={profile.portraits.anime} alt={`Portrait of ${profile.name}`} width={506} height={506} decoding="async" />
              </figure>
            </div>
            <span className="anime-hero__bar" aria-hidden="true" />
            <p className="anime-hero__role">{profile.headline}</p>
            <p className="anime-hero__tagline">Building systems. Connecting worlds.</p>
            <p className="anime-hero__years mono">
              <span className="anime-hero__years-value">{String(profile.yearsExperience).padStart(2, '0')}</span> years of software
              development experience
            </p>
            <div className="anime-hero__actions">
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

          <aside className="anime-hero__file" aria-label="Personnel file summary">
            <p className="anime-hero__file-head mono">
              <span>FILE JN-{firstYear}</span>
              <span className="anime-hero__stamp">ACTIVE</span>
            </p>
            <div className="anime-hero__id">
              <figure className="anime-hero__photo">
                <img src={profile.portraits.anime} alt={`Portrait of ${profile.name}`} width={506} height={506} decoding="async" />
              </figure>
              <p className="anime-hero__monogram" aria-hidden="true">
                JN
              </p>
            </div>
            <dl className="anime-hero__fields">
              <div>
                <dt className="mono">Designation</dt>
                <dd>{profile.headline}</dd>
              </div>
              <div>
                <dt className="mono">Base</dt>
                <dd>{profile.location}</dd>
              </div>
              <div>
                <dt className="mono">Service</dt>
                <dd>
                  {profile.yearsExperience} years · since {firstYear}
                </dd>
              </div>
              <div>
                <dt className="mono">Divisions</dt>
                <dd>{profile.disciplines.join(' · ')}</dd>
              </div>
              <div>
                <dt className="mono">Languages</dt>
                <dd>{profile.languages.map((l) => `${l.name} (${l.level.split(' ')[0]})`).join(' · ')}</dd>
              </div>
            </dl>
          </aside>
        </div>
        <p className="boot__hint mono" aria-hidden="true">
          scroll to turn the page
        </p>
      </div>
    </section>
  );
}
