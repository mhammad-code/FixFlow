// Insert the initial service catalog while preserving existing categories.
import Category from '../models/Category.js'

const services = [
  ['electrical', 'Electrician', 'Zap'],
  ['plumbing', 'Plumber', 'Wrench'],
  ['ac-repair', 'AC Repair', 'Snowflake'],
  ['carpentry', 'Carpenter', 'Hammer'],
  ['painting', 'Painter', 'PaintRoller'],
  ['cleaning', 'Cleaning', 'Sparkles'],
]

export async function seedCategories() {
  const now = new Date()
  await Category.bulkWrite(services.map(([slug, name, iconKey]) => ({
    updateOne: {
      filter: { slug },
      update: { $setOnInsert: { slug, name, iconKey, active: true, createdAt: now, updatedAt: now } },
      upsert: true,
      timestamps: false,
    },
  })))
}
