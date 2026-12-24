import { PULSE_FEATURES } from '../../utils/demoData';
import { FeatureCard } from '../common/FeatureCard';
import { SectionHeading } from '../common/SectionHeading';

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeading
          eyebrow="Platform Capabilities"
          title="Designed as a Living Civic Ecosystem"
          description="Six modular capabilities engineered across Phases 3–7—combining spatial exploration, real-time telemetry, community drives, and smart triage."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PULSE_FEATURES.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
