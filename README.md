# Grains & Spices Trading ERP

## For the computer that will host the app

**One-time setup:**
1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and make sure it's running (whale icon in the system tray).

**Every time you want to use the app:**
1. Double-click `Start_ERP.bat`.
2. Wait for it to say "App is ready" — your browser opens automatically to the dashboard.
3. When you're done, you can just close the browser tab. The app keeps running in the background so other computers can still reach it. To fully stop it, double-click `Stop_ERP.bat`.

Your data (purchases, sales, stock, capital) is stored in a Docker volume and persists across restarts — stopping or even rebuilding the app never deletes it.

## For a second computer on the same network (e.g. the shop's other PC)

Nothing to install. Just open a browser and go to:

```
http://<host computer's IP address>:8000
```

The host computer's IP address is printed by `Start_ERP.bat` when it starts (look for "IPv4 Address"), e.g. `http://192.168.3.125:8000`. Both computers must be on the same Wi-Fi/network.

## Notes

- The first time you run `Start_ERP.bat`, it needs to build the app, which can take a few minutes (downloads a small Linux base image). Every run after that is fast.
- The host PC must stay on and `Start_ERP.bat` must have been run for the other computer to reach the app.
- This is a local network app, not exposed to the internet.
