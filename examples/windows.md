# Running PoI OpenClaw on Windows

## Option 1: Task Scheduler (Simple)

1. Open Task Scheduler
2. Create Basic Task
3. Name: "PoI OpenClaw Recorder"
4. Trigger: "When the computer starts"
5. Action: "Start a program"
6. Program: `poi-openclaw`
7. Arguments: `start`
8. Check "Open Properties dialog" and set:
   - "Run whether user is logged on or not"
   - "Run with highest privileges"

## Option 2: NSSM (Recommended for Production)

[NSSM](https://nssm.cc/) (Non-Sucking Service Manager) creates proper Windows services.

```powershell
# Install NSSM
choco install nssm

# Create the service
nssm install poi-openclaw "C:\Program Files\nodejs\poi-openclaw.cmd" start

# Set environment
nssm set poi-openclaw AppEnvironmentExtra POI_PARTNER_KEY=your-key-here

# Start
nssm start poi-openclaw
```

## Option 3: PM2 on Windows

```powershell
npm install -g pm2
pm2 start poi-openclaw -- start
pm2 save
pm2-startup install
```

## Environment Variables

Set POI_PARTNER_KEY system-wide:

```powershell
[Environment]::SetEnvironmentVariable("POI_PARTNER_KEY", "your-key", "User")
```

Or for all users (requires admin):

```powershell
[Environment]::SetEnvironmentVariable("POI_PARTNER_KEY", "your-key", "Machine")
```
