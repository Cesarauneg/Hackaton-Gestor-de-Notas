const { Router } = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const { getAll, getOne, create, update, remove } = require('../controllers/notes.controller');

const router = Router();

// Todas las rutas de notas requieren autenticación
router.use(authMiddleware);

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
