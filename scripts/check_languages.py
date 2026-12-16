"""Check the published home pages, optionally against local Xcode projects."""
import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://porarrirr.github.io/app-pages/'

# Group only equivalent resource names. Keep separate translations for regions
# such as Canada, Mexico and Portugal, and for both Chinese writing systems.
ALIASES = {
    'en-us': 'en', 'no': 'nb', 'zh': 'zh-hans',
    **{v: v.split('-')[0] for v in (
        'ar-sa bn-bd de-de es-es fr-fr gu-in kn-in ml-in mr-in nl-nl '
        'or-in pa-in sl-si ta-in te-in ur-pk'
    ).split()},
}


def key(code):
    code = code.lower()
    return ALIASES.get(code, code)


COMMON = set('''ar bn ca cs da de el en en-au en-ca en-gb es es-mx fi fr fr-ca
gu he hi hr hu id it ja kn ko ml mr ms nb nl or pa pl pt-br pt-pt ro ru sk
sl sv ta te th tr uk ur vi zh-hans zh-hant'''.split())
WITHOUT_EN_REGIONS = COMMON - {'en-au', 'en-gb', 'en-ca'}
# Paths ending in a directory refer to the app target's *.lproj resources.
IOS = ROOT.parent / 'ios'
SOURCES = {
    'abc-studio': IOS / 'abc/Sources/Localization/Localizable.xcstrings',
    'gaien': IOS / 'gaien/ios/StudyApp/Resources/Localizable.xcstrings',
    'facecover': IOS / 'privacitypolice/App/Localizable.xcstrings',
    'video-compress': IOS / 'assyuku/Assyuku/Resources/Localizable.xcstrings',
    'yamabikochat': IOS / 'yamabikochat/ios/YamabikoChat/App/Resources',
    'offline-whisper-transcriber-ios': IOS / 'offline-whisper-transcriber-ios/WhisperTranscriptionApp/Resources/Localizable.xcstrings',
    'shashinseiri': IOS / 'syasinnseiri/Sources',
    'onsei-pages': Path.home() / 'Projects/onsei/ios/Onsei/Resources/Localizable.xcstrings',
    'soniclens-pages': IOS / 'musicanalys/MusicAnalysis',
    'gifrivet': IOS / 'gifprorpomax/GifRivet/Resources/Localizable.xcstrings',
    'otonuki': IOS / 'localtyuusyutu/App/Localizable.xcstrings',
    'truemyface-web': IOS / 'truemyface/TrueMyFace/Resources/Localizable.xcstrings',
    'meshtoolkit': IOS / 'methtoolkitmax/App/Localizable.xcstrings',
    'sleepmonitor': IOS / 'sleepmonitor/SleepMonitor/Resources/Localizable.xcstrings',
    'ikudoki': IOS / 'Ikudoki/Ikudoki/Resources/Localizable.xcstrings',
    'tvrimo': IOS / 'tvrimo/App',
}
ARCHIVES = {'musiv-pages': 'Musiv', 'voicewake': 'VoiceWake', 'sumaho-hikaku': 'sumahohikakuku'}
EXPECTED = dict.fromkeys([*SOURCES, *ARCHIVES], COMMON)
EXPECTED.update({
    'yamabikochat': WITHOUT_EN_REGIONS,
    'musiv-pages': WITHOUT_EN_REGIONS,
    'truemyface-web': WITHOUT_EN_REGIONS,
    'voicewake': {'ja'},
    'sumaho-hikaku': {'ja', 'en', 'zh-hans', 'zh-hant'},
    'onsei-pages': set('de en es fr id it ja ko pt-br zh-hans zh-hant'.split()),
    'offline-whisper-transcriber-ios': set('''bn de en es fr gu hi it ja kn ko ks
        mai ml mr ne or pa pt-br ru ta te ur zh-hans zh-hant'''.split()),
})


def source_languages(app):
    if app in ARCHIVES:
        import plistlib
        archives = Path.home() / 'Library/Developer/Xcode/Archives'
        pattern = f'*/*.xcarchive/Products/Applications/{ARCHIVES[app]}.app'
        path = max(archives.glob(pattern), key=lambda p: p.stat().st_mtime)
        info = plistlib.loads((path / 'Info.plist').read_bytes())
        codes = {info['CFBundleDevelopmentRegion'], *info.get('CFBundleLocalizations', [])}
        codes.update(p.stem for p in path.glob('*.lproj') if p.stem != 'Base')
    else:
        path = SOURCES[app]
        if path.is_dir():
            codes = {p.parent.stem for p in path.glob('*.lproj/Localizable.strings')}
        else:
            data = json.loads(path.read_text())
            codes = {data['sourceLanguage']}
            for entry in data['strings'].values():
                codes.update(entry.get('localizations', {}))
    return {key(code) for code in codes}


def local_path(page, href):
    url = urlsplit(urljoin(BASE + str(page), href))
    if url.netloc != urlsplit(BASE).netloc or not url.path.startswith('/app-pages/'):
        return None
    return Path(url.path[len('/app-pages/'):] + ('index.html' if url.path.endswith('/') else ''))


class Home(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.language = None
        self.choices = {}
        self.menu = {}
        self.has_picker = False
        self.cards = {}
        self.feed((ROOT / path).read_text())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html':
            self.language = key(a['lang'])
        if tag == 'link' and a.get('hreflang') not in (None, 'x-default'):
            self.choices[key(a['hreflang'])] = local_path(self.path, a['href'])
        if tag == 'select' and 'data-languages' in a:
            self.has_picker = True
        if tag in ('a', 'option') and 'hreflang' in a:
            href = a['value'] if tag == 'option' else a['href']
            self.menu[key(a['hreflang'])] = local_path(self.path, href)
        if tag == 'a' and 'data-category' in a:
            destination = local_path(self.path, a['href'])
            query = parse_qs(urlsplit(a['href']).query)
            self.cards[destination.parts[0]] = (destination, query.get('lang', [None])[0])


def dynamic_choices():
    def read(path):
        return json.loads((ROOT / path).read_text())

    scripts = list((ROOT / 'onsei-pages/assets').glob('entry-client-*.js'))
    locales = {
        'gaien': [v['code'] for v in read('gaien/assets/i18n/locales.json')['locales']],
        'soniclens-pages': read('soniclens-pages/assets/locales.json'),
        'otonuki': read('otonuki/assets/locales.json'),
        'truemyface-web': read('truemyface-web/assets/strings.json')['localeLabels'],
        'onsei-pages': re.findall(r'code:"([^"]+)",label:"[^"]+",short:', scripts[0].read_text()),
    }
    folders = {'gaien': 'assets/i18n', 'soniclens-pages': 'assets/locales', 'otonuki': 'locales'}
    for app, folder in folders.items():
        source = (ROOT / app / 'index.html').read_text()
        keys = set(re.findall(r'data-(?:text|i18n(?:-alt|-aria|-ph)?)="([^"]+)"', source))
        for code in locales[app]:
            data = read(f'{app}/{folder}/{code}.json')
            if app == 'soniclens-pages':
                data = {**data['shared'], **data['index']}
            missing = keys - data.keys()
            if missing:
                raise SystemExit(f'{app}/{code}: missing keys {sorted(missing)}')
    return {app: {key(code): code for code in values} for app, values in locales.items()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sources', action='store_true', help='also check local app resources and Xcode archives')
    args = parser.parse_args()
    errors = []
    dynamic = dynamic_choices()
    index = Home(Path('index.html'))
    catalogs = {lang: Home(path) for lang, path in index.choices.items()}
    for lang, page in catalogs.items():
        if not page.has_picker or page.language != lang or page.choices != index.choices or set(page.cards) != set(EXPECTED):
            errors.append(f'{page.path}: inconsistent language or app links')

    total = 0
    for app, expected in EXPECTED.items():
        if args.sources:
            actual = source_languages(app)
            if actual != expected:
                errors.append(f'{app}: app resources changed (+{sorted(actual - expected)}, -{sorted(expected - actual)})')
            expected = actual
        root = Path(app) / 'index.html'
        if app in dynamic:
            routes = {code: (root, value) for code, value in dynamic[app].items()}
        else:
            home = Home(root)
            paths = home.choices or {home.language: root}
            routes = {code: (path, None) for code, path in paths.items()}
            for lang, path in paths.items():
                page = Home(path)
                if page.language != lang or page.choices != home.choices:
                    errors.append(f'{path}: inconsistent alternate links or HTML language')
                if not page.has_picker and page.menu != home.choices:
                    errors.append(f'{path}: language menu does not match alternate links')
        for code in expected | set(routes):
            if code not in routes:
                errors.append(f'{app}: missing {code}')
                continue
            path, query = routes[code]
            card = catalogs[code].cards.get(app) if code in catalogs else None
            # Some static landing pages use an explicit language to override
            # first-visit browser detection, e.g. video-compress/?lang=en.
            if card != (path, query) and not (query is None and card == (path, code)):
                errors.append(f'{app}: incorrect catalog destination for {code}')
        total += len(routes)
        print(f'{app:35} app {len(expected):2}  site {len(routes):2}')
    if errors:
        raise SystemExit('\n'.join(errors))
    print(f'OK: {len(EXPECTED)} apps, {total} home pages, {len(catalogs)} catalogs')


if __name__ == '__main__':
    main()
