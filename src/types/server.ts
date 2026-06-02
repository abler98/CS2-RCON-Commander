/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ServerDetails {
  host: string;
  port: string;
  password: string;
}

// Lifecycle of the RCON connection. Single source of truth in useRcon; `error`
// is paired with a `connectionError` message.
export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

export interface Player {
  userId: string;
  name: string;
  ping: string;
  time: string;
  address: string;
  state: string;
  isBot: boolean;
}

// Parsed `status` payload returned by /api/rcon/status (see parseCs2Status in
// server.ts). Counts are numbers; gameType/gameMode are the raw numeric strings.
export interface ServerInfo {
  hostname: string;
  map: string;
  players: number;
  humans: number;
  bots: number;
  maxPlayers: number;
  version: string;
  udp_ip: string;
  os_type: string;
  steamid: string;
  playerList: Player[];
  gameType: string;
  gameMode: string;
}
