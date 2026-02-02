# Running PoI OpenClaw in Docker

## Quick Start

```bash
docker run --rm \
  -e POI_PARTNER_KEY="your-partner-key" \
  -v ~/.openclaw:/openclaw \
  -v ~/.config/poi-openclaw:/config \
  ghcr.io/flux-point-studios/poi-openclaw:latest \
  poi-openclaw-recorder --config /config/openclaw.yaml
```

## With Docker Compose

```yaml
version: "3.8"
services:
  poi-openclaw:
    image: ghcr.io/flux-point-studios/poi-openclaw:latest
    environment:
      - POI_PARTNER_KEY=${POI_PARTNER_KEY}
    volumes:
      - ~/.openclaw:/openclaw:ro
      - ~/.config/poi-openclaw:/config:ro
      - poi-data:/data
    command: poi-openclaw-recorder --config /config/openclaw.yaml
    restart: unless-stopped

volumes:
  poi-data:
```

## Building Custom Image

```dockerfile
FROM node:20-alpine
RUN npm install -g @fluxpointstudios/poi-openclaw@latest
ENTRYPOINT ["poi-openclaw"]
```

## Notes

- Mount OpenClaw root as read-only (`:ro`) for safety
- The recorder only needs read access to session logs
- Bundle output goes to the configured outDir
