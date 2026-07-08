import type { IssueReport } from '../domain/types'

export const initialReports: IssueReport[] = [
  {
    id: 1,
    type: 'flooding',
    area: 'City Camp Central',
    status: 'Verified',
    source: 'Verified official',
    description: 'Water pooling near a low drainage point',
    reportedAt: '12:20 PM',
    coordinates: [16.408, 120.593],
  },
  {
    id: 2,
    type: 'fallen tree',
    area: 'Camp 7',
    status: 'Pending',
    source: 'Community',
    description: 'Branch blocking one lane on a steep road',
    reportedAt: '1:05 PM',
    coordinates: [16.38, 120.604],
  },
  {
    id: 3,
    type: 'landslide',
    area: 'Irisan',
    status: 'Verified',
    source: 'Verified official',
    description: 'Soil movement reported near hillside access road',
    reportedAt: '1:42 PM',
    coordinates: [16.415, 120.558],
  },
]
