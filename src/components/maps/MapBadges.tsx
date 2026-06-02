/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { MapEntry, MapTag } from '../../types/maps';

type BadgeVariant = 'grid' | 'list';

const BASE = 'text-[8px] font-bold px-1.5 py-0.5 rounded tracking-widest uppercase';

// Grid sits on a dark image overlay (solid fills); list sits on a panel (subtle
// tinted fills with borders).
const TYPE_CLASS: Record<BadgeVariant, Record<MapEntry['type'], string>> = {
  grid: {
    workshop: 'bg-cs-blue/80 text-white',
    default: 'bg-white/10 text-white border border-white/10',
  },
  list: {
    workshop: 'bg-cs-blue/20 text-cs-blue border border-cs-blue/30',
    default: 'bg-cs-muted/10 text-cs-muted border border-cs-border',
  },
};

const TAG_CLASS: Record<BadgeVariant, Record<MapTag, string>> = {
  grid: {
    Defusal: 'bg-cs-red/80 text-white',
    'Hostage Rescue': 'bg-cs-green/80 text-white',
    'Arms Race': 'bg-cs-purple/80 text-white',
  },
  list: {
    Defusal: 'bg-cs-red/20 text-cs-red border border-cs-red/30',
    'Hostage Rescue': 'bg-cs-green/20 text-cs-green border border-cs-green/30',
    'Arms Race': 'bg-cs-purple/20 text-cs-purple border border-cs-purple/30',
  },
};

// The source (Workshop/Default) + optional gameplay tag badges shared by the
// grid card and list row.
export default function MapBadges({ map, variant }: { map: MapEntry; variant: BadgeVariant }) {
  return (
    <div className={variant === 'grid' ? 'flex gap-1 flex-wrap' : 'flex gap-1'}>
      <span className={`${BASE} ${TYPE_CLASS[variant][map.type]}`}>
        {map.type === 'workshop' ? 'Workshop' : 'Default'}
      </span>
      {map.tag && (
        <span
          className={`${BASE} ${variant === 'grid' ? 'shadow-sm ' : ''}${TAG_CLASS[variant][map.tag]}`}
        >
          {map.tag}
        </span>
      )}
    </div>
  );
}
