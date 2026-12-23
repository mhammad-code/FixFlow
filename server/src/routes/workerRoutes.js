// Expose public professional listings, profiles and free slot availability.
import { Router } from 'express'
import { listWorkers, getWorker, getSlots } from '../controllers/workerController.js'

const router = Router()
router.get('/', listWorkers)
router.get('/:id/slots', getSlots)
router.get('/:id', getWorker)

export default router
