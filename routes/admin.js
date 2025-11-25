const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const { calculatePointsAndRankings } = require('../controllers/scoringController');

// --- ENDPOINT DI TEST ADMIN: INSERISCI PARTITA (POST /api/admin/match) ---
// Questo endpoint è usato per popolare il DB con nuove partite
router.post('/match', async (req, res) => {
    try {
        const newMatch = new Match(req.body);
        await newMatch.save();
        res.status(201).json(newMatch);
    } catch (err) {
        // Se i dati inviati non corrispondono allo schema Mongoose, restituisce errore 400
        res.status(400).json({ msg: 'Errore nell\'inserimento della partita. Dati non validi.', error: err.message });
    }
});

// --- ENDPOINT AMMINISTRATIVO: CALCOLA PUNTI PER GIORNATA (POST /api/admin/calculate-points) ---
// Avvia la logica per confrontare pronostici e risultati finali e aggiornare i punteggi
router.post('/calculate-points', calculatePointsAndRankings);

module.exports = router;