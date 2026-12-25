import { CityTimeMachine } from '../timemachine/CityTimeMachine';

interface TimeMachineSectionProps {
  onOpenSimulator?: () => void;
}

export function TimeMachineSection({ onOpenSimulator }: TimeMachineSectionProps) {
  return <CityTimeMachine onOpenSimulator={onOpenSimulator} />;
}
