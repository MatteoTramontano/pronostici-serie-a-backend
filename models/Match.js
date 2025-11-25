const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
    giornata: {
        type: Number,
        required: true
    },
    casa: {
        type: String,
        required: true
    },
    ospite: {
        type: String,
        required: true
    },
    // Data e ora di inizio per bloccare i pronostici
    kickOffTime: {
        type: Date,
        required: true
    },
    // Risultato finale ('1', 'X', '2'). Inizialmente nullo.
    finalResult: {
        type: String,
        enum: ['1', 'X', '2', null], 
        default: null
    }
});

// QUESTA LINEA È CRUCIALE! Esporta il Modello
module.exports = mongoose.model('Match', MatchSchema);