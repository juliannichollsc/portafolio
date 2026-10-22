import { ContactActions } from '../components/layout/ContactActions';
import { SectionShell } from '../components/layout/SectionShell';
import { sectionIndex } from '../content/navigation';
import { profile } from '../content/profile';

/** Scene 09. The world calms down and converges on one signal. */
export function Contact() {
  return (
    <SectionShell id="contact" side="center" className="contact">
      <div className="contact__panel" data-reveal>
        <p className="section-header__meta mono">
          <span aria-hidden="true">{String(sectionIndex.contact + 1).padStart(2, '0')} //</span> FINAL TRANSMISSION
        </p>
        <h2 id="contact-title" className="contact__name">
          {profile.name}
        </h2>
        <p className="contact__role">{profile.headline}</p>
        <p className="contact__tagline">Let’s build something meaningful.</p>
        <ContactActions />
        <p className="contact__meta mono">
          {profile.location} · {profile.languages.map((l) => `${l.name} ${l.level.split(' ')[0]}`).join(' · ')}
        </p>
      </div>
      <footer className="site-footer mono">
        <p>
          © {new Date().getFullYear()} {profile.fullName}. Procedural world built with React, Three.js and GSAP — no
          external 3D assets.
        </p>
      </footer>
    </SectionShell>
  );
}
