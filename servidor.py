#!/usr/bin/env python3
"""Servidor local da ferramenta, sem cache (sempre mostra a versão mais nova)."""
import http.server, functools, os, sys

class SemCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def log_message(self, *a):
        pass

porta = int(sys.argv[1]) if len(sys.argv) > 1 else 4850
pasta = os.path.dirname(os.path.abspath(__file__))
http.server.ThreadingHTTPServer(('', porta), functools.partial(SemCache, directory=pasta)).serve_forever()
