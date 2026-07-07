import type { Barangay, Coordinates } from '../domain/types'

export const BAGUIO_COORDINATES: Coordinates = [16.4023, 120.596]

export const barangays: Barangay[] = [
  {
    name: 'Irisan',
    risk: 'High',
    notes: [
      'Landslide-prone slopes near hillside communities',
      'Road sections can narrow during heavy rainfall',
      'Check travel before moving toward Marcos Highway',
    ],
    avoid: 'Avoid steep roads when rain is continuous.',
    coordinates: [16.414, 120.555],
  },
  {
    name: 'Camp 7',
    risk: 'Moderate',
    notes: [
      'Steep road area with sharp curves',
      'Fog and low visibility can slow evacuation routes',
      'Watch for loose soil along cut slopes',
    ],
    avoid: 'Use main roads and avoid shortcuts during downpour.',
    coordinates: [16.377, 120.606],
  },
  {
    name: 'City Camp Central',
    risk: 'Moderate',
    notes: [
      'Flooding can collect near low drainage points',
      'Foot traffic increases near school and market routes',
      'Keep phones charged before afternoon rain',
    ],
    avoid: 'Avoid low areas when drains overflow.',
    coordinates: [16.409, 120.594],
  },
  {
    name: 'Loakan Proper',
    risk: 'Low',
    notes: [
      'Airport road can become slippery during fog',
      'Open road segments need slower travel',
      'Prepare for delayed transport during storms',
    ],
    avoid: 'Reduce speed near exposed road sections.',
    coordinates: [16.374, 120.624],
  },
]

export const safePlaces = [
  { name: 'Baguio City Hall area', coordinates: [16.4124, 120.5931] as Coordinates },
  { name: 'Burnham Park open area', coordinates: [16.411, 120.5956] as Coordinates },
  { name: 'Baguio Convention Center area', coordinates: [16.4059, 120.5993] as Coordinates },
]
