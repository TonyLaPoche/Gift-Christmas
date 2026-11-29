# Secret Santa Gift

PWA Next.js pour organiser un Secret Santa : comptes e-mail, listes sur invitation, profils, arbres à souhaits, budget et tirage au sort.

Le site public est publié sur GitHub Pages. Firebase sert à l’authentification, à Firestore et aux photos. L’hébergement Firebase n’est pas utilisé.

## Lancer en local

```bash
npm install
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000). La config Firebase du projet est dans `.env.local` (non versionné).

## Firebase

Le projet est `secret-santa-gift-90855`.

1. Authentication : fournisseur **E-mail / Mot de passe**.
2. Firestore, base `(default)`.
3. Storage, pour les photos.
4. Dans Authentication > Settings > Authorized domains, ajoute `tonylapoche.github.io`.
5. Déploie les règles :

```bash
npx firebase-tools login
npm run deploy:rules
```

Les règles sont dans `firestore.rules` et `storage.rules`. Sans elles, les lectures et les écritures sont refusées.

## GitHub Pages

Chaque push sur `main` lance `.github/workflows/pages.yml` et publie `https://tonylapoche.github.io/Gift-Christmas/`.

## Comment ça marche

- Chacun crée un compte avec un e-mail et un mot de passe.
- On crée une liste, ou on la rejoint avec un code. Le créateur accepte ou refuse les demandes.
- Dans la liste, chacun renseigne prénom, nom, photo et son arbre à souhaits.
- Un budget, par exemple 50 € par personne, est visible par tout le monde.
- Le créateur ouvre le tirage et choisit qui a la main. Une personne tire un seul nom, jamais elle-même, et jamais quelqu’un déjà tiré. Le tirage reste possible jusqu’au bout : personne ne se retrouve bloqué avec son propre nom.
- Après le tirage, on peut demander à voir les souhaits. La personne tirée accepte ou garde la surprise, sans voir qui demande.

L’application est pensée mobile d’abord, avec un thème de Noël, de la neige et des sapins. En production, elle est installable comme PWA.
