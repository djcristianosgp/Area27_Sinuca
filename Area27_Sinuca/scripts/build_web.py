import os
import re
import gzip


def minify_css(text):
    text = re.sub(r'/\*[\s\S]*?\*/', '', text)
    text = re.sub(r'\s+', ' ', text)
    text = re.sub(r'\s*([{}:;,>+~])\s*', r'\1', text)
    text = text.replace(';}', '}')
    return text.strip()


def minify_js(text):
    # Remove single-line comments (only at start of line or after whitespace, avoiding URLs like http://)
    lines = []
    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith('//'):
            continue
        lines.append(stripped)
    return '\n'.join(lines)


def minify_html(text):
    text = re.sub(r'<!--[\s\S]*?-->', '', text)
    text = re.sub(r'>\s+<', '><', text)
    text = re.sub(r'\s{2,}', ' ', text)
    return text.strip()


def to_c_array(varname, data_bytes):
    lines = [f'const size_t {varname}_LEN = {len(data_bytes)};',
             f'const uint8_t {varname}[] PROGMEM = {{']
    for i in range(0, len(data_bytes), 24):
        chunk = ','.join(f'0x{b:02x}' for b in data_bytes[i:i+24])
        comma = ',' if i + 24 < len(data_bytes) else ''
        lines.append(f'  {chunk}{comma}')
    lines.append('};')
    return '\n'.join(lines)


def build_webpages(data_dir, output_h):
    print(f"Buscando arquivos em: {data_dir}")

    assets = [
        ('index.html', 'HTML_INDEX_GZ', 'html'),
        ('players.html', 'HTML_PLAYERS_GZ', 'html'),
        ('match.html', 'HTML_MATCH_GZ', 'html'),
        ('ranking.html', 'HTML_RANKING_GZ', 'html'),
        ('history.html', 'HTML_HISTORY_GZ', 'html'),
        ('seasons.html', 'HTML_SEASONS_GZ', 'html'),
        ('settings.html', 'HTML_SETTINGS_GZ', 'html'),
        ('about.html', 'HTML_ABOUT_GZ', 'html'),
        ('tv.html', 'HTML_TV_GZ', 'html'),
        ('profile.html', 'HTML_PROFILE_GZ', 'html'),
        ('hall.html', 'HTML_HALL_GZ', 'html'),
        ('championship.html', 'HTML_CHAMPIONSHIP_GZ', 'html'),
        ('wifi.html', 'HTML_WIFI_CONFIG_GZ', 'html'),
        (os.path.join('css', 'app.css'), 'CSS_APP_GZ', 'css'),
        (os.path.join('js', 'api.js'), 'JS_API_GZ', 'js'),
        (os.path.join('js', 'app.js'), 'JS_APP_GZ', 'js'),
    ]

    total_raw = 0
    total_gz = 0

    with open(output_h, 'w', encoding='utf-8') as f_out:
        f_out.write('#ifndef WEBPAGES_H\n#define WEBPAGES_H\n\n#include <Arduino.h>\n\n')

        for relpath, varname, kind in assets:
            filepath = os.path.join(data_dir, relpath)
            if not os.path.exists(filepath):
                print(f"Aviso: {relpath} não encontrado!")
                f_out.write(to_c_array(varname, gzip.compress(b'', compresslevel=9)) + '\n\n')
                continue

            with open(filepath, 'r', encoding='utf-8') as f_in:
                raw = f_in.read()
            total_raw += len(raw.encode('utf-8'))

            if kind == 'css':
                cleaned = minify_css(raw)
            elif kind == 'js':
                cleaned = minify_js(raw)
            else:
                cleaned = minify_html(raw)

            gz = gzip.compress(cleaned.encode('utf-8'), compresslevel=9)
            total_gz += len(gz)
            print(f"  {relpath}: {len(raw)} -> {len(cleaned)} -> {len(gz)} bytes (gzip)")
            f_out.write(to_c_array(varname, gz) + '\n\n')

        f_out.write('#endif // WEBPAGES_H\n')
        print(f"{output_h} gerado! Total bruto: {total_raw} B | Total gzip Flash: {total_gz} B")


if __name__ == "__main__":
    current_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(current_dir, '..', 'data', 'www')
    output_h = os.path.join(current_dir, '..', 'WebPages.h')

    if not os.path.exists(data_dir):
        data_dir = os.path.join(current_dir, 'data', 'www')
        output_h = os.path.join(current_dir, 'WebPages.h')

    build_webpages(data_dir, output_h)
