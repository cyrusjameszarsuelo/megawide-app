import { useEffect, useRef } from 'react';
import { InteractionManager } from 'react-native';

/**
 * Runs a one-time "fit visible nodes into the screen" after the first tree load.
 * It waits for node layouts to exist before calling fit.
 */
export function useInitialTreeFit({
  tree,
  expandedIds,
  nodeLayoutsRef,
  collectVisibleIds,
  updateChartWindow,
  fitViewToIds,
}) {
  const didFitRef = useRef(false);
  const attemptsRef = useRef(0);

  useEffect(() => {
    if (didFitRef.current) return;
    if (!tree) return;

    const attempt = () => {
      if (didFitRef.current) return;

      const visible = collectVisibleIds(tree, expandedIds, new Set());
      const hasLayouts = Array.from(visible).some((id) => nodeLayoutsRef.current?.has(id));

      if (!hasLayouts) {
        attemptsRef.current += 1;
        if (attemptsRef.current <= 10) {
          setTimeout(attempt, 200);
        }
        return;
      }

      didFitRef.current = true;
      InteractionManager.runAfterInteractions(() => {
        requestAnimationFrame(() => {
          updateChartWindow();
          fitViewToIds(visible);
        });
      });
    };

    attempt();
  }, [tree, expandedIds, nodeLayoutsRef, collectVisibleIds, updateChartWindow, fitViewToIds]);
}
