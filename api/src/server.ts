// Service api du gabarit : écoute sur PORT (8081 par défaut), journaux sur la sortie standard.
// Lancé directement par Node (suppression des types TypeScript), sans étape de compilation.
import { createServer } from "node:http";
import { migrer } from "./db.ts";
import { router } from "./routes.ts";

const port = Number(process.env.PORT ?? 8081);

function lireCorps(req: import("node:http").IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    const morceaux: Buffer[] = [];
    req.on("data", (m) => morceaux.push(m));
    req.on("end", () => {
      const texte = Buffer.concat(morceaux).toString("utf-8");
      if (!texte) return resolve(undefined);
      try {
        resolve(JSON.parse(texte));
      } catch {
        resolve(undefined);
      }
    });
  });
}

const serveur = createServer(async (req, res) => {
  const corps = req.method === "GET" || req.method === "HEAD" ? undefined : await lireCorps(req);
  const { statut, corps: reponse, corpsTexte, entetes } = await router({
    methode: req.method ?? "GET",
    url: req.url ?? "/",
    cookie: req.headers.cookie,
    hote: req.headers.host,
    corps,
  });
  const entetesReponse = { ...entetes };
  if (corpsTexte !== undefined) {
    res.writeHead(statut, entetesReponse).end(corpsTexte);
  } else if (reponse === undefined) {
    res.writeHead(statut, entetesReponse).end();
  } else {
    res.writeHead(statut, { ...entetesReponse, "Content-Type": "application/json" }).end(JSON.stringify(reponse));
  }
});

migrer()
  .then(() => serveur.listen(port, () => console.log(`api : à l'écoute sur le port ${port}`)))
  .catch((erreur: unknown) => {
    console.error("api : échec de la migration", erreur);
    process.exit(1);
  });

// Arrêt propre : le conteneur reçoit SIGTERM, on termine les requêtes en cours avant de sortir.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    console.log(`api : ${signal} reçu, arrêt`);
    serveur.close(() => process.exit(0));
  });
}
