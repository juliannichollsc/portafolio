import { Bloom, EffectComposer } from '@react-three/postprocessing';
import type { QualityProfile } from '../../utils/deviceCapabilities';
import { Atmosphere } from './Atmosphere';
import { BuiltZone } from './BuiltZone';
import { CameraRig } from './CameraRig';
import { GroundGrid } from './GroundGrid';
import { Horizon } from './Horizon';
import { ParticleField } from './ParticleField';
import { buildAILaboratory } from './zones/aiLaboratory';
import { CareerHighway } from './zones/CareerHighway';
import { CityDistrict } from './zones/CityDistrict';
import { buildCommissionEngine } from './zones/commissionEngine';
import { buildIntegrationNetwork } from './zones/integrationNetwork';
import { buildMobileSignal } from './zones/mobileSignal';
import { buildTechArchive } from './zones/techArchive';
import { buildTransmission } from './zones/transmission';

/** One connected world; zones are laid out along the camera path (see animationConfig.ts → ZONES). */
export function WorldScene({ profile }: { profile: QualityProfile }) {
  return (
    <>
      <Atmosphere />
      <CameraRig />
      <Horizon />
      <GroundGrid />
      <ParticleField count={profile.particles} />
      <CityDistrict towers={profile.towers} />
      <CareerHighway />
      <BuiltZone build={buildCommissionEngine} section={3} />
      <BuiltZone build={buildMobileSignal} section={4} />
      <BuiltZone build={buildIntegrationNetwork} section={5} />
      <BuiltZone build={buildAILaboratory} section={6} />
      <BuiltZone build={buildTechArchive} section={7} />
      <BuiltZone build={buildTransmission} section={8} />
      {profile.bloom && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.35} luminanceSmoothing={0.2} intensity={0.85} radius={0.7} />
        </EffectComposer>
      )}
    </>
  );
}
