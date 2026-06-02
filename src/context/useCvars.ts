/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import type { ServerDetails } from '../types/server';
import type { CVar } from '../types/cvars';
import { rconRequest, errorMessage } from '../lib/api';

interface UseCvarsParams {
  config: ServerDetails;
  addLog: (type: 'command' | 'response' | 'error', content: string) => void;
  executeAction: (action: string, value?: string, target?: string) => Promise<boolean>;
}

// The cvars data layer behind CvarsContext: the parsed cvar directory, the raw
// cvarlist dump, the loading flag, and the raw-modal visibility. Wrapped by
// CvarsProvider (not tab-local) so the list outlives the Cvars/Actions tabs and
// the Raw modal in AppLayout; reads config/addLog/executeAction from the RCON
// core and is exposed via useCvarsContext().
export function useCvars({ config, addLog, executeAction }: UseCvarsParams) {
  const [cvars, setCvars] = useState<CVar[]>([]);
  const [rawCvars, setRawCvars] = useState('');
  const [showRawModal, setShowRawModal] = useState(false);
  const [isFetchingCvars, setIsFetchingCvars] = useState(false);

  const fetchCvars = useCallback(async () => {
    setIsFetchingCvars(true);
    try {
      const data = await rconRequest('/api/rcon/cvars', config);
      if (data.success) {
        setCvars(data.cvars);
        setRawCvars(data.raw);
      }
    } catch (err) {
      addLog('error', `Directory Fault: ${errorMessage(err)}`);
    } finally {
      setIsFetchingCvars(false);
    }
  }, [config, addLog]);

  // Only wired to onBlur/onClick/onChange handlers (Cvars/Actions tabs), so it's
  // a plain function with no dependency array to keep.
  const updateCvar = async (name: string, value: string) => {
    const success = await executeAction('cvar', value, name);
    if (success) {
      setCvars((prev) => prev.map((c) => (c.name === name ? { ...c, value } : c)));
    }
  };

  return {
    cvars,
    rawCvars,
    showRawModal,
    setShowRawModal,
    isFetchingCvars,
    fetchCvars,
    updateCvar,
  };
}
