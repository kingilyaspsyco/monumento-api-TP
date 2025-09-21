const { handleError } = require('../../helper');
const { FavoriteModel, MonumentModel } = require('../db/sequelize');

module.exports = (app) => {
  app.post('/api/favorites/:monumentId', async (req, res) => {
    try {
      const userId = req.user.id;
      const monumentId = Number(req.params.monumentId);

      if (!userId) return res.status(401).json({ message: 'Utilisateur non authentifié', data: null });
      if (!Number.isFinite(monumentId)) return res.status(400).json({ message: 'monumentId invalide', data: null });

      const monument = await MonumentModel.findByPk(monumentId);
      if (!monument) return res.status(404).json({ message: 'Monument non trouvé', data: null });

      const exists = await FavoriteModel.findOne({ where: { userId, monumentId } });
      if (exists) return res.status(400).json({ message: 'Ce monument est déjà dans vos favoris', data: null });

      const fav = await FavoriteModel.create({ userId, monumentId });
      return res.status(201).json({ message: 'Monument ajouté aux favoris', data: fav });
    } catch (err) {
      console.error('[favorites POST] error:', err);
      return handleError(res, err);
    }
  });

  app.delete('/api/favorites/:monumentId', async (req, res) => {
    try {
      const userId = req.user?.id ?? req.user?.userId;
      const monumentId = Number(req.params.monumentId);

      if (!userId) return res.status(401).json({ message: 'Utilisateur non authentifié', data: null });
      if (!Number.isFinite(monumentId)) return res.status(400).json({ message: 'monumentId invalide', data: null });

      const deleted = await FavoriteModel.destroy({ where: { userId, monumentId } });
      if (!deleted) return res.status(404).json({ message: 'Favori non trouvé', data: null });

      return res.status(204).end();
    } catch (err) {
      console.error('[favorites DELETE] error:', err);
      return handleError(res, err);
    }
  });

  app.get('/api/favorites', async (req, res) => {
    try {
      const userId = req.user?.id ?? req.user?.userId;
      if (!userId) return res.status(401).json({ message: 'Utilisateur non authentifié', data: null });

      const favs = await FavoriteModel.findAll({
        where: { userId },
        attributes: ['monumentId'],
        raw: true
      });

      const ids = [...new Set(favs.map(f => f.monumentId))];
      if (ids.length === 0) return res.json([]);

      const monuments = await MonumentModel.findAll({ where: { id: ids } });
      return res.json(monuments);
    } catch (err) {
      console.error('[favorites GET] error:', err);
      return handleError(res, err);
    }
  });
};
