import {
  BatteryCharging,
  Check,
  ClipboardCheck,
  Droplets,
  PhoneCall,
  Umbrella,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ChecklistItem } from '../../domain/types'

type EmergencyChecklistProps = {
  items: ChecklistItem[]
  checkedItems: Record<string, boolean>
  onToggleItem: (itemId: string, checked: boolean) => void
}

const checklistIcons: Record<string, LucideIcon> = {
  umbrella: Umbrella,
  powerbank: BatteryCharging,
  water: Droplets,
  documents: ClipboardCheck,
  contacts: PhoneCall,
}

export function EmergencyChecklist({
  items,
  checkedItems,
  onToggleItem,
}: EmergencyChecklistProps) {
  const completedCount = Object.values(checkedItems).filter(Boolean).length

  return (
    <article className="panel checklist-panel" id="checklist">
      <div className="section-heading compact">
        <div>
          <h2>Emergency Checklist</h2>
          <p>
            {completedCount} of {items.length} ready.
          </p>
        </div>
      </div>

      <div className="checklist">
        {items.map((item) => {
          const Icon = checklistIcons[item.id] ?? ClipboardCheck
          const checked = checkedItems[item.id]

          return (
            <label className={checked ? 'check-row checked' : 'check-row'} key={item.id}>
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onToggleItem(item.id, event.target.checked)}
              />
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
              {checked && <Check size={17} aria-hidden="true" />}
            </label>
          )
        })}
      </div>
    </article>
  )
}
