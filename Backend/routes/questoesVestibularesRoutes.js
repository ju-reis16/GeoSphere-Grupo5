const express = require('express');
const controller = require('../controllers/questoesVestibularesController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Rotas de leitura (públicas)
router.get('/', controller.listar);
router.get('/categorias', controller.listarCategorias);
router.get('/vestibulares', controller.listarVestibulares);
router.get('/vestibular/:vestibular', controller.buscarPorVestibular);
router.get('/categoria/:categoria', controller.buscarPorCategoria);
router.get('/questao/:palavra', controller.buscarPorPergunta);
router.get('/tema/:tema', controller.buscarTemas);
router.get('/material-auxiliar/:categoria', controller.buscarMaterialAuxiliar);
router.get('/questoes-vestibulares', controller.buscarQuestoesVestibulares);
router.get('/questoes/:id', controller.buscarQuestaoPorId);
router.get('/view-flashcards', controller.buscarFlashcards);

// Rotas de escrita (protegidas por JWT)
router.post('/questoes', authMiddleware, controller.criarQuestao);
router.put('/questoes/:id', authMiddleware, controller.atualizarQuestao);
router.delete('/questoes/:id', authMiddleware, controller.removerQuestao);

router.post('/flashcards', authMiddleware, controller.criarFlashcard);
router.put('/flashcards/:id', authMiddleware, controller.atualizarFlashcard);
router.delete('/flashcards/:id', authMiddleware, controller.removerFlashcard);

module.exports = router;
