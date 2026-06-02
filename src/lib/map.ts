/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { MapTag, MapEntry, RawMap } from '../types/maps';

export const getMapMetadata = (id: string) => {
  const lowId = id.toLowerCase();

  let tag: MapTag | undefined = undefined;
  let cleanName = id;

  // CS2/CS:GO conventions
  if (lowId.includes('de_')) {
    tag = 'Defusal';
  } else if (lowId.includes('cs_') || lowId.includes('cs2_')) {
    tag = 'Hostage Rescue';
  } else if (lowId.includes('ar_')) {
    tag = 'Arms Race';
  }

  // Clean name: remove prefixes like de_, cs_, cs2_, ar_ or mirror_cs_
  // we want to remove the specific tag markers
  // Example: de_dust2 -> dust2, mirror_cs_office -> mirror office
  cleanName = cleanName.replace(/^(de_|cs_|cs2_|ar_)/i, '');
  cleanName = cleanName.replace(/(_de_|_cs_|_cs2_|_ar_)/i, ' ');

  // Final polish on name
  cleanName = cleanName
    .split(/[_/]/)
    .map((part: string) => {
      const lower = part.toLowerCase();
      if (lower === 'cs2') return 'CS2';
      if (lower === 'cs') return 'CS';
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  return { tag, name: cleanName };
};

export const formatMapLabel = (rawName: string) => {
  return rawName
    .split(/[_/]/)
    .map((part: string) => {
      const lower = part.toLowerCase();
      if (lower === 'cs2') return 'CS2';
      if (lower === 'cs') return 'CS';
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    })
    .join(' ');
};

export const isValidServerMap = (map: RawMap) => {
  const id = String(map.id || map.name || '').toLowerCase();
  return (
    /^[a-z0-9_-]+$/.test(id) &&
    !id.includes('/') &&
    !id.includes('vanity') &&
    !/(^editor|^graphics|^lobby|^prefabs|^templates|^ui|^workshop|^server)/.test(id)
  );
};

export const thumbnailUrl = (rawId: string) =>
  `https://raw.githubusercontent.com/ggMartinez/CS2-Maps-Images/main/maps/${rawId}.png`;

// Merge the default + workshop map sources, tag each via getMapMetadata, then
// filter by search/tag and sort by name (or grouped by source). Pure.
export const buildMapList = (opts: {
  defaultMapOptions: RawMap[];
  workshopMaps: RawMap[];
  mapSearch: string;
  mapTagFilter: string;
  mapSortOrder: string;
}): MapEntry[] => {
  const { defaultMapOptions, workshopMaps, mapSearch, mapTagFilter, mapSortOrder } = opts;

  const defaults: MapEntry[] = defaultMapOptions.map((m) => {
    const raw = m.id || m.name || '';
    return { ...getMapMetadata(raw), id: m.id || m.name || '', rawName: raw, type: 'default' };
  });

  const workshop: MapEntry[] = workshopMaps.map((m) => {
    const raw = m.name || m.id || '';
    return {
      ...getMapMetadata(raw),
      id: (m.id || m.name || '').toLowerCase(),
      rawName: raw.toLowerCase(),
      type: 'workshop',
    };
  });

  return [...defaults, ...workshop]
    .filter((map) => {
      const matchesSearch =
        map.name.toLowerCase().includes(mapSearch.toLowerCase()) ||
        map.rawName.toLowerCase().includes(mapSearch.toLowerCase());
      const matchesTag = mapTagFilter === 'all' || map.tag === mapTagFilter;
      return matchesSearch && matchesTag;
    })
    .sort((a, b) => {
      if (mapSortOrder === 'source') {
        if (a.type !== b.type) return a.type === 'default' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
};
