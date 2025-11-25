const jwt = require('jsonwebtoken');

// Middleware: Verifica la validità del token JWT
module.exports = function (req, res, next) {
    // 1. Estrai il token dall'header
    // Il token viene inviato tipicamente nell'header 'x-auth-token' o 'Authorization'
    const token = req.header('x-auth-token'); 

    // 2. Controlla se il token esiste
    if (!token) {
        return res.status(401).json({ msg: 'Nessun token, autorizzazione negata.' });
    }

    try {
        // 3. Verifica il token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // 4. Aggiungi l'utente dal payload del token all'oggetto request (req)
        // In questo modo, le rotte successive sapranno chi è l'utente
        req.user = decoded.user;
        
        next(); // Passa alla prossima funzione (la rotta vera e propria)

    } catch (err) {
        // Se il token non è valido (scaduto o modificato)
        res.status(401).json({ msg: 'Token non valido.' });
    }
};