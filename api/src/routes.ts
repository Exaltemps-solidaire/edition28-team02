// Routage de l'API : une fonction async, testable sans démarrer de serveur HTTP.
// Le proxy d'entrée envoie /api/... à ce service sans retirer le préfixe : les routes métier
// se déclarent donc sous /api/v1/... ; /health et /sante restent à la racine (port 8081).
import { enteteCookieConnexion, estConnecte, verifierMotDePasse } from "./auth.ts";
import * as bd from "./db.ts";
import { validerEvenement, type EvenementEntree } from "./evenements.ts";
import { genererIcs } from "./ics.ts";
import { genererPageDetail } from "./post.ts";

export type Requete = {
  methode: string;
  url: string;
  cookie?: string;
  corps?: unknown;
  hote?: string;
};

export type Reponse = {
  statut: number;
  corps?: unknown;
  corpsTexte?: string;
  entetes?: Record<string, string>;
};

function nonConnecte(requete: Requete): boolean {
  return !estConnecte(requete.cookie);
}

export async function router(requete: Requete): Promise<Reponse> {
  const chemin = new URL(requete.url, "http://api").pathname;
  const segmentsAnnulation = chemin.match(/^\/api\/v1\/admin\/evenements\/(\d+)\/annuler$/);
  const segmentsIcs = chemin.match(/^\/api\/v1\/evenements\/(\d+)\/ics$/);
  const segmentsDetail = chemin.match(/^\/api\/v1\/evenements\/(\d+)$/);

  if (requete.methode === "GET" && (chemin === "/health" || chemin === "/sante")) {
    return { statut: 200, corps: { status: "ok" } };
  }

  if (requete.methode === "POST" && chemin === "/api/v1/admin/connexion") {
    const corps = (requete.corps ?? {}) as { motDePasse?: string };
    if (!verifierMotDePasse(corps.motDePasse ?? "")) {
      return { statut: 401, corps: { erreur: "Mot de passe incorrect." } };
    }
    return { statut: 200, corps: { ok: true }, entetes: { "Set-Cookie": enteteCookieConnexion() } };
  }

  if (requete.methode === "GET" && chemin === "/api/v1/evenements") {
    return { statut: 200, corps: await bd.listerEvenementsPublics(new Date()) };
  }

  if (requete.methode === "GET" && chemin === "/api/v1/admin/evenements") {
    if (nonConnecte(requete)) return { statut: 401, corps: { erreur: "Non authentifié." } };
    return { statut: 200, corps: await bd.listerTousLesEvenements() };
  }

  if (requete.methode === "POST" && chemin === "/api/v1/admin/evenements") {
    if (nonConnecte(requete)) return { statut: 401, corps: { erreur: "Non authentifié." } };
    const entree = (requete.corps ?? {}) as Partial<EvenementEntree>;
    const erreurs = validerEvenement(entree);
    if (erreurs.length > 0) return { statut: 400, corps: { erreurs } };
    const creee = await bd.creerEvenement({ ...entree, statut: entree.statut ?? "publie" } as EvenementEntree);
    return { statut: 201, corps: creee };
  }

  if (requete.methode === "GET" && segmentsIcs) {
    const evenement = await bd.obtenirEvenement(Number(segmentsIcs[1]));
    if (!evenement) return { statut: 404 };
    return {
      statut: 200,
      corpsTexte: genererIcs(evenement),
      entetes: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="evenement-${evenement.id}.ics"`,
      },
    };
  }

  if (requete.methode === "GET" && segmentsDetail) {
    const evenement = await bd.obtenirEvenement(Number(segmentsDetail[1]));
    if (!evenement) return { statut: 404 };
    const base = `https://${requete.hote ?? "localhost"}`;
    return {
      statut: 200,
      corpsTexte: genererPageDetail(evenement, base),
      entetes: { "Content-Type": "text/html; charset=utf-8" },
    };
  }

  if (requete.methode === "POST" && segmentsAnnulation) {
    if (nonConnecte(requete)) return { statut: 401, corps: { erreur: "Non authentifié." } };
    const evenement = await bd.annulerEvenement(Number(segmentsAnnulation[1]));
    if (!evenement) return { statut: 404 };
    return { statut: 200, corps: evenement };
  }

  return { statut: 404 };
}
