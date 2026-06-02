/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import type { ServerDetails, ServerInfo } from '../types/server';
import { rconRequest } from '../lib/api';

interface UseStatusParams {
  isConnected: boolean;
  config: ServerDetails;
}

// The server-status data layer behind StatusContext: the parsed `status` payload
// and the in-flight flag. Wrapped by StatusProvider, which owns the 3s poll and
// reads isConnected/config from the RCON core. Exposed via useStatusContext().
export function useStatus({ isConnected, config }: UseStatusParams) {
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);
  const [isFetchingStatus, setIsFetchingStatus] = useState(false);

  const fetchStatus = useCallback(async () => {
    if (!isConnected) {
      return;
    }
    setIsFetchingStatus(true);
    try {
      const data = await rconRequest('/api/rcon/status', config);
      if (data.success) {
        setServerInfo(data.status);
      }
    } catch (err) {
      console.error('Failed to fetch status', err);
    } finally {
      setIsFetchingStatus(false);
    }
  }, [isConnected, config]);

  return {
    serverInfo,
    isFetchingStatus,
    fetchStatus,
  };
}
