
const { auth } = require("../config/firebaseadmin");

function authMiddleware(req, res, next) {

    
    const authHeader = req.headers.authorization;

    const token = authHeader && authHeader.split(" ")[1];

 
    if (!token) {
        return res.status(401).json({
            message: "Access denied. No token provided."
        });
    }

    auth.verifyIdToken(token)

        .then(function(decodedToken) {

        
            req.user = decodedToken;

            next();

        })

        .catch(function(error) {

            console.log("Token verification failed:", error.message);

          
            return res.status(401).json({
                message: "Invalid or expired token."
            });

        });
}
module.exports = authMiddleware;
