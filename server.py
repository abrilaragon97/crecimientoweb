import http.server
import socketserver
import os

PORT = 5500
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, format, *args):
        print(f"[SERVER] {self.address_string()} - {format % args}")

print(f"Servidor iniciado en http://localhost:{PORT}")
print(f"Sirviendo archivos desde: {DIRECTORY}")
print("Presiona Ctrl+C para detener.\n")

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    httpd.serve_forever()
