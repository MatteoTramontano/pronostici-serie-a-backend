const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Importa il Modello Utente che abbiamo creato
const User = require('../models/User');

// --- ROTTA 1: REGISTRAZIONE UTENTE (POST /api/auth/signup) ---
router.post('/signup', async (req, res) => {
    try {
        const { username, password } = req.body; // Estrai i dati dalla richiesta

        // 1. Verifica se l'utente esiste già
        let user = await User.findOne({ username });
        if (user) {
            return res.status(400).json({ msg: 'Utente già esistente.' });
        }

        // 2. Crea un nuovo utente e cripta la password
        user = new User({
            username,
            password 
        });

        // Genera un "sale" (sale) e hasha la password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        // 3. Salva l'utente nel database
        await user.save();

        // 4. Crea e invia il Token JWT (login automatico dopo la registrazione)
        const payload = {
            user: {
                id: user.id
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET, // Segreto dal file .env
            { expiresIn: '5h' }, // Il token scade dopo 5 ore
            (err, token) => {
                if (err) throw err;
                res.json({ token, username: user.username, totalScore: user.totalScore });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Errore del server');
    }
});

// --- ROTTA 2: LOGIN UTENTE (POST /api/auth/login) ---
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // 1. Verifica se l'utente esiste
        let user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ msg: 'Credenziali non valide.' });
        }

        // 2. Confronta la password fornita con l'hash salvato nel DB
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Credenziali non valide.' });
        }

        // 3. Crea e invia il Token JWT
        const payload = {
            user: {
                id: user.id
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '5h' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, username: user.username, totalScore: user.totalScore });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Errore del server');
    }
});

module.exports = router;