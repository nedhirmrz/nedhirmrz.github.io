# nedhirmrz.github.io

CV en ligne de **Nedhir Merzoug** : administrateur Microsoft 365 et support IT.
Site 100 % statique (HTML, CSS, JavaScript vanilla), sans framework ni étape de build,
hébergé gratuitement sur GitHub Pages : **https://nedhirmrz.github.io**

## Structure

```
index.html          Tout le contenu du site (sections commentées)
404.html            Page d'erreur
css/style.css       Styles ; couleurs dans :root en haut du fichier
js/matrix.js        Pluie Matrix (canvas)
js/typewriter.js    Effet machine à écrire sur les éléments .js-type
js/main.js          Menu, bouton [fx], apparitions au scroll, formulaire
assets/             Favicon, image d'aperçu LinkedIn, police JetBrains Mono (licence OFL)
.nojekyll           Indique à GitHub Pages de servir les fichiers tels quels
```

## Voir le site en local

Ouvre `index.html` dans ton navigateur. Pour un rendu identique à GitHub Pages, lance un petit serveur :

```bash
python3 -m http.server 8000
```

Puis va sur http://localhost:8000.

## Publier sur GitHub Pages

1. Le dépôt doit s'appeler exactement `<pseudo>.github.io`, ici `nedhirmrz.github.io`, et être **public**.
2. Envoie le code sur la branche `main`. Si le code est sur une autre branche, fusionne-la dans `main`
   (bouton *Merge pull request* sur GitHub).
3. Sur GitHub : **Settings → Pages → Build and deployment**
   - *Source* : `Deploy from a branch`
   - *Branch* : `main`, dossier `/ (root)`, puis **Save**.
4. Après une à deux minutes, le site est en ligne sur https://nedhirmrz.github.io.
   L'onglet **Actions** du dépôt montre l'avancement du déploiement.

Chaque nouveau commit sur `main` republie automatiquement le site.

## Formulaire de contact (Formspree)

Le formulaire est branché sur `https://formspree.io/f/xrpkyzbv`. Pour changer de formulaire,
remplace cette URL dans l'attribut `action` du `<form id="contact-form">` de `index.html`.

Mise en place d'origine :


1. Crée un compte gratuit sur https://formspree.io (offre gratuite : 50 messages par mois).
2. Clique sur **+ New Form**, donne-lui un nom (par exemple « CV site »), et choisis l'adresse email
   qui recevra les messages.
3. Formspree affiche l'URL du formulaire, de la forme `https://formspree.io/f/xyzabcde`.
   L'identifiant est la partie après `/f/`.
4. Dans `index.html`, mets ton identifiant dans l'attribut `action` du formulaire :
   ```html
   <form ... action="https://formspree.io/f/xyzabcde" method="POST">
   ```
5. Publie, puis envoie-toi un message de test depuis le site en ligne. Formspree te demandera
   de confirmer ton adresse email au premier envoi.
6. Conseillé : dans les réglages du formulaire sur Formspree, ajoute `nedhirmrz.github.io`
   aux domaines autorisés (*Settings → Restrict to domain*) pour limiter le spam.

Ton adresse email n'apparaît jamais dans le code du site. Un champ piège invisible (`_gotcha`)
filtre aussi les robots.

## Mettre à jour le contenu

Tout le contenu est dans `index.html`, découpé en blocs commentés (`1. ACCUEIL`, `2. À PROPOS`, etc.).
Le plus simple est de modifier directement sur GitHub : ouvre le fichier, clique sur le crayon ✏️,
fais la modification, puis **Commit changes**. Le site se met à jour tout seul.

| Je veux…                         | Où                                                                 |
|----------------------------------|--------------------------------------------------------------------|
| Changer mon titre / accroche     | Section `1. ACCUEIL`, et aussi les balises `<title>`, `description` et `og:*` dans `<head>` |
| Ajouter une compétence           | Section `3. COMPÉTENCES` : ajouter `<li class="tag">Nom</li>`       |
| Marquer « en apprentissage »     | Utiliser `<li class="tag tag--learn">Nom</li>`                      |
| Passer une compétence en prod    | Retirer ` tag--learn`                                               |
| Ajouter un poste                 | Section `4. EXPÉRIENCES` : copier un bloc `<li class="commit">` et le coller **en haut** ; déplacer `(HEAD -> main)` sur le nouveau poste |
| Ajouter une certification        | Section `5. CERTIFICATIONS` : copier un bloc `<article class="badge">` (un modèle « en préparation » est déjà en commentaire) |
| Changer les couleurs             | Variables `:root` en haut de `css/style.css`                        |
| Changer l'image d'aperçu LinkedIn | Remplacer `assets/og-image.png` (1200 × 630 px)                    |

**Aperçu LinkedIn** : LinkedIn garde l'aperçu en cache. Après une modification du titre ou de
l'image, passe l'URL dans le [Post Inspector](https://www.linkedin.com/post-inspector/) pour le rafraîchir.

## Accessibilité et animations

- Les animations sont coupées automatiquement si le système demande moins d'animations
  (`prefers-reduced-motion`).
- Le bouton `[fx: on/off]` du menu permet à chaque visiteur de les couper. Son choix est mémorisé.
- Les textes animés sont présents dans le HTML : les moteurs de recherche et les lecteurs
  d'écran les lisent normalement.
