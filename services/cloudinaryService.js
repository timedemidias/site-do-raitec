require("dotenv").config();
const cloudinary = require("cloudinary").v2; // <-- Correção crucial: usar o .v2

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

function enviarImagem(buffer, destino = "raitec/projetos") {
    return new Promise((resolve, reject) => {

        console.log("[CLOUDINARY] Iniciando upload...");
        console.log("[CLOUDINARY] Tamanho:", buffer.length, "bytes");

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: destino,
                resource_type: "image",
                timeout: 60000, // Aumentado para 60s para evitar quedas em conexões lentas
                allowed_formats: ["jpg", "png", "webp"],
                transformation: [{ width: 1600, crop: "limit" }]
            },
            (erro, resultado) => {
                if (erro) {
                    console.error("[CLOUDINARY] Erro no retorno:", erro);
                    return reject(erro);
                }

                console.log("[CLOUDINARY] Upload concluído com sucesso!");

                resolve({
                    url: resultado.secure_url,
                    publicId: resultado.public_id
                });
            }
        );

        stream.on("error", erro => {
            console.error("[CLOUDINARY] Erro no stream:", erro);
            reject(erro);
        });

        // Envia o buffer do Multer para dentro do stream do Cloudinary
        stream.end(buffer);
    });
}

async function excluirImagem(publicId) {
    if (!publicId) return false;
    try {
        const r = await cloudinary.uploader.destroy(publicId, {
            resource_type: "image",
            invalidate: true
        });
        return r.result === "ok";
    } catch (e) {
        console.error("[CLOUDINARY] Erro ao excluir imagem:", e);
        return false;
    }
}

module.exports = {
    enviarImagem,
    excluirImagem
};