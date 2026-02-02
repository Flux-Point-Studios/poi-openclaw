# Running PoI OpenClaw with systemd

## 1. Install the CLI

```bash
npm install -g @fluxpointstudios/poi-openclaw@latest
poi-openclaw install
```

## 2. Create the service file

```bash
sudo cat > /etc/systemd/system/poi-openclaw.service << 'EOF'
[Unit]
Description=PoI OpenClaw Recorder
After=network.target

[Service]
Type=simple
User=YOUR_USERNAME
Environment=POI_PARTNER_KEY=your-partner-key-here
ExecStart=/usr/bin/poi-openclaw start
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
```

## 3. Enable and start

```bash
sudo systemctl daemon-reload
sudo systemctl enable poi-openclaw
sudo systemctl start poi-openclaw
```

## 4. Check status

```bash
sudo systemctl status poi-openclaw
journalctl -u poi-openclaw -f
```

## Using environment file

Instead of putting the key in the service file:

```bash
# /etc/poi-openclaw.env
POI_PARTNER_KEY=your-partner-key-here
```

```ini
[Service]
EnvironmentFile=/etc/poi-openclaw.env
```
