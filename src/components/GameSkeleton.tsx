import React from 'react';

export const GameSkeleton: React.FC = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading property listings"
      className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch"
    >
      {/* Left Property Card Skeleton */}
      <div className="lg:col-span-7 rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface overflow-hidden flex flex-col">
        <div className="h-64 sm:h-80 lg:h-[360px] w-full bg-stone-well dark:bg-forest-well skeleton-block" />
        <div className="p-4 sm:p-6 space-y-4">
          <div className="h-3 w-48 rounded-sm bg-stone-well dark:bg-forest-well skeleton-block" />
          <div className="h-8 w-3/4 rounded-sm bg-stone-well dark:bg-forest-well skeleton-block" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-stone-rule dark:border-forest-rule">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="h-2.5 w-14 rounded-sm bg-stone-well dark:bg-forest-well skeleton-block" />
                <div className="h-4 w-20 rounded-sm bg-stone-well dark:bg-forest-well skeleton-block" />
              </div>
            ))}
          </div>
          <div className="h-16 w-full rounded bg-stone-well dark:bg-forest-well skeleton-block" />
        </div>
      </div>

      {/* Right Guess Panel Skeleton */}
      <div className="lg:col-span-5 rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface p-5 sm:p-6 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <div className="h-6 w-40 rounded-sm bg-stone-well dark:bg-forest-well skeleton-block" />
            <div className="h-7 w-36 rounded bg-stone-well dark:bg-forest-well skeleton-block" />
          </div>
          <div className="h-28 w-full rounded bg-stone-well dark:bg-forest-well skeleton-block" />
          <div className="h-6 w-full rounded-sm bg-stone-well dark:bg-forest-well skeleton-block" />
          <div className="h-10 w-full rounded bg-stone-well dark:bg-forest-well skeleton-block" />
        </div>
        <div className="h-12 w-full rounded bg-stone-well dark:bg-forest-well skeleton-block" />
      </div>
    </div>
  );
};
