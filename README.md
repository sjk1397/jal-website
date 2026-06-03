# JAL - Agentic Recommendations Demo

Japan Airlines flight booking prototype with AI-powered personalized recommendations. Mirrors the structure of `vacation-website` so engagement events can be pumped into Salesforce Data Cloud the same way.

## Run

```bash
npm install
npm start
```

Open http://localhost:3001

## Structure

```
jal-website/
├── index.html       # Booking flow markup
├── styles.css       # Styling (extracted from prototype)
├── script.js        # Booking flow + chat + (future) engagement event firing
├── recData.js       # Per-recommendation metadata used in event payloads
├── server.js        # Express server + placeholder API endpoints
└── package.json
```

## API placeholders

- `POST /api/engagement` — engagement event sink (mirrors vacation-website)
- `POST /api/recommendations` — recommendations request stub
- `GET  /api/health`

## Data Cloud integration

To be wired up later — payloads will follow the Web SDK pattern used in `vacation-website` (base64-encoded JSON to a Data Cloud ingest endpoint, fired on tile click).
