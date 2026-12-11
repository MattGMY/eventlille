# eventlille

## Développement avec Docker

Démarrer l'application et ses dépendances :

```sh
docker compose up -d --build
```

Le frontend est accessible sur [http://localhost:5173](http://localhost:5173). Les modifications des fichiers du frontend sont prises en compte automatiquement par Vite, et les modifications du backend redémarrent automatiquement l'API. Les requêtes `/api` sont relayées par Vite vers le service API Docker, ce qui évite les appels cross-origin depuis le navigateur.
