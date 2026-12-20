# nedhirmrz.github.io

CV en ligne de **Nedhir Merzoug** : administrateur Microsoft 365 et support IT.
Site 100 % statique (HTML, CSS, JavaScript vanilla), sans framework ni étape de build,
hébergé gratuitement sur GitHub Pages : **https://nedhirmrz.github.io**

## Les 4 thèmes (« multi-OS »)

Le même contenu s'affiche dans 4 habillages, au choix du visiteur :

| Thème        | Id      | Idée                                                                 |
|--------------|---------|----------------------------------------------------------------------|
| Matrix       | `matrix` | Terminal néon, pluie Matrix (thème par défaut, et thème sans JavaScript) |
| Windows 11   | `win11` | Application Paramètres, compétences en interrupteurs, expériences en historique des mises à jour, clair / sombre |
| Linux        | `linux` | Bureau façon GNOME, compétences en sortie de `kubectl get skills`, expériences façon `systemctl status`, clair / sombre |
| Windows XP   | `xp`    | Style Luna, menu Démarrer, expériences en explorateur de fichiers, contact en boîte de dialogue |

Tous les décors sont recréés en CSS : aucun logo, fond d'écran, icône ni police propriétaire n'est copié.

- **Première visite** : courte animation de démarrage, puis 4 tuiles pour choisir. Bouton « Passer » ou touche Échap.
- **Choix mémorisé** (localStorage) : l'intro ne revient pas. On change de thème à tout moment avec le bouton
  « Système » du menu (ou « démarrer » / « Activités » / le bouton Démarrer selon le thème).
- **Lien direct** : `https://nedhirmrz.github.io/?theme=win11` (ou `matrix`, `linux`, `xp`) ouvre le site dans ce thème, sans intro.
- **Animations réduites** (`prefers-reduced-motion` ou bouton Animations) : écran de choix affiché directement, sans animation.

## Structure

```
index.html              Tout le contenu du site (sections commentées) + chargeur de thème dans <head>
404.html                Page d'erreur (thème Matrix)
css/base.css            Commun à tous les thèmes : reset, accessibilité, écran de choix d'OS
css/themes/<id>.css     Habillage d'un thème (un seul est chargé à la fois)
js/main.js              Commun : menu, bouton Animations, apparitions au scroll, formulaire
js/boot.js              Intro de démarrage, écran de choix, changement de thème à chaud
js/themes/<id>.js       Effets et décor d'un thème (pluie Matrix, barre des tâches, horloge…)
assets/                 Favicon, portrait, avatar, image d'aperçu LinkedIn, polices libres (licence OFL)
docs/                   Maquette de référence du thème Windows 11
.nojekyll               Indique à GitHub Pages de servir les fichiers tels quels
```

### Comment ça marche

1. Le petit script en haut de `index.html` lit le thème (`?theme=` dans l'URL, sinon le choix mémorisé,
   sinon `matrix`), pose `data-theme` sur `<html>` et charge **uniquement** `css/themes/<id>.css` et `js/themes/<id>.js`.
2. Le contenu est écrit une seule fois. Certains libellés existent en deux versions :
   `<span class="t-cmd">` (version terminal, affichée par Matrix) et `<span class="t-label">` (version neutre,
   affichée par les autres thèmes).
3. Chaque `js/themes/<id>.js` s'enregistre ainsi :
   ```js
   window.ThemeModules.<id> = { init: function () {}, fx: function (on) {}, destroy: function () {} };
   ```
   `init` ajoute le décor, `fx(on)` démarre ou coupe les animations, `destroy` retire tout quand on change de thème.
   Les effets d'un thème ne tournent donc que dans ce thème.

### Ajouter ou modifier un thème

- **Modifier** : tout est dans `css/themes/<id>.css` (couleurs dans `:root` en haut du fichier) et `js/themes/<id>.js`.
- **Ajouter** un thème `monos` :
  1. Créer `css/themes/monos.css` et `js/themes/monos.js` (copier un thème existant comme point de départ).
  2. Ajouter `'monos'` à la liste `THEMES` du script dans `<head>` de `index.html`.
  3. Ajouter `{ id: 'monos', name: 'Mon OS', desc: '…' }` dans la liste `THEMES` de `js/boot.js`,
     et un aperçu `.os-tile__preview--monos` dans `css/base.css`.
  4. Garder chaque thème sous 40 Ko de CSS + JS, et vérifier le clavier, le focus visible et les contrastes.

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
| Changer les couleurs             | Variables `:root` en haut de `css/themes/<id>.css`                  |
| Changer la photo des thèmes      | Remplacer `assets/avatar.jpg` (carré, 192 × 192 px) ; Matrix utilise `assets/portrait-neo.jpg` |
| Changer le poste « en cours »    | Attribut `data-status="current"` sur le `<li class="commit">` (les autres : `"done"`) |
| Changer l'image d'aperçu LinkedIn | Remplacer `assets/og-image.png` (1200 × 630 px)                    |

**Aperçu LinkedIn** : LinkedIn garde l'aperçu en cache. Après une modification du titre ou de
l'image, passe l'URL dans le [Post Inspector](https://www.linkedin.com/post-inspector/) pour le rafraîchir.

## Accessibilité et animations

- Les animations sont coupées automatiquement si le système demande moins d'animations
  (`prefers-reduced-motion`).
- Le bouton Animations (`[fx: on/off]` dans Matrix) du menu permet à chaque visiteur de les couper. Son choix est mémorisé.
- Les textes animés sont présents dans le HTML : les moteurs de recherche et les lecteurs
  d'écran les lisent normalement.
- Changement de thème annoncé aux lecteurs d'écran (« Thème … activé »), écran de choix utilisable au clavier
  (Tab, Entrée, Échap), focus visible dans chaque thème.
