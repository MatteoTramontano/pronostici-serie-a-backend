const mongoose = require('mongoose');

const PredictionSchema = new mongoose.Schema({
    // Riferimento all'ID dell'utente
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // Riferimento all'ID della partita
    matchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Match',
        required: true
    },
    // La previsione: '1', 'X' o '2'
    prediction: {
        type: String,
        enum: ['1', 'X', '2'],
        required: true
    },
    isCorrect: {
        type: Boolean,
        default: false
    }
});

// Assicura che un utente possa avere un solo pronostico per partita
PredictionSchema.index({ userId: 1, matchId: 1 }, { unique: true });

module.exports = mongoose.model('Prediction', PredictionSchema);