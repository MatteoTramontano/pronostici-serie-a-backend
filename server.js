// Importa i pacchetti necessari
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Carica le variabili dal file .env

// --- Configurazione del Server ---
const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware: Permette al server di leggere i dati JSON nelle richieste
app.use(cors()); // <--- 2. Abilita CORS
app.use(express.json());

// --- Connessione al Database MongoDB ---
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Connessione a MongoDB riuscita!');
        
        // Avvia il server Express solo se la connessione al DB è OK
        app.listen(PORT, () => {
            console.log(`🌍 Server in ascolto sulla porta ${PORT}`);
            console.log(`Accessibile all'indirizzo: http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Errore di connessione a MongoDB:', err.message);
        // Esci dal processo se non puoi connetterti al DB
        process.exit(1); 
    });


// ... (codice di connessione al DB) ...

// --- ROTTA DI TEST (Endpoint) ---
app.get('/', (req, res) => {
    res.status(200).send('Benvenuto nel Backend dei Pronostici Serie A!');
});

// 1. Rotte di Autenticazione (Login/Signup)
app.use('/api/auth', require('./routes/auth'));

// 2. Rotte di Partite/Pronostici/Classifica
app.use('/api/predictions', require('./routes/predictions'));

// 3. Rotte Amministrative (Calcolo Punti e Inserimento Dati Iniziali) <-- QUESTA È LA RIGA MANCANTE
app.use('/api/admin', require('./routes/admin'));