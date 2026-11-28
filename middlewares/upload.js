
const multer = require("multer");

// Formatos permitidos
const FORMATOS = ["image/jpeg", "image/png", "image/webp"];

// Limite de 5 MB por imagem
const TAMANHO_MAXIMO = 5 * 1024 * 1024;

// Configuração do Multer
const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: TAMANHO_MAXIMO,
        files: 10
    },

    fileFilter: (req, file, cb) => {
        if (!FORMATOS.includes(file.mimetype)) {
            return cb(new Error("FORMATO_INVALIDO"));
        }

        cb(null, true);
    }

}).array("imagens", 10);

// Middleware exportado
module.exports = function uploadImagem(req, res, next) {

    upload(req, res, (erro) => {

        if (!erro) return next();

        console.error("[MULTER] Erro:", erro);

        let msg = "Erro no upload.";

        if (erro.code === "LIMIT_FILE_SIZE") {
            msg = "Cada imagem deve ter no máximo 5 MB.";
        }

        if (erro.code === "LIMIT_FILE_COUNT") {
            msg = "Você pode enviar no máximo 10 imagens.";
        }

        if (erro.code === "LIMIT_UNEXPECTED_FILE") {
            msg = "Campo de arquivo inválido.";
        }

        if (erro.message === "FORMATO_INVALIDO") {
            msg = "Formato inválido. São aceitos apenas arquivos em JPG, PNG ou WEBP.";
        }

        req.erroUpload = msg;
        next();
    });
};
