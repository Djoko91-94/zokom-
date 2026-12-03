# Configurer l’annuaire et les avis Yenly

L’annuaire Tokyo utilise Supabase pour les comptes, les adresses et les avis. Il accepte quatre catégories — restauration, shopping, services pratiques et lieux à visiter — avec des sous-catégories, des noms français/anglais et japonais, une fourchette de prix en yens et des informations pratiques. Les nouveaux avis restent en attente jusqu’à leur validation par un modérateur.

## 1. Créer le projet Supabase

Crée un projet sur [Supabase](https://supabase.com/), puis ouvre **SQL Editor** et exécute le fichier [`supabase/schema.sql`](./supabase/schema.sql). Si tu as déjà appliqué une version précédente du schéma, exécute-le à nouveau : il ajoute les champs de catégorie, de sous-catégorie, de prix et d’informations pratiques en conservant les adresses existantes. Les nouvelles fiches demandent le nom japonais ; les anciens lieux sans ce champ restent affichés sans lui.

## 2. Configurer l’application locale

Copie `.env.example` vers `.env.local`, puis remplace les valeurs par l’URL du projet et sa clé publique `anon`/`publishable` disponibles dans **Project Settings → API**.

```text
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<clé-publique>
```

Ne mets jamais la clé `service_role` dans le site, dans `.env.local` partagé ou dans Git. La clé publique est utilisable côté navigateur car les permissions sont contrôlées par les règles RLS du schéma.

Relance `npm run dev` après avoir créé `.env.local`.

## 3. Configurer l’hébergement Vercel et l’analyse IA

Dans **Project Settings → Environment Variables**, ajoute `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` pour les environnements Production et Preview, puis redéploie.

Pour activer l’analyse IA, exécute à nouveau `supabase/schema.sql`, puis ajoute également les variables serveur suivantes dans Vercel (Production et Preview) :

- `SUPABASE_URL` et `SUPABASE_ANON_KEY` : URL du projet et clé publique Supabase.
- `SUPABASE_SERVICE_ROLE_KEY` : clé secrète réservée aux fonctions serveur ; ne jamais utiliser de préfixe `VITE_`.
- `OPENAI_API_KEY` : clé OpenAI, conservée uniquement côté serveur.
- `OPENAI_ANALYSIS_MODEL` : modèle économique des cinq spécialistes (par défaut `gpt-4.1-mini`).
- `OPENAI_COORDINATOR_MODEL` : modèle de synthèse (par défaut `gpt-4.1`).
- `SITE_ANALYSIS_ALLOWED_ORIGINS` : origines exactes autorisées, séparées par des virgules, par exemple `https://zokom.vercel.app`.

L’endpoint Vercel `/api/site-analysis` exige une session Supabase valide et limite chaque compte à trois analyses par jour, avec un plafond global de dix analyses par jour. Chaque analyse réalise cinq appels spécialistes en parallèle puis un appel de synthèse. Après consentement, le navigateur découvre jusqu’à dix pages publiques depuis `public/sitemap.xml`, puis collecte leurs titres, descriptions, métadonnées SEO, liens, images et textes alternatifs. Il génère une capture JPEG basse résolution par page de bureau, plus les vues mobiles de l’accueil et du premier guide. L’agent UI/UX évalue séparément les captures ordinateur et mobile, puis compare la cohérence visuelle entre les pages ; les constats et actions du rapport indiquent leur périmètre. Les contrôles vérifient les liens internes et leurs fragments, testent jusqu’à 40 liens HTTP(S) publics uniques sans cookies, référent ni paramètres d’URL (les hôtes locaux ou privés ne sont pas contactés), vérifient les boutons et la validation native des formulaires sans les soumettre, contrôlent les pages découvertes, mesurent les débordements à 390, 768 et 1 280 px, et évaluent le temps d’affichage du contenu principal avec une cible de trois secondes. Les navigateurs masquent parfois le statut HTTP externe ; ces résultats sont alors explicitement marqués comme non vérifiés. Les captures et tests sont éphémères ; ils ne sont pas enregistrés. Les champs saisis, comptes et avis dynamiques sont exclus des captures. Le contexte technique est actualisé depuis le manifeste des dépendances et l’inventaire local des modules, composants et symboles exportés ; les spécialistes ne reçoivent que les informations pertinentes à leur rôle. Pour cette analyse générale, le contenu des fichiers source reste local. L’endpoint de production ne lit ni ne modifie les fichiers du projet.

### Propositions de code locales (facultatif)

Le panneau de propositions est disponible uniquement dans le serveur Vite local. Installe Ollama, télécharge un modèle de code compatible (par défaut `qwen2.5-coder:7b`), puis renseigne dans `.env.local` :

```text
LOCAL_CODE_ASSISTANT_ENABLED=true
LOCAL_CODE_ASSISTANT_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434/v1
OLLAMA_MODEL=qwen2.5-coder:7b
```

Le modèle et son URL loopback sont configurables ; aucune clé d’API Ollama n’est requise. L’assistant est désactivé par défaut, ne contacte que `localhost`, `127.0.0.1` ou `::1` et n’a aucun repli vers OpenAI. Le serveur Vite écoute lui aussi uniquement sur `127.0.0.1`. Après l’analyse générale, choisissez les recommandations des spécialistes Marketing, UI/UX, tourisme, SEO et développement à transmettre au générateur, puis sélectionnez jusqu’à trois fichiers source (72 Ko cumulés au maximum). Les fichiers `.env`, les données de contenu, les fichiers de test, les noms de fichiers sensibles et la configuration Supabase sont exclus. L’interface montre le diff et les explications, et permet de refuser explicitement la proposition ; rien n’est écrit sans approbation explicite. Avant l’écriture, les fichiers sont revérifiés pour détecter les modifications concurrentes. L’annulation refuse également d’écraser un fichier modifié depuis l’application. Après l’application et l’annulation, le serveur exécute `node --test`, le build Vite de production et vérifie par HTTP les pages générées depuis le sitemap sur une prévisualisation loopback ; la sortie et tout échec restent visibles dans le panneau.

En local, les variables serveur de l’analyse générale peuvent également être placées dans `.env.local` pour utiliser le middleware Vite.

Le backend est modulaire : chaque spécialiste a son propre fichier dans `server/site-analysis/agents/`, tandis que les prompts, le coordinateur, l’orchestrateur, la validation, l’authentification Supabase et les quotas sont séparés.

Dans **Authentication → URL Configuration**, définis :

- Site URL : `https://zokom.vercel.app`
- Redirect URL locale : `http://localhost:5180/guide/`
- Redirect URL de production : `https://zokom.vercel.app/guide/`

Active la confirmation par e-mail dans **Authentication → Providers → Email**. Pour une utilisation publique, configure un fournisseur SMTP adapté afin que les messages de confirmation soient délivrés correctement.

## 4. Aider les voyageurs à trouver Yenly

Partage directement `https://zokom.vercel.app/`. Pour Google, ajoute le site dans [Search Console](https://search.google.com/search-console/) et soumets `https://zokom.vercel.app/sitemap.xml`. Le sitemap et les pages avec leurs propres titres sont déjà en place, mais l’indexation et le classement prennent du temps et ne sont jamais garantis.

## 5. Ajouter le premier modérateur

Crée un compte Yenly avec ton adresse, puis exécute dans le SQL Editor en remplaçant l’adresse :

```sql
insert into public.review_moderators (user_id)
select id
from auth.users
where lower(email) = lower('ton-adresse@example.com')
on conflict (user_id) do nothing;
```

Le lien de modération apparaîtra après ta prochaine connexion. Depuis cet espace, tu pourras publier des adresses dans les quatre catégories avec leurs noms, fourchettes de prix, horaires, stations proches et liens Google Maps, puis approuver ou refuser les avis. Le bouton de conversion utilise le milieu de la fourchette et la dernière devise de destination choisie dans Yenly. Seul un modérateur ajouté directement dans la base peut prendre ces décisions. Chaque adresse doit inclure une source de vérification ; les prix et horaires restent indicatifs et doivent être vérifiés avant publication.
