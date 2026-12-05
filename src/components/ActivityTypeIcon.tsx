import React from 'react';
import {
  Activity,
  Bike,
  Dumbbell,
  Footprints,
  Sparkles,
  Waves,
  Zap,
} from 'lucide-react';
import { ActivityType } from '../types/fitness';

export function ActivityTypeIcon({
  type,
  className = 'h-4 w-4',
}: {
  type: ActivityType;
  className?: string;
}) {
  switch (type) {
    case 'Walking':
      return <Footprints className={className} aria-hidden="true" />;
    case 'Running':
      return <Zap className={className} aria-hidden="true" />;
    case 'Cycling':
      return <Bike className={className} aria-hidden="true" />;
    case 'Gym workout':
      return <Dumbbell className={className} aria-hidden="true" />;
    case 'Yoga':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Swimming':
      return <Waves className={className} aria-hidden="true" />;
    case 'Other':
    default:
      return <Activity className={className} aria-hidden="true" />;
  }
}
