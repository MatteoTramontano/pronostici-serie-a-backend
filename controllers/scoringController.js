const asyncHandler = require('express-async-handler');
const Match = require('../models/Match');
const Prediction = require('../models/Prediction');
const User = require('../models/User');

const calculatePointsAndRankings = asyncHandler(async (req, res) => {
    const { giornata } = req.body;

    if (!giornata) {
        return res.status(400).json({ msg: 'Specificare il numero di giornata da calcolare.' });
    }

    const matchesToProcess = await Match.find({ 
        giornata: giornata,
        finalResult: { $ne: null } 
    });

    if (matchesToProcess.length === 0) {
        return res.status(404).json({ msg: `Nessuna partita con risultato finale trovata per la Giornata ${giornata}.` });
    }
    
    const userIds = await User.find().select('_id');

    for (const user of userIds) {
        let pointsGained = 0;

        const userPredictions = await Prediction.find({
            userId: user._id,
            matchId: { $in: matchesToProcess.map(m => m._id) }
        }).populate('matchId');

        for (const prediction of userPredictions) {
            const finalResult = prediction.matchId.finalResult;
            
            if (finalResult && prediction.prediction === finalResult) {
                pointsGained += 1; 
                
                await Prediction.updateOne(
                    { _id: prediction._id },
                    { $set: { isCorrect: true } }
                );
            }
        }
        
        if (pointsGained > 0) {
            await User.updateOne(
                { _id: user._id },
                { $inc: { totalScore: pointsGained } }
            );
        }
    }

    res.json({ 
        msg: `Calcolo completato per la Giornata ${giornata}. Punteggi aggiornati per tutti gli utenti.` 
    });
});

module.exports = { calculatePointsAndRankings };