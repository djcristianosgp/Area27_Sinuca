"""Automated API contract & match integrity tests against dev_server.py."""
import json
import os
import sys
import threading
import unittest
import urllib.error
import urllib.request
import socketserver

SCRIPTS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'Area27_Sinuca', 'scripts'))
sys.path.insert(0, SCRIPTS_DIR)
import dev_server  # noqa: E402

os.environ['AREA27_DEV_QUIET'] = '1'


class ApiContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        socketserver.TCPServer.allow_reuse_address = True
        cls.server = socketserver.TCPServer(('127.0.0.1', 0), dev_server.DevHandler)
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        dev_server.reset_state()

    def req(self, method, path, body=None, token=None):
        url = f'http://127.0.0.1:{self.port}{path}'
        headers = {}
        data = None
        if body is not None:
            data = json.dumps(body).encode('utf-8')
            headers['Content-Type'] = 'application/json'
        if token:
            headers['Authorization'] = f'Bearer {token}'
        r = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(r, timeout=5) as resp:
                return resp.status, json.loads(resp.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read().decode('utf-8'))

    def login_admin(self, pin='0000'):
        code, res = self.req('POST', '/settings/auth', {'pin': pin})
        self.assertEqual(code, 200)
        return res['token']

    def login_player(self, pid, pin='0000'):
        code, res = self.req('POST', '/players/login', {'id': pid, 'senha': pin})
        self.assertEqual(code, 200)
        return res['token']

    def test_01_admin_login_and_pin_config(self):
        code, st = self.req('GET', '/settings/auth/status')
        self.assertEqual(code, 200)
        self.assertFalse(st['configured'])

        code, _ = self.req('POST', '/settings/auth', {'pin': '9999'})
        self.assertEqual(code, 401)

        tok = self.login_admin('0000')
        self.assertTrue(len(tok) > 5)

        code, _ = self.req('POST', '/settings/auth/config', {'pin': '1234'})
        self.assertEqual(code, 200)

        # Now configured: unauthenticated config change must fail
        code, _ = self.req('POST', '/settings/auth/config', {'pin': '5678'})
        self.assertEqual(code, 401)

        # Old PIN fails, new PIN works
        code, _ = self.req('POST', '/settings/auth', {'pin': '0000'})
        self.assertEqual(code, 401)
        new_tok = self.login_admin('1234')
        self.assertTrue(len(new_tok) > 5)

    def test_02_player_login_valid_and_invalid(self):
        code, _ = self.req('POST', '/players/login', {'id': 1, 'senha': 'wrong'})
        self.assertEqual(code, 401)
        tok = self.login_player(1, '0000')
        self.assertTrue(len(tok) > 5)

    def test_03_impersonation_blocked(self):
        tok1 = self.login_player(1)
        tok3 = self.login_player(3)

        # Player 1 tries to create match as Player 2
        code, _ = self.req('POST', '/match/create', {'matchType': 'par_impar_2p', 'playerA': 2, 'playerB': 3}, token=tok1)
        self.assertEqual(code, 403)

        # Player 1 creates valid match inviting Player 2
        code, res = self.req('POST', '/match/create', {'matchType': 'par_impar_2p', 'playerA': 1, 'playerB': 2}, token=tok1)
        self.assertEqual(code, 200)
        room = res['code']

        # Player 3 tries to accept invite on behalf of Player 2
        code, _ = self.req('POST', '/match/respond', {'playerId': 2, 'action': 'accept'}, token=tok3)
        self.assertEqual(code, 403)

        # Player 3 tries to join room on behalf of Player 2
        code, _ = self.req('POST', '/match/join', {'code': room, 'playerId': 2}, token=tok3)
        self.assertEqual(code, 403)

        # Player 2 accepts invite
        tok2 = self.login_player(2)
        code, _ = self.req('POST', '/match/respond', {'playerId': 2, 'action': 'accept'}, token=tok2)
        self.assertEqual(code, 200)

        # Non-participant Player 3 cannot finish or cancel match
        code, _ = self.req('POST', '/match/finish', {'winner_id': 1, 'loser_balls': 2}, token=tok3)
        self.assertEqual(code, 403)
        code, _ = self.req('POST', '/match/cancel', {}, token=tok3)
        self.assertEqual(code, 403)

    def test_04_match_invites_and_join_2p_3p_4p(self):
        tok1 = self.login_player(1)
        tok2 = self.login_player(2)
        tok3 = self.login_player(3)
        tok4 = self.login_player(4)

        # 3 players (Five Balls)
        code, res = self.req('POST', '/match/create', {'matchType': '5_bolas_3p', 'playerA': 1, 'playerB': 2}, token=tok1)
        self.assertEqual(code, 200)
        self.assertEqual(res['status'], 'waiting')
        room = res['code']

        # Reject invite frees slot
        code, _ = self.req('POST', '/match/respond', {'playerId': 2, 'action': 'reject'}, token=tok2)
        self.assertEqual(code, 200)

        # Join 2 more players
        code, _ = self.req('POST', '/match/join', {'code': room, 'playerId': 2}, token=tok2)
        self.assertEqual(code, 200)
        code, _ = self.req('POST', '/match/join', {'code': room, 'playerId': 3}, token=tok3)
        self.assertEqual(code, 200)

        _, am = self.req('GET', '/match/active')
        self.assertEqual(am['status'], 'in_progress')

        # Room full -> 400
        code, _ = self.req('POST', '/match/join', {'code': room, 'playerId': 4}, token=tok4)
        self.assertEqual(code, 400)

        # Cancel and test 4 players
        code, _ = self.req('POST', '/match/cancel', {}, token=tok1)
        self.assertEqual(code, 200)

        code, res4 = self.req('POST', '/match/create', {'matchType': 'par_impar_4p', 'playerA': 1, 'playerB': 2}, token=tok1)
        self.assertEqual(code, 200)
        r4 = res4['code']
        self.req('POST', '/match/respond', {'playerId': 2, 'action': 'accept'}, token=tok2)
        self.req('POST', '/match/join', {'code': r4, 'playerId': 3}, token=tok3)
        self.req('POST', '/match/join', {'code': r4, 'playerId': 4}, token=tok4)
        _, am4 = self.req('GET', '/match/active')
        self.assertEqual(am4['status'], 'in_progress')
        self.assertEqual(am4['maxPlayers'], 4)

    def test_05_match_finish_validation_and_double_finish(self):
        tok1 = self.login_player(1)
        tok2 = self.login_player(2)

        # Create 2p match
        code, _ = self.req('POST', '/match/create', {'matchType': 'par_impar_2p', 'playerA': 1, 'playerB': 2}, token=tok1)
        self.assertEqual(code, 200)

        # Cannot create second match while active
        code, _ = self.req('POST', '/match/create', {'matchType': 'par_impar_2p', 'playerA': 1, 'playerB': 3}, token=tok1)
        self.assertEqual(code, 409)

        # Cannot finish while waiting for invite
        code, _ = self.req('POST', '/match/finish', {'winner_id': 1, 'loser_balls': 2}, token=tok1)
        self.assertEqual(code, 400)

        # Accept invite
        self.req('POST', '/match/respond', {'playerId': 2, 'action': 'accept'}, token=tok2)

        # Winner not in match -> 400
        code, _ = self.req('POST', '/match/finish', {'winner_id': 3, 'loser_balls': 2}, token=tok1)
        self.assertEqual(code, 400)

        # Invalid balls -> 400
        code, _ = self.req('POST', '/match/finish', {'winner_id': 1, 'loser_balls': 9}, token=tok1)
        self.assertEqual(code, 400)

        # Valid finish -> 200
        _, p_before = self.req('GET', '/players')
        elo1_before = next(p['elo'] for p in p_before if p['id'] == 1)

        code, _ = self.req('POST', '/match/finish', {'winner_id': 1, 'loser_balls': 3}, token=tok1)
        self.assertEqual(code, 200)

        _, p_after = self.req('GET', '/players')
        elo1_after = next(p['elo'] for p in p_after if p['id'] == 1)
        self.assertGreater(elo1_after, elo1_before)

        # Repeated finish -> 400
        code, _ = self.req('POST', '/match/finish', {'winner_id': 1, 'loser_balls': 3}, token=tok1)
        self.assertEqual(code, 400)

    def test_06_cancel_generates_no_stats(self):
        tok1 = self.login_player(1)
        _, stats_before = self.req('GET', '/api/v1/stats')
        self.req('POST', '/match/create', {'matchType': 'par_impar_2p', 'playerA': 1, 'playerB': 2}, token=tok1)
        code, _ = self.req('POST', '/match/cancel', {}, token=tok1)
        self.assertEqual(code, 200)
        _, stats_after = self.req('GET', '/api/v1/stats')
        self.assertEqual(stats_before['totalMatches'], stats_after['totalMatches'])

    def test_07_backup_export_and_import(self):
        adm = self.login_admin('0000')
        code, bkp = self.req('GET', '/api/v1/backup/export', token=adm)
        self.assertEqual(code, 200)
        self.assertIn('players', bkp)
        self.assertIn('history', bkp)
        self.assertIn('seasons', bkp)

        # Clear players then restore backup
        code, _ = self.req('POST', '/players/clear', {}, token=adm)
        self.assertEqual(code, 200)
        _, empty_p = self.req('GET', '/players')
        self.assertEqual(len(empty_p), 0)

        code, _ = self.req('POST', '/api/v1/backup/import', bkp, token=adm)
        self.assertEqual(code, 200)
        _, restored_p = self.req('GET', '/players')
        self.assertEqual(len(restored_p), len(bkp['players']))


if __name__ == '__main__':
    unittest.main(verbosity=2)
