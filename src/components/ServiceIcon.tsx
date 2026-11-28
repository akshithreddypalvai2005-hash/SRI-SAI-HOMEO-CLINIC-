import React from 'react';
import {
  Activity,
  Baby,
  Flower2,
  HeartPulse,
  Leaf,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Wind,
} from 'lucide-react';

interface ServiceIconProps {
  name: string;
  className?: string;
}

export const ServiceIcon: React.FC<ServiceIconProps> = ({
  name,
  className = 'h-6 w-6',
}) => {
  switch (name) {
    case 'Stethoscope':
      return <Stethoscope className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Wind':
      return <Wind className={className} />;
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'Activity':
      return <Activity className={className} />;
    case 'Flower2':
      return <Flower2 className={className} />;
    case 'Baby':
      return <Baby className={className} />;
    default:
      return <Leaf className={className} />;
  }
};
