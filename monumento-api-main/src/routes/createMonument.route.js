const { MonumentModel } = require('../db/sequelize');
const { handleError } = require('../../helper');

module.exports = (app) => {
  app.post('/api/monuments', async (req, res) => {
    try {
      const { monument } = req.body;
      if (!monument) {
        return res.status(400).json({ message: "Body invalide: clé 'monument' manquante", data: null });
      }

      const created = await MonumentModel.create(monument);

      const io = app.get('io'); 
      if (io) {
        io.emit('newMonument', {
          event: 'newMonument',
          data: {
            id: created.id,
            title: created.title,
            description: created.description,
            createdAt:
              created.created instanceof Date
                ? created.created.toISOString()
                : (created.created ?? new Date().toISOString())
          }
        });
      }

      const message = `Le monument ${created.title} a bien été créé.`;
      return res.status(201).json({ message, data: created });
    } catch (error) {
      const message = "Le monument n'a pas pu être créé. Réessayez dans quelques instants.";
      return handleError(res, error, message);
    }
  });
};
