#!/usr/bin/env python3
import json
import mimetypes
import os
import re
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent
WEB_ROOT = ROOT / "web"
TMDB_BASE_URL = "https://api.themoviedb.org/3"
PORT = int(os.environ.get("PORT", "8765"))
HOST = os.environ.get("HOST", "127.0.0.1")


def load_env():
    env_file = ROOT / ".env"
    if not env_file.is_file():
        return

    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[7:].strip()
        key, separator, value = line.partition("=")
        if not separator:
            continue
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        if not os.environ.get(key.strip()):
            os.environ[key.strip()] = value


def get_tmdb_token():
    return (
        os.environ.get("VITE_TMDB_READ_ACCESS_TOKEN", "").strip()
        or os.environ.get("TMDB_READ_ACCESS_TOKEN", "").strip()
    )


def make_upstream_url(api_path, query):
    if not api_path or ".." in api_path or not re.fullmatch(r"[A-Za-z0-9_/-]+", api_path):
        raise ValueError("Geçersiz API yolu")

    params = dict(parse_qsl(query, keep_blank_values=True))
    params["language"] = "tr-TR"
    params["region"] = "TR"
    params["include_image_language"] = "tr-TR,null"
    return urlunsplit(
        ("https", "api.themoviedb.org", f"/3/{api_path}", urlencode(params), "")
    )


def fetch_tmdb(url, token):
    request = Request(
        url,
        headers={
            "Accept": "application/json",
            "Authorization": f"Bearer {token}",
            "User-Agent": "MStream-Python-Local/1.0",
        },
    )
    with urlopen(request, timeout=25) as response:
        return response.status, json.loads(response.read().decode("utf-8"))


class MStreamHandler(BaseHTTPRequestHandler):
    server_version = "MStreamLocal/1.0"

    def send_bytes(self, status, body, content_type, cache_control="no-store"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache_control)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_bytes(status, body, "application/json; charset=utf-8")

    def do_GET(self):
        parsed = urlsplit(self.path)
        if parsed.path == "/api" or parsed.path.startswith("/api/"):
            self.handle_api(parsed)
            return
        self.handle_static(parsed.path)

    def handle_api(self, parsed):
        token = get_tmdb_token()
        if not token:
            self.send_json(
                500,
                {
                    "success": False,
                    "status_message": "TMDB token .env dosyasında tanımlı değil.",
                },
            )
            return

        api_path = parsed.path.removeprefix("/api").strip("/")
        try:
            upstream_url = make_upstream_url(api_path, parsed.query)
            status, data = fetch_tmdb(upstream_url, token)

            detail = re.fullmatch(r"(movie|tv)/(\d+)", api_path)
            if detail:
                media_type, media_id = detail.groups()
                translations_url = make_upstream_url(
                    f"{media_type}/{media_id}/translations", "language=tr-TR"
                )
                try:
                    _, translations = fetch_tmdb(translations_url, token)
                    translation = next(
                        (
                            item.get("data", {})
                            for item in translations.get("translations", [])
                            if item.get("iso_3166_1") == "TR"
                            or item.get("iso_639_1") == "tr"
                        ),
                        {},
                    )
                    for field in ("title", "name", "overview", "tagline"):
                        if translation.get(field):
                            data[field] = translation[field]
                except (HTTPError, URLError, TimeoutError, ValueError) as error:
                    print(
                        "[MStream] Turkish translation lookup failed "
                        f"({type(error).__name__})."
                    )

            self.send_json(status, data)
        except HTTPError as error:
            try:
                payload = json.loads(error.read().decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError):
                payload = {"status_message": "TMDB isteği başarısız oldu."}
            self.send_json(error.code, payload)
        except (URLError, TimeoutError) as error:
            self.send_json(
                502,
                {
                    "success": False,
                    "status_message": f"TMDB servisine bağlanılamadı: {error}",
                },
            )
        except (ValueError, json.JSONDecodeError) as error:
            self.send_json(
                400,
                {"success": False, "status_message": str(error)},
            )

    def handle_static(self, request_path):
        relative = request_path.lstrip("/") or "index.html"
        target = (WEB_ROOT / relative).resolve()
        if not target.is_relative_to(WEB_ROOT.resolve()):
            self.send_error(404)
            return
        if not target.is_file():
            target = WEB_ROOT / "index.html"
        if not target.is_file():
            self.send_error(503, "Web arayüzü pakette bulunamadı.")
            return

        content_type = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
        cache_control = (
            "public, max-age=31536000, immutable"
            if "/assets/" in request_path
            else "no-cache"
        )
        self.send_bytes(
            200,
            target.read_bytes(),
            f"{content_type}; charset=utf-8" if content_type.startswith("text/") else content_type,
            cache_control,
        )

    def log_message(self, format_string, *args):
        print(f"[MStream] {self.address_string()} - {format_string % args}")


def main():
    load_env()
    if not get_tmdb_token():
        print("Uyarı: .env içinde TMDB tokenı bulunamadı; API içerikleri yüklenmeyecek.")
    server = ThreadingHTTPServer((HOST, PORT), MStreamHandler)
    print(f"MStream çalışıyor: http://{HOST}:{PORT}")
    print("Durdurmak için bu pencereyi kapatın veya Ctrl+C kullanın.")
    threading.Timer(0.8, webbrowser.open, args=(f"http://{HOST}:{PORT}",)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nSunucu kapatılıyor...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
