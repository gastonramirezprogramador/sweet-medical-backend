const jwt = require('jsonwebtoken');
const { 
    JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET,
    JWT_ACCESS_EXPIRES_IN,
    JWT_REFRESH_EXPIRES_IN
} = require('../../config/index');

class Token {
    static generateAccessToken(user) {
        return jwt.sign({
            id: user.id,
            username: user.username,
            roles: user.roles
        }, JWT_ACCESS_SECRET, { expiresIn: Number(JWT_ACCESS_EXPIRES_IN) });
    }

    static generateRefreshToken(user) {
        return jwt.sign({ 
            id: user.id 
        }, JWT_REFRESH_SECRET, { expiresIn: Number(JWT_REFRESH_EXPIRES_IN) });
    }

    static verifyAccessToken(token) {
        return new Promise((resolve, reject) => {
            jwt.verify(token, JWT_ACCESS_SECRET, (err, decoded) => {
                if (err){
                    return reject(err);
                }
                
                resolve(decoded);
            });
        });
    }

    static verifyRefreshToken(token) {
        return new Promise((resolve, reject) => {
            jwt.verify(token, JWT_REFRESH_SECRET, (err, decoded) => {
                if (err){
                    return reject(err);
                }
                
                resolve(decoded);
            });
        });
    }
}

module.exports = Token;