# LIA - AI Meeting Assistant Platform

> **LIA** (Language Intelligence Assistant) est une plateforme d'assistant de réunion alimentée par l'IA avec transcription en temps réel, traitement agentique et automatisation des workflows.

## 🚀 Quickstart

### Prérequis

- **Node.js** 20+
- **pnpm** 8+ (recommandé) ou npm
- **Docker** et **Docker Compose**
- Clés API : OpenAI, Deepgram (optionnel)

### Installation

1. **Cloner le projet**
   ```bash
   cd c:\Users\YannTHOMAS\.gemini\antigravity\playground\entropic-curie
   ```

2. **Installer les dépendances**
   ```bash
   pnpm install
   ```

3. **Configuration de l'environnement**
   ```bash
   cp .env.example .env
   ```
   
   Éditez `.env` et ajoutez vos clés API :
   ```env
   DATABASE_URL=postgresql://lia:password@localhost:5432/lia
   OPENAI_KEY=sk-...
   DEEPGRAM_KEY=...
   ```

4. **Démarrer l'infrastructure (PostgreSQL + n8n)**
   ```bash
   cd infra/docker
   docker compose up -d
   ```

5. **Générer Prisma Client**
   ```bash
   cd apps/backend
   pnpm prisma:generate
   pnpm prisma:migrate
   ```

6. **Démarrer les services**
   
   **Backend** (Terminal 1):
   ```bash
   pnpm dev:backend
   ```
   
   **Agent** (Terminal 2):
   ```bash
   pnpm dev:agent
   ```
   
   **Frontend** (Terminal 3):
   ```bash
   pnpm dev:frontend
   ```

   Ou tout en une fois :
   ```bash
   pnpm dev
   ```

### Accès aux services

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:4000
- **n8n** : http://localhost:5678 (admin/changeme)
- **Metrics** : http://localhost:4000/metrics

## 📁 Structure du Projet

```
/lia
├─ apps/
│  ├─ backend/          # Fastify + Prisma + WebSocket
│  ├─ agent/            # Système RAG agentique
│  └─ frontend/         # Next.js 14 + Tailwind
├─ packages/
│  ├─ core/             # Types partagés
│  ├─ rag/              # Service de vecteurs
│  └─ n8n-sdk/          # Client n8n
├─ infra/
│  └─ docker/           # Docker Compose
└─ n8n/
   └─ workflows/        # Workflows n8n
```

## 🛠️ Technologies

### Backend
- **Fastify** - Serveur HTTP rapide
- **Prisma** - ORM TypeScript
- **PostgreSQL** - Base de données
- **WebSocket** - Communication temps réel
- **Prometheus** - Métriques

### Agent
- **OpenAI GPT-4** - Traitement du langage
- **Embeddings** - Recherche sémantique
- **RAG** - Retrieval Augmented Generation

### Frontend
- **Next.js 14** - Framework React
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Glassmorphism** - Design moderne

### Infrastructure
- **Docker** - Conteneurisation
- **n8n** - Automatisation workflows
- **pnpm** - Gestion de monorepo

## 📡 API Endpoints

### Backend

#### Health Check
```bash
GET /
```

#### Créer un Segment
```bash
POST /v1/segments
Content-Type: application/json

{
  "meetingId": "uuid",
  "rawText": "Texte de la transcription",
  "timestampStart": 1234567890,
  "timestampEnd": 1234567900,
  "speaker": "John Doe"
}
```

#### Récupérer un Segment
```bash
GET /v1/segments/:id
```

#### Métriques Prometheus
```bash
GET /metrics
```

#### WebSocket
```bash
ws://localhost:4000/ws
```

## 🤖 Agent Agentique

L'agent utilise un système RAG (Retrieval Augmented Generation) :

1. **Classification** - Nettoie et catégorise le texte
2. **Embedding** - Génère des vecteurs avec OpenAI
3. **Recherche** - Trouve le contexte pertinent
4. **Génération** - Produit une réponse avec chain-of-thought

### Exemple d'utilisation

```typescript
import { agenticAnswer } from './apps/agent/src/agentic/agenticRag';

const result = await agenticAnswer(
  "Nous devons valider la route POST /users",
  { requestId: "req-123" }
);

console.log(result.final.final_answer);
```

## 🔌 Workflows n8n

### Importer un workflow

1. Accédez à http://localhost:5678
2. Connectez-vous (admin/changeme)
3. Cliquez sur "Import from File"
4. Sélectionnez `n8n/workflows/github-create-issue.json`

### Déclencher un workflow

```typescript
import { N8NClient } from '@lia/n8n-sdk';

const client = new N8NClient('http://localhost:5678');
await client.triggerWebhook('lia-action', {
  action: {
    type: 'github_issue',
    payload: {
      owner: 'your-org',
      repository: 'your-repo',
      title: 'Bug trouvé',
      body: 'Description du bug',
      labels: ['bug']
    }
  }
});
```

## 🧪 Scripts Disponibles

```bash
# Développement
pnpm dev                 # Tous les services
pnpm dev:backend         # Backend uniquement
pnpm dev:agent           # Agent uniquement
pnpm dev:frontend        # Frontend uniquement

# Build
pnpm build               # Tout compiler
pnpm build:backend       # Backend uniquement
pnpm build:agent         # Agent uniquement
pnpm build:frontend      # Frontend uniquement

# Prisma
pnpm --filter @lia/backend prisma:generate   # Générer client
pnpm --filter @lia/backend prisma:migrate    # Migrations
pnpm --filter @lia/backend prisma:studio     # Interface graphique
```

## 🔐 Sécurité

> [!WARNING]
> **Ne jamais committer les fichiers `.env`** contenant vos clés API !

- Utilisez `.env.example` comme template
- Stockez les secrets dans un gestionnaire de secrets en production
- Activez l'authentification pour n8n en production

## 🚢 Déploiement

### Production avec Docker

```bash
cd infra/docker
docker compose -f docker-compose.yml up -d
```

### Variables d'environnement requises

```env
DATABASE_URL=postgresql://user:pass@host:5432/db
OPENAI_KEY=sk-...
DEEPGRAM_KEY=...
N8N_WEBHOOK_SECRET=...
NODE_ENV=production
```

## 📊 Monitoring

- **Métriques Prometheus** : http://localhost:4000/metrics
- **Logs** : Pino avec pretty-print en dev
- **Health checks** : Docker Compose health checks

## 🤝 Contribution

1. Fork le projet
2. Créez une branche (`git checkout -b feature/amazing`)
3. Commit (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing`)
5. Ouvrez une Pull Request

## 📝 TODO / Roadmap

- [ ] Implémenter pgvector pour la recherche sémantique
- [ ] Ajouter tests unitaires et e2e
- [ ] Intégration Deepgram pour transcription audio
- [ ] Dashboard d'administration
- [ ] Export PDF/Excel des réunions
- [ ] Authentification utilisateur (OAuth2)
- [ ] CI/CD avec GitHub Actions

## 📄 Licence

MIT

## 🙏 Remerciements

- OpenAI pour GPT-4 et embeddings
- Fastify pour le framework backend
- Next.js pour le framework frontend
- n8n pour l'automatisation

---

**Développé avec ❤️ pour LIA**
