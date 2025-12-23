import { Router } from 'express';
import { geocode, reverseGeocode } from '../controllers/location.controller.js';

const router = Router();

router.get('/geocode', geocode);
router.get('/reverse', reverseGeocode);

export default router;
