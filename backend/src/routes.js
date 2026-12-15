import { Router } from 'express';
import { requireAuth } from './middleware/auth.js';
import { registrieren, ich } from './controllers/users.js';
import { aussagenlogik, praedikatenlogik, unifizierung, masterTheorem, trees } from './controllers/puzzles.js';
import { bestenliste, zeitEintragen } from './controllers/scores.js';

const router = Router();

router.post('/users', registrieren);
router.get('/users/me', requireAuth, ich);

router.post('/puzzles/aussagenlogik', requireAuth, aussagenlogik);
router.post('/puzzles/praedikatenlogik', requireAuth, praedikatenlogik);
router.post('/puzzles/unifizierung', requireAuth, unifizierung);
router.post('/puzzles/master-theorem', requireAuth, masterTheorem);
router.post('/puzzles/trees', requireAuth, trees);

router.get('/scores', bestenliste);
router.post('/scores', requireAuth, zeitEintragen);

export default router;
