# NetworkPortal — Portail Web de gestion et supervision réseau

Projet Front-End conforme au cahier des charges : HTML5, CSS3, Bootstrap 5 installé localement et JavaScript natif.

## Lancement

1. Décompresser le dossier `NetworkPortal`.
2. Ouvrir `index.html` dans un navigateur moderne.
3. Pour un comportement identique à un hébergement web, lancer un petit serveur local :

```bash
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000`.

## Pages

- `index.html` : accueil, Navbar, Carousel, présentation, missions et services.
- `pages/equipements.html` : 12 équipements et fenêtre Modal de détails.
- `pages/services.html` : DHCP, DNS, FTP, HTTP/HTTPS, SSH, VPN, messagerie et partage de fichiers.
- `pages/dashboard.html` : statistiques, compteurs animés, horloge et indicateurs.
- `pages/catalogue.html` : recherche, filtres multicritères et pagination en JavaScript.
- `pages/incident.html` : formulaire validé et stockage local des incidents.
- `pages/faq.html` : accordéon Bootstrap avec 12 questions/réponses.
- `pages/apropos.html` : objectifs, technologies et membre du projet.

## Fonctions bonus intégrées

- Mode sombre mémorisé dans `localStorage`.
- Bouton flottant « Retour en haut ».
- Compteurs animés.
- Horloge numérique et date/heure automatique.
- Persistance, changement de statut et suppression des incidents.
- Recherche et filtrage multicritères du catalogue.

## Contraintes respectées

- Aucun CDN : `bootstrap.min.css` et `bootstrap.bundle.min.js` sont inclus dans `assets/bootstrap/`.
- Aucun framework JavaScript.
- Fichiers HTML, CSS et JavaScript séparés.
- Navigation fonctionnelle entre les huit pages.
- Design responsive pour ordinateur, tablette et smartphone.
