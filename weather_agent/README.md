# Urbana hourly weather mailer

This standalone Python program emails the current weather for **Urbana, Illinois** to `amolgovekar211@gmail.com` at startup and at the beginning of every following hour. It uses Open-Meteo for weather data and Gmail SMTP for delivery; no Python packages need installing.

## One-time setup

1. In this folder, copy `.env.example` to `.env`.
2. In the new `.env`, replace `GMAIL_APP_PASSWORD` with a Gmail **App Password** for `amolgovekar211@gmail.com`. Google Account two-step verification must be enabled before App Passwords are available. Do not use the normal Gmail password.
3. To send a one-time test report, run:

   ```powershell
   cd weather_agent
   python .\weather_mailer.py
   ```

   Stop it with `Ctrl+C` after the email arrives, or leave it running for ongoing hourly delivery.

## Keep it running on Windows

For automatic launch after you sign in, open **Task Scheduler** → **Create Task**:

- **General:** select “Run whether user is logged on or not.”
- **Triggers:** “At log on.”
- **Actions:** “Start a program”; program: `powershell.exe`; arguments: `-ExecutionPolicy Bypass -File "C:\Workspace 3\Test-Amol-2\weather_agent\start_weather_agent.ps1"`.
- **Settings:** enable “Restart the task if it fails” (for example, every 1 minute, 3 times).

The computer needs to remain on with network access. Check `weather_mailer.log` for sends or errors. To change city or recipient, edit `.env`; never share that file because it contains the Gmail app password.
