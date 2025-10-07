const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Caminho onde as imagens dos restaurantes serão armazenadas.
 */
const uploadDir = path.join(__dirname, '../public/images/restaurantsImages');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Verifica se a pasta de upload existe.
 * Se não existir, cria a pasta.
 */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

module.exports = upload;