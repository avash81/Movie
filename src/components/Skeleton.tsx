import React from 'react';

interface SkeletonProps {
  className?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div className={`bg-zinc-900 animate-pulse rounded-xl ${className}`} />
  );
};

export default Skeleton;
