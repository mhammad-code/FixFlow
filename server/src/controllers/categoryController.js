// Return public details for active service categories.
import Category from '../models/Category.js'

export async function listCategories(req, res) {
  const categories = await Category.find({ active: true }).select('slug name iconKey -_id').lean()
  res.json({ data: categories })
}
