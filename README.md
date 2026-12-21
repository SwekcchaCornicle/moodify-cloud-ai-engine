# Moodify

Moodify turns the way you feel into a personalized Spotify tracklist. Choose a mood or describe a vibe, add optional genre hints, and set the playlist length, era, language, listener type, and energy.

![Moodify playlist builder showing mood, genre, and listener preference controls](docs/images/moodify-playlist-builder.png)

## Features

- Eight selectable moods, plus a free-text description for a specific vibe.
- Optional genre chips and listener preferences.
- A React interface with input, loading, and playlist-result screens.
- A Python AWS Lambda that maps preferences to a Spotify search and returns matching tracks.
- AWS CDK infrastructure for the API Gateway endpoint and supporting AWS resources.

## How it works

1. The frontend sends the selected mood, description, genres, and preferences to `POST /playlist`.
2. API Gateway invokes the `mood_analyzer` Lambda.
3. The Lambda builds a Spotify search query, requests a Spotify access token, and searches for tracks.
4. The frontend displays the playlist details and Spotify links.

## Technology

- **Frontend:** React 18, Vite
- **Backend:** Python 3.12, AWS Lambda, Amazon API Gateway
- **Infrastructure:** AWS CDK (Python)
- **Music catalog:** Spotify Web API

## Run the frontend locally

You need Node.js and npm. From the repository root:

```bash
cd Moodify_AI/lambdas/frontend
npm install
cp .env.example .env
```

Set the API Gateway base URL in `Moodify_AI/lambdas/frontend/.env`:

```dotenv
VITE_API_URL=https://YOUR_API_ID.execute-api.YOUR_REGION.amazonaws.com/prod
```

The value should be the API base URL; the frontend appends `/playlist`. Start the development server:

```bash
npm run dev
```

Vite prints the local URL, usually <http://localhost:3000>. To create a production build:

```bash
npm run build
```

## Deploy the backend

Backend deployment requires an AWS account configured for CDK, Spotify API credentials, and the layer asset expected at `Moodify_AI/request_layer/python/requests.zip`.

Create `Moodify_AI/env_parameters.json` with the Spotify credentials used by the CDK stack:

```json
{
  "spotify_client_id": "YOUR_SPOTIFY_CLIENT_ID",
  "spotify_client_secret": "YOUR_SPOTIFY_CLIENT_SECRET"
}
```

Keep this file private; it is ignored by Git. Then install the Python requirements and deploy:

```bash
cd Moodify_AI
python -m pip install -r requirements.txt
cdk deploy MoodifyRepoStack
```

The deployment outputs include the API URL. Use that URL as `VITE_API_URL` in the frontend configuration.

## API request

`POST /playlist` accepts a JSON body like:

```json
{
  "mood": "Happy",
  "mood_text": "sunny morning drive",
  "genres": ["Pop", "Indie"],
  "preferences": {
    "length": 10,
    "era": "any",
    "language": "any",
    "listener_type": "casual",
    "energy": 60
  }
}
```

The response contains a playlist name, tags, mapped preferences, and track metadata such as artist, album, duration, and Spotify URL.

## Project layout

```text
Moodify_AI/
├── app.py
├── moodify_repo_stack.py
└── lambdas/
    ├── frontend/              # React/Vite application
    ├── mood_analyzer/         # Mood mapping and Spotify search Lambda
    ├── playlist_builder/      # Reserved for playlist builder functionality
    └── request_layer/         # Python dependency layer asset
docs/
└── images/
    └── moodify-playlist-builder.png
```
