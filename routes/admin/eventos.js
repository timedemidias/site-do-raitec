const express = require("express");

const router = express.Router();

const db =
  require("../../services/firebaseAdmin");



// MIDDLEWARE DE AUTENTICAÇÃO
function verificarAuth(req, res, next) {

  if (!req.session.usuario) {
    return res.redirect("/login");
  }

  next();

}


// PROTEGE TODAS AS ROTAS
router.use(verificarAuth);



//OBJETO DO EVENTO
function dadosDoEvento(body) {

  const {
    nome,
    slug,
    data,       // AAAA-MM-DD 
    local,
    imagem,     //A imagem pode ser a logo do evento :)
    descricao,
    conteudo
  } = body;

  return {
    nome,
    slug,
    data,
    local,
    imagem,
    descricao,
    conteudo
  };

}


// LISTAR EVENTOS
router.get("/eventos", async (req, res) => {

  try {

    const snapshot =
      await db.collection("eventos").get();

    const eventos = [];

    snapshot.forEach(doc => {

      eventos.push({
        id: doc.id,
        ...doc.data()
      });

    });

    // Mais recentes primeiro; eventos sem data vão para o fim
    eventos.sort((a, b) =>
      (b.data || "").localeCompare(a.data || "")
    );

    res.render("admin/eventos/index", {
      eventos
    });

  } catch (erro) {

    console.error(erro);

    res.send("Erro ao buscar eventos");

  }

});


// TELA CRIAR
router.get("/eventos/criar", (req, res) => {

  res.render("admin/eventos/criar");

});


// CRIAR EVENTO
router.post("/eventos/criar", async (req, res) => {

  try {

    await db.collection("eventos")
      .add(dadosDoEvento(req.body));

    res.redirect("/admin/eventos");

  } catch (erro) {

    console.error(erro);

    res.send("Erro ao criar evento");

  }

});


// TELA EDITAR
router.get("/eventos/:id/editar", async (req, res) => {

  try {

    const doc =
      await db.collection("eventos")
        .doc(req.params.id)
        .get();

    if (!doc.exists) {
      return res.send("Evento não encontrado");
    }

    const evento = {
      id: doc.id,
      ...doc.data()
    };

    res.render("admin/eventos/editar", {
      evento
    });

  } catch (erro) {

    console.error(erro);

    res.send("Erro ao carregar evento");

  }

});


// EDITAR EVENTO
router.post("/eventos/:id/editar", async (req, res) => {

  try {

    await db.collection("eventos")
      .doc(req.params.id)
      .update(dadosDoEvento(req.body));

    res.redirect("/admin/eventos");

  } catch (erro) {

    console.error(erro);

    res.send("Erro ao editar evento");

  }

});


// DELETAR EVENTO
router.post("/eventos/:id/deletar", async (req, res) => {

  try {

    await db.collection("eventos")
      .doc(req.params.id)
      .delete();

    res.redirect("/admin/eventos");

  } catch (erro) {

    console.error(erro);

    res.send("Erro ao deletar evento");

  }

});


module.exports = router;