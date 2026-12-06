"""Send an hourly weather email using Open-Meteo and Gmail SMTP.

Requires only Python's standard library. Keep this process running to continue
receiving reports.
"""

from __future__ import annotations

import json
import logging
import os
import smtplib
import ssl
import time
from datetime import datetime, timedelta
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"
LOG_FILE = BASE_DIR / "weather_mailer.log"


def load_env(path: Path) -> None:
    """Load simple KEY=value pairs without adding a dependency."""
    if not path.exists():
        raise FileNotFoundError(f"Missing {path.name}. Copy .env.example to .env first.")
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def required(name: str) -> str:
    value = os.environ.get(name, "").strip()
    if not value or value.startswith("replace-with"):
        raise ValueError(f"Set {name} in .env")
    return value


def get_weather() -> tuple[dict, datetime]:
    timezone = required("TIMEZONE")
    params = {
        "latitude": required("LATITUDE"),
        "longitude": required("LONGITUDE"),
        "current": "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
        "temperature_unit": "fahrenheit",
        "wind_speed_unit": "mph",
        "precipitation_unit": "inch",
        "timezone": timezone,
    }
    url = "https://api.open-meteo.com/v1/forecast?" + urlencode(params)
    request = Request(url, headers={"User-Agent": "UrbanaWeatherMailer/1.0"})
    with urlopen(request, timeout=20) as response:
        payload = json.load(response)
    return payload["current"], datetime.now(ZoneInfo(timezone))


WEATHER_CODES = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Rime fog", 51: "Light drizzle", 53: "Drizzle",
    55: "Heavy drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 80: "Rain showers",
    81: "Rain showers", 82: "Heavy rain showers", 95: "Thunderstorm",
    96: "Thunderstorm with hail", 99: "Severe thunderstorm with hail",
}


def format_report(current: dict, now: datetime) -> tuple[str, str]:
    location = required("LOCATION_NAME")
    condition = WEATHER_CODES.get(current["weather_code"], "Unknown conditions")
    subject = f"Weather in {location}: {current['temperature_2m']:.0f}°F — {condition}"
    body = f"""Hourly weather report for {location}

Time: {now.strftime('%A, %B %d, %Y at %I:%M %p %Z')}
Condition: {condition}
Temperature: {current['temperature_2m']:.1f} °F
Feels like: {current['apparent_temperature']:.1f} °F
Humidity: {current['relative_humidity_2m']}%
Wind: {current['wind_speed_10m']:.1f} mph
Precipitation: {current['precipitation']:.2f} in

Data source: Open-Meteo
"""
    return subject, body


def send_email(subject: str, body: str) -> None:
    sender = required("GMAIL_ADDRESS")
    password = required("GMAIL_APP_PASSWORD").replace(" ", "")
    recipient = required("RECIPIENT_EMAIL")
    message = EmailMessage()
    message["From"] = sender
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body)
    context = ssl.create_default_context()
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=context, timeout=30) as server:
        server.login(sender, password)
        server.send_message(message)


def send_report() -> None:
    current, now = get_weather()
    subject, body = format_report(current, now)
    send_email(subject, body)
    logging.info("Sent report: %s", subject)


def seconds_until_next_hour() -> float:
    now = datetime.now(ZoneInfo(required("TIMEZONE")))
    next_hour = (now.replace(minute=0, second=0, microsecond=0) + timedelta(hours=1))
    return max(1, (next_hour - now).total_seconds())


def main() -> None:
    load_env(ENV_FILE)
    logging.basicConfig(filename=LOG_FILE, level=logging.INFO,
                        format="%(asctime)s %(levelname)s %(message)s")
    logging.info("Weather mailer started.")
    if os.environ.get("SEND_ON_START", "true").lower() == "true":
        try:
            send_report()
        except Exception:
            logging.exception("Initial report failed")
    while True:
        wait_seconds = seconds_until_next_hour()
        logging.info("Waiting %.0f seconds for next hourly report.", wait_seconds)
        time.sleep(wait_seconds)
        try:
            send_report()
        except Exception:
            logging.exception("Hourly report failed; will retry next hour")


if __name__ == "__main__":
    main()
