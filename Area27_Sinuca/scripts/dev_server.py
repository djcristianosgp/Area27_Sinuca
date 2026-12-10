"""Local development server for Área27 Sinuca frontend.
Serves Area27_Sinuca/data/www and mocks ESP8266 API endpoints in memory.
Usage: python Area27_Sinuca/scripts/dev_server.py
"""
import http.server
import json
import os
import random
import socketserver
import urllib.parse

PORT = 8080
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'data', 'www'))

STATE = {
    'admin_pin': '0000',
    'tokens': {},
    'next_id': 1,
    'players': [],
    'history': [],
    'seasons': [],
    'active_match': {
        'active': False, 'code': '', 'matchType': 'par_impar_2p', 'maxPlayers': 2,
        'status': 'none', 'winner': 0, 'loser_balls': 0, 'players': []
    }
}


def find_player(pid):
    return next((p for p in STATE['players'] if p['id'] == pid), None)


class DevHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get('Content-Length', 0))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode('utf-8', errors='ignore')
        try:
            return json.loads(raw)
        except Exception:
            return dict(urllib.parse.parse_qsl(raw))

    def is_auth(self, admin_only=False):
        auth = self.headers.get('Authorization', '')
        if not auth.startswith('Bearer '):
            return False
        tok = auth[7:]
        role = STATE['tokens'].get(tok)
        if role is None:
            return False
        return (role == -1) if admin_only else True

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        if path == '/tv':
            self.path = '/tv.html'
            return super().do_GET()
        if path == '/players' or path == '/ranking':
            return self.send_json(200, STATE['players'])
        if path == '/match/active':
            return self.send_json(200, STATE['active_match'])
        if path == '/api/v1/history':
            return self.send_json(200, STATE['history'])
        if path == '/api/v1/stats':
            return self.send_json(200, {'totalPlayers': len(STATE['players']), 'totalMatches': len(STATE['history'])})
        if path == '/api/v1/seasons':
            return self.send_json(200, STATE['seasons'])
        if path == '/api/v1/tv':
            return self.send_json(200, {
                'activeMatch': STATE['active_match']['active'],
                'ranking': STATE['players'],
                'history': STATE['history']
            })
        if path == '/api/v1/backup/export':
            if not self.is_auth(True):
                return self.send_json(401, {'error': 'Token administrativo necessário'})
            return self.send_json(200, {'players': STATE['players'], 'history': STATE['history']})
        if path == '/api/v1/update/check':
            return self.send_json(200, {'current_version': 'v2.0.7-local', 'latest_version': 'v2.0.7', 'update_available': False})
        if path == '/wifi/scan':
            return self.send_json(200, [
                {'ssid': 'Salao_Area27_2.4G', 'rssi': -48},
                {'ssid': 'Bar_Principal', 'rssi': -67},
                {'ssid': 'Convidados_WiFi', 'rssi': -79}
            ])
        return super().do_GET()

    def do_POST(self):
        path = urllib.parse.urlparse(self.path).path
        data = self.read_json_body()

        if path == '/settings/auth':
            if data.get('pin') == STATE['admin_pin']:
                tok = f'adm_{random.randint(10000,99999)}'
                STATE['tokens'][tok] = -1
                return self.send_json(200, {'success': True, 'token': tok})
            return self.send_json(401, {'error': 'PIN administrativo incorreto (local: 0000)'})

        if path == '/settings/auth/config':
            pin = str(data.get('pin', ''))
            if len(pin) < 4:
                return self.send_json(400, {'error': 'Mínimo 4 dígitos'})
            STATE['admin_pin'] = pin
            return self.send_json(200, {'success': True, 'message': 'PIN atualizado (local)'})

        if path == '/players/login':
            p = find_player(int(data.get('id', 0)))
            if p:
                tok = f'usr_{p["id"]}_{random.randint(1000,9999)}'
                STATE['tokens'][tok] = p['id']
                return self.send_json(200, {'success': True, 'token': tok, 'player': {'id': p['id'], 'nome': p['nome'], 'telefone': p['telefone'], 'elo': p['elo']}})
            return self.send_json(401, {'error': 'Jogador inválido'})

        if path == '/players':
            if not self.is_auth(True):
                return self.send_json(401, {'error': 'Admin necessário'})
            nid = STATE['next_id']
            STATE['next_id'] += 1
            p = {'id': nid, 'nome': data.get('nome', 'Novo'), 'telefone': data.get('telefone', ''), 'elo': 1000, 'vitorias': 0, 'derrotas': 0, 'peak_elo': 1000, 'max_win_streak': 0, 'current_streak': 0, 'titles_count': 0, 'shutout_count': 0}
            STATE['players'].append(p)
            return self.send_json(201, {'success': True, 'id': nid, 'nome': p['nome']})

        if path == '/players/delete':
            if not self.is_auth(True):
                return self.send_json(401, {'error': 'Admin necessário'})
            STATE['players'] = [p for p in STATE['players'] if p['id'] != int(data.get('id', 0))]
            return self.send_json(200, {'success': True})

        if path == '/players/reset-password':
            if not self.is_auth(True):
                return self.send_json(401, {'error': 'Admin necessário'})
            return self.send_json(200, {'success': True})

        if path == '/players/clear':
            if not self.is_auth(True):
                return self.send_json(401, {'error': 'Admin necessário'})
            STATE['players'] = []
            return self.send_json(200, {'success': True})

        if path == '/ranking/reset':
            if not self.is_auth(True):
                return self.send_json(401, {'error': 'Admin necessário'})
            for p in STATE['players']:
                p.update({'elo': 1000, 'vitorias': 0, 'derrotas': 0, 'current_streak': 0})
            return self.send_json(200, {'success': True})

        if path == '/match/create':
            if not self.is_auth(False):
                return self.send_json(401, {'error': 'Autenticação necessária'})
            mtype = data.get('matchType', 'par_impar_2p')
            maxp = 4 if mtype == 'par_impar_4p' else (3 if mtype == '5_bolas_3p' else 2)
            p1 = find_player(int(data.get('playerA', 0)))
            p2 = find_player(int(data.get('playerB', 0)))
            slots = []
            if p1:
                slots.append({'slot': 0, 'id': p1['id'], 'nome': p1['nome'], 'elo': p1['elo'], 'invite': 'creator'})
            if p2:
                slots.append({'slot': 1, 'id': p2['id'], 'nome': p2['nome'], 'elo': p2['elo'], 'invite': 'accepted'})
            code = ''.join(random.choices('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', k=5))
            STATE['active_match'] = {
                'active': True, 'code': code, 'matchType': mtype, 'maxPlayers': maxp,
                'status': 'in_progress' if len(slots) >= maxp else 'waiting',
                'winner': 0, 'loser_balls': 0, 'players': slots
            }
            return self.send_json(200, {'success': True, 'code': code, 'matchType': mtype, 'status': STATE['active_match']['status']})

        if path == '/match/finish':
            if not self.is_auth(False):
                return self.send_json(401, {'error': 'Autenticação necessária'})
            am = STATE['active_match']
            if not am['active'] or len(am['players']) < 2:
                return self.send_json(400, {'error': 'Partida inválida'})
            wid = int(data.get('winner_id', 0))
            balls = int(data.get('loser_balls', 0))
            p1 = find_player(am['players'][0]['id'])
            p2 = find_player(am['players'][1]['id'])
            if p1 and p2:
                win, lose = (p1, p2) if p1['id'] == wid else (p2, p1)
                win['vitorias'] += 1
                win['current_streak'] += 1
                win['max_win_streak'] = max(win['max_win_streak'], win['current_streak'])
                win['elo'] += 16
                win['peak_elo'] = max(win['peak_elo'], win['elo'])
                if balls == 0:
                    win['shutout_count'] += 1
                lose['derrotas'] += 1
                lose['current_streak'] = 0
                lose['elo'] = max(100, lose['elo'] - 16)
                STATE['history'].append({
                    'id': len(STATE['history']) + 1, 'matchType': am['matchType'],
                    'p1_nome': p1['nome'], 'p2_nome': p2['nome'], 'winner_nome': win['nome'],
                    'loser_balls': balls, 'elo_delta': 16, 'date_str': 'Hoje'
                })
            STATE['active_match'] = {'active': False, 'code': '', 'matchType': 'par_impar_2p', 'maxPlayers': 2, 'status': 'none', 'winner': 0, 'loser_balls': 0, 'players': []}
            return self.send_json(200, {'success': True})

        if path == '/match/cancel':
            if not self.is_auth(False):
                return self.send_json(401, {'error': 'Autenticação necessária'})
            STATE['active_match'] = {'active': False, 'code': '', 'matchType': 'par_impar_2p', 'maxPlayers': 2, 'status': 'none', 'winner': 0, 'loser_balls': 0, 'players': []}
            return self.send_json(200, {'success': True})

        if path == '/api/v1/seasons/reset':
            if not self.is_auth(True):
                return self.send_json(401, {'error': 'Admin necessário'})
            if STATE['players']:
                top = sorted(STATE['players'], key=lambda x: x['elo'], reverse=True)[0]
                top['titles_count'] += 1
                STATE['seasons'].append({'id': len(STATE['seasons']) + 1, 'name': f'Temporada {len(STATE["seasons"]) + 1}', 'champion': top['nome'], 'vice': 'Vice', 'third': 'Terceiro'})
                for p in STATE['players']:
                    p['elo'] = 1000
            return self.send_json(200, {'success': True})

        if path == '/wifi/save':
            return self.send_json(200, {'success': True})

        return self.send_json(404, {'error': 'Endpoint não simulado'})


if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('127.0.0.1', PORT), DevHandler) as httpd:
        print(f'Area27 Sinuca (Local Dev) rodando em http://127.0.0.1:{PORT}')
        httpd.serve_forever()
