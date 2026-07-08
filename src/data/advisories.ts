import type { Advisory } from '../domain/types'

export const advisories: Advisory[] = [
  {
    id: 1,
    title: 'Monitor heavy rain advisories',
    source: 'PAGASA',
    level: 'High',
    message: 'Check official rainfall and thunderstorm updates before travel.',
    updatedAt: 'Updated today',
  },
  {
    id: 2,
    title: 'Report road hazards early',
    source: 'Baguio CDRRMO',
    level: 'Moderate',
    message: 'Send location details when reporting flooding, fallen trees, or landslide signs.',
    updatedAt: 'Preparedness note',
  },
  {
    id: 3,
    title: 'Keep evacuation decisions official',
    source: 'City advisory',
    level: 'Moderate',
    message: 'Use verified city announcements for evacuation and class suspension decisions.',
    updatedAt: 'Standing reminder',
  },
]
