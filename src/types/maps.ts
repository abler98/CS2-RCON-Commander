/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MapListEntry {
  id: string;
  name: string;
}

export type MapTag = 'Defusal' | 'Hostage Rescue' | 'Arms Race';

export type MapTagFilter = 'all' | MapTag;

export type MapSource = 'default' | 'workshop';

// A raw map record as returned by the server (workshop or installed) or seeded
// from MAP_LIST. Either id or name is always present.
export interface RawMap {
  id?: string;
  name?: string;
  rawName?: string;
  type?: MapSource;
}

// A fully-resolved map row produced by buildMapList: normalized id/name/rawName,
// a source type, and an optional gameplay tag.
export interface MapEntry {
  id: string;
  name: string;
  rawName: string;
  type: MapSource;
  tag?: MapTag;
}
