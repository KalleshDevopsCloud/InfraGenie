import os
from flask import Flask, send_from_directory, abort

APP_ROOT = os.path.dirname(os.path.abspath(__file__))
PUBLIC_FILES = {
    'index.html',
    'app.js',
    'templates.js',
    'style.css',
    'favicon.ico',
    'robots.txt',
}

app = Flask(__name__)


@app.route('/')
def index():
    return send_from_directory(APP_ROOT, 'index.html')


@app.route('/<path:filename>')
def serve_static(filename: str):
    # Serve only known files from the app root
    if filename in PUBLIC_FILES:
        return send_from_directory(APP_ROOT, filename)
    abort(404)


@app.route('/health')
def health():
    return 'OK', 200


if __name__ == '__main__':
    port = int(os.environ.get('PORT', '8000'))
    app.run(host='0.0.0.0', port=port) 