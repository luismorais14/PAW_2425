const fs = require("fs");
const path = require("path");

/**
 * Middleware para processar imagens enviadas e eliminar imagens antigas.
 * 
 * - Salva os caminhos das novas imagens enviadas no `req.body.uploadedImages`.
 * - Exclui imagens antigas que estão presentes em `req.body.imagesToDelete`, se fornecido.
 * 
 * @param {Object} req 
 * @param {Object} res 
 * @param {Function} next 
 * @returns {void}
 */
module.exports = (req, res, next) => {
  req.body.uploadedImages = req.files?.map(file => `/images/restaurantsImages/${file.filename}`) || [];
  
  if (req.body.imagesToDelete) {
    try {
      const imagesToDelete = typeof req.body.imagesToDelete === "string"
        ? JSON.parse(req.body.imagesToDelete)
        : req.body.imagesToDelete;

      imagesToDelete.forEach(imgPath => {
        const fullPath = path.join(__dirname, "../public", imgPath);
        fs.unlink(fullPath, err => {
          if (err) console.error("Erro ao apagar imagem:", fullPath, err);
        });
      });
    } catch (err) {
      return res.status(400).json({ error: "Invalid imagesToDelete format" });
    }
  }

  next();
};