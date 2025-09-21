const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const publicKey = fs.readFileSync(path.resolve(__dirname, './jwtRS256.key.pub'));

module.exports = (req, res, next) => {
  const openPaths = new Set([
    '/', '/favicon.ico',
    '/login', '/register', '/refreshToken',
    '/api/login', '/api/register', '/api/refreshToken',
  ]);

  if (
    openPaths.has(req.path) ||
    req.path === '/api-docs' ||
    req.path.startsWith('/api-docs/')
  ) {
    return next();
  }

  const authHeader = req.headers['authorization'] || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const headerToken = req.headers['x-access-token'];
  const token = bearerToken || headerToken;

  if (!token) {
    return res.status(401).json({ message: "Token d'authentification manquant", data: null });
  }

  jwt.verify(token, publicKey, { algorithms: ['RS256'] }, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Token d'authentification invalide", data: null });
    }

    const normalized = {
      id:
        decoded?.id ??
        decoded?.userId ??
        decoded?.sub ??
        decoded?.user?.id ??
        decoded?.data?.userId ??
        decoded?.data?.id,
      userName:
        decoded?.userName ??
        decoded?.username ??
        decoded?.user?.username ??
        decoded?.data?.username
    };

    if (!normalized.id) {
      return res.status(401).json({ message: "Utilisateur non authentifié", data: null });
    }

    req.user = normalized;
    next();
  });
};
