#!/bin/sh
# Levanta el juego en local.
#
#   cd ~/GRATest
#   sh tools/servir.sh
#
# y abrir  http://localhost:8080
#
# Abrir index.html con doble clic NO funciona: el juego carga sus datos con
# fetch() y el navegador lo bloquea en file://. Hay que servirlo.
#
# Para verlo como lo vera el participante, con su identificador en la URL:
#   http://localhost:8080/?PROLIFIC_PID=abcdefghij0123456789ABCD
cd "$(dirname "$0")/.." || exit 1
echo "VASSIP en http://localhost:8080   (Ctrl+C para parar)"
exec python3 - "$@" <<'PY'
import http.server, socketserver
class Sin(http.server.SimpleHTTPRequestHandler):
    # Sin cache: si no, el navegador se queda con el javascript de ayer y uno
    # jura que los cambios no estan.
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("127.0.0.1", 8080), Sin) as s:
    s.serve_forever()
PY
