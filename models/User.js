const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    // L'username deve essere unico per ogni giocatore
    username: {
        type: String,
        required: true,
        unique: true, // L'username deve essere unico
        trim: true
    },
    // Le password saranno salvate in formato hash (criptate)
    password: { 
        type: String,
        required: true
    },
    // Il punteggio totale per la classifica generale
    totalScore: {
        type: Number,
        default: 0
    },
    // Campo per tracciare quando l'utente è stato creato
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Questa linea trasforma lo schema in un modello usabile con metodi come findOne
module.exports = mongoose.model('User', UserSchema);