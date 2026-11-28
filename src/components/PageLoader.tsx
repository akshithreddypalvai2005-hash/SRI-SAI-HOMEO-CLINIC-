import React from 'react';
import { motion } from 'framer-motion';

export const PageLoader: React.FC<{ label?: string }> = ({
  label = 'Loading clinic information...',
}) => {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 py-16">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
        className="h-10 w-10 rounded-full border-4 border-clinic-100 border-t-clinic-700"
      />
      <p className="text-sm font-medium text-clinic-800">{label}</p>
    </div>
  );
};
