// Mot de passe admin partagé (ADR du 2026-12-10) : pas de comptes nominatifs, un cookie de
// session httpOnly, vérifié côté serveur. Jeton stateless (HMAC du mot de passe) : pas de
// table de sessions à migrer pour une itération de 10 minutes.
import { createHmac, timingSafeEqual } from "node:crypto";

const NOM_COOKIE = "session";
const SEPT_JOURS = 7 * 24 * 60 * 60;

function motDePasseAttendu(): string {
  return process.env.ADMIN_PASSWORD ?? "";
}

function jeton(): string {
  return createHmac("sha256", motDePasseAttendu() || "dev-sans-mot-de-passe").update("phenix-admin").digest("hex");
}

function comparerEgal(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function verifierMotDePasse(motDePasse: string): boolean {
  const attendu = motDePasseAttendu();
  return attendu.length > 0 && comparerEgal(motDePasse, attendu);
}

export function enteteCookieConnexion(): string {
  return `${NOM_COOKIE}=${jeton()}; HttpOnly; Path=/; Max-Age=${SEPT_JOURS}; SameSite=Lax`;
}

export function estConnecte(enteteCookie: string | undefined): boolean {
  const valeur = enteteCookie
    ?.split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${NOM_COOKIE}=`))
    ?.slice(NOM_COOKIE.length + 1);
  return valeur !== undefined && comparerEgal(valeur, jeton());
}
