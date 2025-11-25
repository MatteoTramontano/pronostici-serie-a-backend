const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware'); // Importa il middleware
const Match = require('../models/Match');
const Prediction = require('../models/Prediction');
const User = require('../models/User'); // Necessario per la classifica

// --- ROTTA 1: OTTENERE TUTTE LE PARTITE DISPONIBILI (GET /api/predictions/matches) ---
// Questa rotta non richiede autenticazione
router.get('/matches', async (req, res) => {
    try {
        // Ordina per data e ora di inizio
        const matches = await Match.find().sort({ kickOffTime: 1 });
        res.json(matches);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Errore server nel recupero delle partite');
    }
});

// --- ROTTA 2: INVIARE UN NUOVO PRONOSTICO (POST /api/predictions) ---
// REQUIRES AUTH: Solo utenti con token valido possono accedere
router.post('/', auth, async (req, res) => {
    try {
        const { matchId, prediction } = req.body;
        const userId = req.user.id; // L'ID utente è stato estratto dal token dal middleware 'auth'

        // 1. Verifica se la partita è già iniziata
        const match = await Match.findById(matchId);
        if (!match) {
            return res.status(404).json({ msg: 'Partita non trovata.' });
        }
        
        // Verifica l'orario di inizio: se l'ora attuale è maggiore o uguale a kickOffTime
        if (new Date() >= match.kickOffTime) {
             return res.status(400).json({ msg: 'Impossibile inviare il pronostico: la partita è già iniziata.' });
        }

        // 2. Crea o aggiorna il pronostico
        // L'indice unico in PredictionSchema previene doppi pronostici
        let newPrediction = await Prediction.findOneAndUpdate(
            { userId, matchId },
            { prediction },
            { new: true, upsert: true } // 'upsert: true' crea il record se non esiste
        );

        res.json({ msg: 'Pronostico salvato con successo!', prediction: newPrediction });

    } catch (err) {
        // Questo errore cattura anche il caso di previsione non valida ('1', 'X', '2')
        console.error(err.message);
        res.status(500).send('Errore server nel salvataggio del pronostico');
    }
});

// --- ROTTA 3: OTTENERE LA CLASSIFICA GENERALE (GET /api/predictions/ranking) ---
// Non richiede autenticazione
router.get('/ranking', async (req, res) => {
    try {
        // Recupera tutti gli utenti e ordina per punteggio totale (dal più alto al più basso)
        const ranking = await User.find()
            .select('username totalScore') // Seleziona solo i campi necessari
            .sort({ totalScore: -1 }); 
            
        res.json(ranking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Errore server nel recupero della classifica');
    }
});

module.exports = router;