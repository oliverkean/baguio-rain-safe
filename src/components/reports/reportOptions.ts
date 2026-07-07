import { FileWarning, PlugZap, Route, TreePine, Waves } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReportType } from '../../domain/types'

export const reportOptions: Array<{ type: ReportType; icon: LucideIcon }> = [
  { type: 'fallen tree', icon: TreePine },
  { type: 'road blocked', icon: Route },
  { type: 'flooding', icon: Waves },
  { type: 'landslide', icon: FileWarning },
  { type: 'power outage', icon: PlugZap },
]

export function getReportIcon(type: ReportType) {
  return reportOptions.find((option) => option.type === type)?.icon ?? FileWarning
}
