import {
  doublePrecision,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

export const riskLevel = pgEnum('risk_level', ['Low', 'Moderate', 'High'])
export const reportStatus = pgEnum('report_status', ['Pending', 'Verified', 'Resolved'])
export const reportType = pgEnum('report_type', [
  'fallen tree',
  'road blocked',
  'flooding',
  'landslide',
  'power outage',
])

export const barangayRiskNotes = pgTable('barangay_risk_notes', {
  id: serial('id').primaryKey(),
  barangay: text('barangay').notNull(),
  risk: riskLevel('risk').notNull(),
  note: text('note').notNull(),
  avoid: text('avoid').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
})

export const issueReports = pgTable('issue_reports', {
  id: serial('id').primaryKey(),
  submittedBy: uuid('submitted_by'),
  type: reportType('type').notNull(),
  area: text('area').notNull(),
  status: reportStatus('status').notNull().default('Pending'),
  description: text('description').notNull(),
  evidenceUrl: text('evidence_url'),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const adminProfiles = pgTable('admin_profiles', {
  userId: uuid('user_id').primaryKey(),
  displayName: text('display_name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
