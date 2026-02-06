#!/usr/bin/env python3
"""
Simple HTTP server to run the Jurassic Safari birthday site locally.
Run with: python3 server.py
Then open http://localhost:8000 in your browser
"""

import http.server
import socketserver
import os
import webbrowser
from pathlib import Path

PORT = 8000

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def log_message(self, format, *args):
        # Suppress default logging
        pass

def main():
    # Change to the directory containing this script
    os.chdir(Path(__file__).parent)
    
    Handler = CustomHTTPRequestHandler
    
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print("=" * 60)
        print("🌿 JURASSIC SAFARI - BIRTHDAY ADVENTURE 🌿")
        print("=" * 60)
        print(f"\nServer running at http://localhost:{PORT}")
        print(f"\nOpen your browser and visit: http://localhost:{PORT}")
        print("\nPress Ctrl+C to stop the server")
        print("=" * 60)
        
        # Automatically open browser
        try:
            webbrowser.open(f'http://localhost:{PORT}')
        except:
            pass
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\nServer stopped. Happy Birthday! 🎉")

if __name__ == "__main__":
    main()

