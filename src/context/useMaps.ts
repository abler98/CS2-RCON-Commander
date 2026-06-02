/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { ServerDetails } from '../types/server';
import type { RawMap } from '../types/maps';
import { MAP_LIST } from '../constants/maps';
import { rconRequest, errorMessage } from '../lib/api';
import { formatMapLabel, isValidServerMap } from '../lib/map';

interface UseMapsParams {
  isConnected: boolean;
  config: ServerDetails;
  addLog: (type: 'command' | 'response' | 'error', content: string) => void;
}

// The maps data layer behind MapsContext: the installed/workshop map lists and
// the available-thumbnail set. Wrapped by MapsProvider (not tab-local) because
// the data outlives the Maps tab — Header reads workshopMaps for the current-map
// label and the provider seeds the lists on connect — and the provider exposes
// this return via useMapsContext(). The list/search/filter view state lives in
// MapsTab, since only that tab consumes it.
export function useMaps({ isConnected, config, addLog }: UseMapsParams) {
  const [workshopMaps, setWorkshopMaps] = useState<RawMap[]>([]);
  const [serverMaps, setServerMaps] = useState<RawMap[]>([]);
  const [rawWorkshopOutput, setRawWorkshopOutput] = useState<string>('');
  const [isFetchingMaps, setIsFetchingMaps] = useState(false);
  const [availableThumbnails, setAvailableThumbnails] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchAvailableThumbnails = async () => {
      try {
        const response = await fetch(
          'https://raw.githubusercontent.com/ggMartinez/CS2-Maps-Images/main/list.json',
        );
        if (response.ok) {
          const list = await response.json();
          if (Array.isArray(list)) {
            // Normalize names to lowercase and remove extensions for easier matching
            setAvailableThumbnails(
              new Set(list.map((name) => name.toLowerCase().replace(/\.(png|jpg|jpeg)$/, ''))),
            );
          }
        }
      } catch (err) {
        console.error('Failed to fetch thumbnail list', err);
      }
    };
    fetchAvailableThumbnails();
  }, []);

  const fetchWorkshopMaps = useCallback(async () => {
    if (!isConnected) {
      return;
    }
    try {
      const data = await rconRequest('/api/rcon/workshop-maps', config);
      if (data.success) {
        setWorkshopMaps(data.maps);
        setRawWorkshopOutput(data.raw || '');
        addLog('response', `Workshop maps loaded (${data.maps.length || 0} entries)`);
      } else {
        addLog('error', `Workshop maps failed: ${data.error || 'Unknown error'}`);
      }
    } catch (err) {
      addLog('error', `Workshop maps fetch error: ${errorMessage(err)}`);
    }
  }, [isConnected, config, addLog]);

  const fetchInstalledMaps = useCallback(async () => {
    if (!isConnected) {
      return;
    }
    try {
      const data = await rconRequest('/api/rcon/installed-maps', config);
      if (data.success) {
        setServerMaps(data.maps);
        addLog('response', `Installed maps loaded (${data.maps.length || 0} entries)`);
        if (!data.maps || data.maps.length === 0) {
          addLog('error', 'No installed maps were returned by the server');
        }
      } else {
        addLog('error', `Installed maps failed: ${data.error || 'Unknown error'}`);
      }
    } catch (err) {
      addLog('error', `Installed maps fetch error: ${errorMessage(err)}`);
    }
  }, [isConnected, config, addLog]);

  const syncMaps = useCallback(async () => {
    if (!isConnected) {
      return;
    }
    setIsFetchingMaps(true);
    try {
      await Promise.allSettled([fetchInstalledMaps(), fetchWorkshopMaps()]);
    } finally {
      setIsFetchingMaps(false);
    }
  }, [isConnected, fetchInstalledMaps, fetchWorkshopMaps]);

  const defaultMapOptions = useMemo<RawMap[]>(
    () =>
      serverMaps.length > 0
        ? serverMaps
            .filter(isValidServerMap)
            .filter(
              (m) =>
                !workshopMaps.some(
                  (wm) =>
                    wm.id?.toLowerCase() === (m.id || m.name)?.toLowerCase() ||
                    wm.name?.toLowerCase() === (m.id || m.name)?.toLowerCase(),
                ),
            )
            .map((m) => ({
              ...m,
              type: 'default' as const,
              name: formatMapLabel(m.name || m.id || ''),
            }))
        : MAP_LIST.map((m) => ({ ...m, type: 'default' as const })),
    [serverMaps, workshopMaps],
  );

  // serverMaps / fetchWorkshopMaps / fetchInstalledMaps stay internal — consumers
  // only need the merged lists and the on-demand resync.
  return {
    workshopMaps,
    rawWorkshopOutput,
    isFetchingMaps,
    availableThumbnails,
    defaultMapOptions,
    syncMaps,
  };
}
