import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// Only four public, synthetic classroom profiles. No names or login data.
export const demoStyles = sqliteTable('demo_styles', {
  slot: integer('slot').primaryKey(),
  editKey: text('edit_key').notNull(),
  revision: integer('revision').notNull().default(0),
  style: text('style').notNull().default('{}')
});

// Pseudonymous practice journals. Separate student and teacher capabilities.
export const journals = sqliteTable('continuity', {
  learner: text('learner').primaryKey(),
  tutor: text('tutor').notNull().unique(),
  grade: integer('grade').notNull(),
  revision: integer('revision').notNull().default(0),
  history: text('history').notNull().default('[]')
});
