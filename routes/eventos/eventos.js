const express = require("express");
const router = express.Router();
const db = require("../../services/firebaseAdmin");

// LISTA DE EVENTOS
router.get("/eventos", async (req, res) => {
  try {
    const snapshot = await db.collection("eventos").get();

    const eventos = [];
    snapshot.forEach(doc => {
      eventos.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // Ordena por data
    eventos.sort((a, b) => (a.data || "9999").localeCompare(b.data || "9999"));

    // Separação para o layout
    const hoje = new Date().toISOString().slice(0, 10);

    const proximos = eventos.filter(e => e.data && e.data >= hoje);
    const anteriores = eventos.filter(e => e.data && e.data < hoje).reverse();

    res.render("eventos/index", {
      eventos,                        // todos
      proximos,                       // "Vem aí"
      anteriores,                     // "Eventos anteriores"
      destaque: proximos[0] || null   // evento do topo da página
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).send("Erro ao buscar eventos");
  }
});


// EVENTO INDIVIDUAL
router.get("/eventos/:slug", async (req, res) => {
  try {
    const slug = req.params.slug;

    const snapshot = await db.collection("eventos")
      .where("slug", "==", slug)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(404).send("Evento não encontrado!");
    }

    const doc = snapshot.docs[0];

    const evento = {
      id: doc.id,
      ...doc.data()
    };

    res.render("eventos/evento", { evento });

  } catch (erro) {
    console.error(erro);
    res.status(500).send("Erro ao buscar evento");
  }
});


module.exports = router;