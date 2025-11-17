import { Router } from 'express';
import { BookingController } from '../controllers/BookingController';

const router = Router();

router.post('/', BookingController.create);
router.get('/', BookingController.getAll);
router.post('/:id/cancel', BookingController.cancel);

export default router;
