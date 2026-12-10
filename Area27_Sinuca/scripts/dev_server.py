"""Local development server for Área27 Sinuca frontend.
Serves Area27_Sinuca/data/www and simulates ESP8266 API endpoints in memory.
NOTE: All data is temporary in-memory demo data and completely independent of LittleFS.
Bound strictly to 127.0.0.1 (localhost only).
Usage: python Area27_Sinuca/scripts/dev_server.py
"""
import copy
import http.server
import json
import math
import os
import random
import socketserver
import urllib.parse

PORT = int(os.environ.get('AREA27_DEV_PORT', 8080))
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'data', 'www'))


def make_initial_state():
    return {
        'admin_configured': False,
        'admin_pin': '0000',
        'tokens': {},
        'next_id': 7,
        'players': [
            {'id': 1, 'nome': 'Rafael "Tigre"', 'telefone': '11999990001', 'senha': '0000', 'elo': 1482, 'vitorias': 24, 'derrotas': 6, 'peak_elo': 1495, 'max_win_streak': 8, 'current_streak': 5, 'titles_count': 2, 'shutout_count': 7},
            {'id': 2, 'nome': 'Bruno Mendes', 'telefone': '11999990002', 'senha': '0000', 'elo': 1435, 'vitorias': 19, 'derrotas': 8, 'peak_elo': 1450, 'max_win_streak': 5, 'current_streak': 2, 'titles_count': 1, 'shutout_count': 4},
            {'id': 3, 'nome': 'Lucas "Ceará"', 'telefone': '11999990003', 'senha': '0000', 'elo': 1398, 'vitorias': 18, 'derrotas': 10, 'peak_elo': 1420, 'max_win_streak': 4, 'current_streak': 3, 'titles_count': 0, 'shutout_count': 5},
            {'id': 4, 'nome': 'Diego Ferreira', 'telefone': '11999990004', 'senha': '0000', 'elo': 1340, 'vitorias': 14, 'derrotas': 11, 'peak_elo': 1360, 'max_win_streak': 3, 'current_streak': 0, 'titles_count': 0, 'shutout_count': 2},
            {'id': 5, 'nome': 'Matheus Oliveira', 'telefone': '11999990005', 'senha': '0000', 'elo': 1295, 'vitorias': 12, 'derrotas': 12, 'peak_elo': 1310, 'max_win_streak': 3, 'current_streak': 0, 'titles_count': 0, 'shutout_count': 1},
            {'id': 6, 'nome': 'Thiago "Baiano"', 'telefone': '11999990006', 'senha': '0000', 'elo': 1260, 'vitorias': 10, 'derrotas': 14, 'peak_elo': 1290, 'max_win_streak': 2, 'current_streak': 1, 'titles_count': 0, 'shutout_count': 1},
        ],
        'history': [
            {'id': 1, 'matchType': 'par_impar_2p', 'p1_id': 1, 'p2_id': 4, 'winner_id': 1, 'p1_nome': 'Rafael "Tigre"', 'p2_nome': 'Diego Ferreira', 'winner_nome': 'Rafael "Tigre"', 'loser_balls': 3, 'elo_delta': 14, 'date_str': 'Hoje'},
            {'id': 2, 'matchType': 'par_impar_4p', 'p1_id': 2, 'p2_id': 6, 'winner_id': 2, 'p1_nome': 'Bruno Mendes', 'p2_nome': 'Thiago "Baiano"', 'winner_nome': 'Bruno Mendes', 'loser_balls': 7, 'elo_delta': 0, 'date_str': 'Ontem'},
            {'id': 3, 'matchType': '5_bolas_3p', 'p1_id': 3, 'p2_id': 5, 'winner_id': 3, 'p1_nome': 'Lucas "Ceará"', 'p2_nome': 'Matheus Oliveira', 'winner_nome': 'Lucas "Ceará"', 'loser_balls': 1, 'elo_delta': 0, 'date_str': '08/12'},
        ],
        'seasons': [
            {'id': 1, 'name': 'Temporada 1 (Demo)', 'champion': 'Rafael "Tigre"', 'vice': 'Bruno Mendes', 'third': 'Lucas "Ceará"'}
        ],
        'active_match': {
            'active': False, 'code': '', 'matchType': 'par_impar_2p', 'maxPlayers': 2,
            'status': 'none', 'winner': 0, 'loser_balls': 0, 'players': []
        }
    }


STATE = make_initial_state()


def reset_state():
    global STATE
    STATE = make_initial_state()


def find_player(pid):
    return next((p for p in STATE['players'] if p['id'] == pid), None)


def public_player(p):
    return {k: v for k, v in p.items() if k != 'senha'}


def update_match_status():
    am = STATE['active_match']
    if not am['active']:
        return
    accepted = sum(1 for p in am['players'] if p['id'] > 0 and p['invite'] in ('creator', 'accepted'))
    am['status'] = 'in_progress' if accepted >= am['maxPlayers'] else 'waiting'


def active_match_payload():
    am = STATE['active_match']
    slots = []
    for i in range(am['maxPlayers']):
        if i < len(am['players']):
            s = am['players'][i]
            p = find_player(s['id']) if s['id'] > 0 else None
            slots.append({'slot': i, 'id': s['id'], 'nome': p['nome'] if p else 'Vaga Livre', 'elo': p['elo'] if p else 1000, 'invite': s['invite']})
        else:
            slots.append({'slot': i, 'id': 0, 'nome': 'Vaga Livre', 'elo': 1000, 'invite': 'empty'})
    return {
        'active': am['active'], 'code': am['code'], 'matchType': am['matchType'],
        'maxPlayers': am['maxPlayers'], 'status': am['status'],
        'winner': am['winner'], 'loser_balls': am['loser_balls'], 'players': slots
    }


class DevHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def log_message(self, format, *args):
        if os.environ.get('AREA27_DEV_QUIET') != '1':
            super().log_message(format, *args)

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
            return None
        raw = self.rfile.read(length).decode('utf-8', errors='ignore')
        try:
            return json.loads(raw)
        except Exception:
            return dict(urllib.parse.parse_qsl(raw))

    def get_auth_pid(self):
        auth = self.headers.get('Authorization', '')
        if not auth.startswith('Bearer '):
            return None
        return STATE['tokens'].get(auth[7:])

    def require_admin(self):
        pid = self.get_auth_pid()
        if pid != -1:
            self.send_json(401, {'error': 'Acesso negado. Token administrativo inválido ou ausente.'})
            return False
        return True

    def require_any(self):
        pid = self.get_auth_pid()
        if pid is None:
            self.send_json(401, {'error': 'Acesso negado. Autenticação necessária.'})
            return None
        return pid

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        if path == '/tv':
            self.path = '/tv.html'
            return super().do_GET()
        if path in ('/players', '/ranking'):
            return self.send_json(200, [public_player(p) for p in STATE['players']])
        if path == '/match/active':
            return self.send_json(200, active_match_payload())
        if path == '/api/v1/history':
            return self.send_json(200, STATE['history'])
        if path == '/api/v1/stats':
            return self.send_json(200, {'totalPlayers': len(STATE['players']), 'totalMatches': len(STATE['history'])})
        if path == '/api/v1/seasons':
            return self.send_json(200, STATE['seasons'])
        if path == '/api/v1/tv':
            return self.send_json(200, {
                'activeMatch': STATE['active_match']['active'],
                'ranking': [public_player(p) for p in STATE['players']],
                'history': STATE['history']
            })
        if path == '/api/v1/backup/export':
            if not self.require_admin():
                return
            return self.send_json(200, {
                'players': copy.deepcopy(STATE['players']),
                'history': copy.deepcopy(STATE['history']),
                'seasons': copy.deepcopy(STATE['seasons'])
            })
        if path == '/api/v1/update/check':
            return self.send_json(200, {'current_version': 'v2.0.7-local', 'latest_version': 'v2.0.7', 'update_available': False})
        if path == '/settings/auth/status':
            return self.send_json(200, {'configured': STATE['admin_configured']})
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
        if data is None and path not in ('/players/clear', '/ranking/reset', '/match/cancel', '/api/v1/seasons/reset', '/wifi/reset'):
            return self.send_json(400, {'error': 'Body ausente'})
        data = data or {}

        if path == '/settings/auth':
            pin = str(data.get('pin', ''))
            valid = (pin == '0000') if not STATE['admin_configured'] else (pin == STATE['admin_pin'])
            if valid:
                tok = f'adm_{random.randint(100000,999999)}'
                STATE['tokens'][tok] = -1
                return self.send_json(200, {'success': True, 'token': tok, 'message': 'Acesso liberado'})
            return self.send_json(401, {'error': 'PIN de Administrador incorreto.'})

        if path == '/settings/auth/config':
            if STATE['admin_configured'] and not self.require_admin():
                return
            pin = str(data.get('pin', ''))
            if len(pin) < 4:
                return self.send_json(400, {'error': 'Erro ao configurar o PIN (mínimo 4 caracteres)'})
            STATE['admin_pin'] = pin
            STATE['admin_configured'] = True
            return self.send_json(200, {'success': True, 'message': 'PIN Administrativo configurado com sucesso!'})

        if path == '/players/login':
            id_val = int(data.get('id', 0) or 0)
            tel = str(data.get('telefone', ''))
            senha = str(data.get('senha', ''))
            matched = next((p for p in STATE['players'] if (id_val > 0 and p['id'] == id_val) or (tel and p['telefone'] == tel)), None)
            if matched and senha == matched['senha']:
                tok = f'usr_{matched["id"]}_{random.randint(10000,99999)}'
                STATE['tokens'][tok] = matched['id']
                return self.send_json(200, {'success': True, 'token': tok, 'player': {'id': matched['id'], 'nome': matched['nome'], 'telefone': matched['telefone'], 'elo': matched['elo']}})
            return self.send_json(401, {'error': 'Telefone ou PIN incorreto'})

        if path == '/players':
            if not self.require_admin():
                return
            nome = str(data.get('nome', '')).strip()
            if not nome:
                return self.send_json(400, {'error': 'Nome obrigatório'})
            nid = STATE['next_id']
            STATE['next_id'] += 1
            p = {'id': nid, 'nome': nome, 'telefone': str(data.get('telefone', '')), 'senha': str(data.get('senha') or '0000'), 'elo': 1000, 'vitorias': 0, 'derrotas': 0, 'peak_elo': 1000, 'max_win_streak': 0, 'current_streak': 0, 'titles_count': 0, 'shutout_count': 0}
            STATE['players'].append(p)
            return self.send_json(201, {'success': True, 'id': nid, 'nome': p['nome'], 'telefone': p['telefone']})

        if path == '/players/delete':
            if not self.require_admin():
                return
            tid = int(data.get('id', 0))
            before = len(STATE['players'])
            STATE['players'] = [p for p in STATE['players'] if p['id'] != tid]
            if len(STATE['players']) == before:
                return self.send_json(404, {'error': 'Jogador não encontrado'})
            return self.send_json(200, {'success': True, 'message': 'Jogador excluído'})

        if path == '/players/reset-password':
            if not self.require_admin():
                return
            p = find_player(int(data.get('id', 0)))
            if not p:
                return self.send_json(404, {'error': 'Jogador não encontrado'})
            p['senha'] = str(data.get('senha') or '0000')
            return self.send_json(200, {'success': True, 'message': 'Senha do jogador resetada com sucesso!'})

        if path == '/players/clear':
            if not self.require_admin():
                return
            STATE['players'] = []
            STATE['next_id'] = 1
            return self.send_json(200, {'success': True, 'message': 'Jogadores limpos'})

        if path == '/ranking/reset':
            if not self.require_admin():
                return
            for p in STATE['players']:
                p.update({'elo': 1000, 'vitorias': 0, 'derrotas': 0, 'current_streak': 0})
            return self.send_json(200, {'success': True, 'message': 'Ranking zerado'})

        if path == '/match/create':
            auth_pid = self.require_any()
            if auth_pid is None:
                return
            if STATE['active_match']['active']:
                return self.send_json(409, {'error': 'Já existe uma partida ativa.'})
            mtype = data.get('matchType', 'par_impar_2p')
            if mtype not in ('par_impar_2p', 'par_impar_4p', '5_bolas_3p'):
                return self.send_json(400, {'error': 'Modalidade inválida'})
            req_creator = int(data.get('playerA') or data.get('creator') or 0)
            if auth_pid > 0 and req_creator > 0 and req_creator != auth_pid:
                return self.send_json(403, {'error': 'Proibido criar partida em nome de outro jogador.'})
            creator_id = auth_pid if auth_pid > 0 else req_creator
            if not find_player(creator_id):
                return self.send_json(400, {'error': 'Jogador anfitrião inválido.'})
            p2_id = int(data.get('playerB') or data.get('opponent') or 0)
            if p2_id > 0:
                if p2_id == creator_id:
                    return self.send_json(400, {'error': 'Os jogadores devem ser diferentes.'})
                if not find_player(p2_id):
                    return self.send_json(400, {'error': 'Jogador convidado não encontrado.'})
            maxp = 4 if mtype == 'par_impar_4p' else (3 if mtype == '5_bolas_3p' else 2)
            slots = [{'id': creator_id, 'invite': 'creator'}]
            if p2_id > 0:
                slots.append({'id': p2_id, 'invite': 'pending'})
            while len(slots) < maxp:
                slots.append({'id': 0, 'invite': 'empty'})
            code = ''.join(random.choices('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', k=5))
            STATE['active_match'] = {
                'active': True, 'code': code, 'matchType': mtype, 'maxPlayers': maxp,
                'status': 'waiting', 'winner': 0, 'loser_balls': 0, 'players': slots
            }
            update_match_status()
            return self.send_json(200, {'success': True, 'code': code, 'matchType': mtype, 'status': STATE['active_match']['status']})

        if path == '/match/join':
            auth_pid = self.require_any()
            if auth_pid is None:
                return
            req_pid = int(data.get('playerId') or 0)
            if auth_pid > 0 and req_pid > 0 and req_pid != auth_pid:
                return self.send_json(403, {'error': 'Proibido ingressar em nome de outro jogador.'})
            pid = auth_pid if auth_pid > 0 else req_pid
            if not find_player(pid):
                return self.send_json(400, {'error': 'Jogador inválido.'})
            code = str(data.get('code', '')).upper()
            am = STATE['active_match']
            if not am['active'] or am['code'] != code:
                return self.send_json(404, {'error': 'Sala não encontrada ou inativa'})
            for s in am['players']:
                if s['id'] == pid:
                    if s['invite'] == 'pending':
                        s['invite'] = 'accepted'
                    update_match_status()
                    return self.send_json(200, {'success': True, 'message': 'Retornou à sala'})
            for s in am['players']:
                if s['id'] == 0:
                    s['id'] = pid
                    s['invite'] = 'accepted'
                    update_match_status()
                    return self.send_json(200, {'success': True, 'message': 'Entrou na sala'})
            return self.send_json(400, {'error': 'Sala cheia'})

        if path == '/match/respond':
            auth_pid = self.require_any()
            if auth_pid is None:
                return
            req_pid = int(data.get('playerId') or 0)
            if auth_pid > 0 and req_pid > 0 and req_pid != auth_pid:
                return self.send_json(403, {'error': 'Proibido responder convite em nome de outro jogador.'})
            pid = auth_pid if auth_pid > 0 else req_pid
            action = data.get('action', '')
            if action not in ('accept', 'reject'):
                return self.send_json(400, {'error': 'Ação inválida'})
            am = STATE['active_match']
            if not am['active']:
                return self.send_json(404, {'error': 'Nenhuma partida ativa'})
            for s in am['players']:
                if s['id'] == pid:
                    if s['invite'] == 'creator':
                        return self.send_json(400, {'error': 'O anfitrião não pode rejeitar o próprio convite'})
                    if action == 'accept':
                        s['invite'] = 'accepted'
                    else:
                        s['id'] = 0
                        s['invite'] = 'empty'
                    update_match_status()
                    return self.send_json(200, {'success': True, 'message': 'Resposta registrada'})
            return self.send_json(404, {'error': 'Jogador não está no convite'})

        if path == '/match/finish':
            auth_pid = self.require_any()
            if auth_pid is None:
                return
            am = STATE['active_match']
            if not am['active'] or am['status'] == 'finished':
                return self.send_json(400, {'error': 'Nenhuma partida ativa para finalizar'})
            if am['status'] != 'in_progress':
                return self.send_json(400, {'error': 'A partida ainda aguarda todos os jogadores confirmarem'})
            participant_ids = [s['id'] for s in am['players'] if s['id'] > 0]
            if auth_pid > 0 and auth_pid not in participant_ids:
                return self.send_json(403, {'error': 'Apenas participantes da partida ou administrador podem finalizá-la.'})
            wid = int(data.get('winner_id') or data.get('winner') or 0)
            if wid <= 0 or wid not in participant_ids:
                return self.send_json(400, {'error': 'O vencedor informado não participa desta partida'})
            balls = int(data.get('loser_balls') if 'loser_balls' in data else data.get('loserBalls', 0))
            if balls < 0 or balls > 7:
                return self.send_json(400, {'error': 'Quantidade de bolas restantes inválida (0 a 7)'})

            am['active'] = False
            am['status'] = 'finished'
            am['winner'] = wid
            am['loser_balls'] = balls

            p1 = find_player(am['players'][0]['id'])
            p2 = find_player(am['players'][1]['id'])
            elo_delta = 0
            if am['matchType'] == 'par_impar_2p' and p1 and p2:
                expected_a = 1.0 / (1.0 + math.pow(10.0, (p2['elo'] - p1['elo']) / 400.0))
                score_a = 1.0 if wid == p1['id'] else 0.0
                elo_delta = abs(int(32.0 * (score_a - expected_a)))
                win, lose = (p1, p2) if wid == p1['id'] else (p2, p1)
                win['vitorias'] += 1
                win['current_streak'] += 1
                win['max_win_streak'] = max(win['max_win_streak'], win['current_streak'])
                win['elo'] += elo_delta
                win['peak_elo'] = max(win['peak_elo'], win['elo'])
                if balls == 0:
                    win['shutout_count'] += 1
                lose['derrotas'] += 1
                lose['current_streak'] = 0
                lose['elo'] = max(100, lose['elo'] - elo_delta)

            w_obj = find_player(wid)
            STATE['history'].append({
                'id': len(STATE['history']) + 1, 'matchType': am['matchType'],
                'p1_id': p1['id'] if p1 else 0, 'p2_id': p2['id'] if p2 else 0, 'winner_id': wid,
                'p1_nome': p1['nome'] if p1 else 'Desconhecido', 'p2_nome': p2['nome'] if p2 else 'Desconhecido',
                'winner_nome': w_obj['nome'] if w_obj else 'Desconhecido',
                'loser_balls': balls, 'elo_delta': elo_delta, 'date_str': 'Hoje'
            })
            return self.send_json(200, {'success': True, 'message': 'Partida registrada!'})

        if path == '/match/cancel':
            auth_pid = self.require_any()
            if auth_pid is None:
                return
            am = STATE['active_match']
            if not am['active']:
                return self.send_json(404, {'error': 'Nenhuma partida ativa para cancelar'})
            participant_ids = [s['id'] for s in am['players'] if s['id'] > 0]
            if auth_pid > 0 and auth_pid not in participant_ids:
                return self.send_json(403, {'error': 'Apenas participantes da partida ou administrador podem cancelá-la.'})
            STATE['active_match'] = {'active': False, 'code': '', 'matchType': 'par_impar_2p', 'maxPlayers': 2, 'status': 'none', 'winner': 0, 'loser_balls': 0, 'players': []}
            return self.send_json(200, {'success': True, 'message': 'Partida cancelada'})

        if path == '/api/v1/seasons/reset':
            if not self.require_admin():
                return
            if STATE['players']:
                ranked = sorted(STATE['players'], key=lambda x: x['elo'], reverse=True)
                ranked[0]['titles_count'] += 1
                STATE['seasons'].append({
                    'id': len(STATE['seasons']) + 1,
                    'name': f'Temporada {len(STATE["seasons"]) + 1}',
                    'champion': ranked[0]['nome'],
                    'vice': ranked[1]['nome'] if len(ranked) > 1 else '-',
                    'third': ranked[2]['nome'] if len(ranked) > 2 else '-'
                })
                for p in STATE['players']:
                    p['elo'] = 1000
            return self.send_json(200, {'success': True, 'message': 'Temporada encerrada e campeões coroados!'})

        if path == '/api/v1/backup/import':
            if not self.require_admin():
                return
            if not isinstance(data.get('players'), list) or not isinstance(data.get('history'), list):
                return self.send_json(400, {'error': 'Falha ao processar arquivo de backup'})
            if len(data['players']) > 50 or len(data['history']) > 50:
                return self.send_json(400, {'error': 'Limite de registros excedido'})
            for p in data['players']:
                if not isinstance(p.get('id'), int) or not isinstance(p.get('nome'), str):
                    return self.send_json(400, {'error': 'Jogador inválido no backup'})
                p.setdefault('senha', '0000')
            for m in data['history']:
                if not isinstance(m.get('id'), int) or not isinstance(m.get('winner_id'), int):
                    return self.send_json(400, {'error': 'Partida inválida no backup'})
            STATE['players'] = copy.deepcopy(data['players'])
            STATE['history'] = copy.deepcopy(data['history'])
            if isinstance(data.get('seasons'), list):
                STATE['seasons'] = copy.deepcopy(data['seasons'][:12])
            return self.send_json(200, {'success': True, 'message': 'Backup importado com sucesso'})

        if path == '/wifi/save':
            return self.send_json(200, {'success': True})

        return self.send_json(404, {'error': 'Endpoint não simulado'})


if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('127.0.0.1', PORT), DevHandler) as httpd:
        print(f'Area27 Sinuca (Local Dev) rodando em http://127.0.0.1:{PORT} (somente localhost, dados em memória)')
        httpd.serve_forever()
