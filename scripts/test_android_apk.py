#!/usr/bin/env python3
"""Smoke-test the built APK on a booted Android emulator using its accessibility tree."""
import subprocess, time, xml.etree.ElementTree as ET, re, sys

PACKAGE = 'com.faizantruck.simulator'
def adb(*args, check=True):
    return subprocess.run(['adb', *args], capture_output=True, text=True, check=check).stdout

def hierarchy():
    adb('shell', 'uiautomator', 'dump', '/sdcard/window.xml', check=False)
    text = adb('shell', 'cat', '/sdcard/window.xml', check=False)
    try: return ET.fromstring(text[text.index('<?xml'):])
    except (ValueError, ET.ParseError): return None

def usable(node):
    match = re.fullmatch(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', node.get('bounds', ''))
    if not match: return False
    x1,y1,x2,y2=map(int,match.groups())
    return x2>x1 and y2>y1

def find_text(needle, seconds=60):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        root = hierarchy()
        if root is not None:
            parents = {child: parent for parent in root.iter() for child in parent}
            for node in root.iter('node'):
                content = (node.get('text', '') + ' ' + node.get('content-desc', '')).casefold()
                if needle.casefold() not in content: continue
                if usable(node): return node
                # WebView sometimes exposes text in a zero-size child of the actual button.
                parent = parents.get(node)
                for _ in range(3):
                    if parent is None: break
                    if parent.get('clickable') == 'true' and usable(parent): return parent
                    parent = parents.get(parent)
        time.sleep(2)
    visible = []
    if root is not None:
        visible = [(n.get('text', '') + ' ' + n.get('content-desc', '')).strip()[:70] for n in root.iter('node') if usable(n) and (n.get('text') or n.get('content-desc'))]
    raise RuntimeError('Could not find visible UI element: ' + needle + ' | visible: ' + ' / '.join(visible)[:800])

def tap(node):
    match = re.fullmatch(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', node.get('bounds', ''))
    if not match: raise RuntimeError('UI element has no valid touch bounds')
    x1,y1,x2,y2=map(int,match.groups())
    if x1 >= x2 or y1 >= y2: raise RuntimeError('UI element has empty touch bounds')
    print('::notice::Tap ' + (node.get('text') or node.get('content-desc') or node.get('class', ''))[:100] + ' ' + str((x1,y1,x2,y2)))
    adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))

def main():
    adb('install','-r','downloads/FAIZAN-TRUCK-debug.apk')
    adb('logcat','-c')
    adb('shell','am','start','-n', PACKAGE + '/.MainActivity')
    tap(find_text('START YOUR JOURNEY'))
    find_text('PLAN YOUR JOURNEY')
    # On phones the delivery form sits below the map; scroll it into view first.
    root = hierarchy()
    bounds = root.find('node').get('bounds', '') if root is not None and root.find('node') is not None else ''
    m = re.fullmatch(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', bounds)
    if not m: raise RuntimeError('Could not determine screen orientation')
    x1,y1,x2,y2=map(int,m.groups())
    w,h=x2-x1,y2-y1
    if w <= h: raise RuntimeError('Expected landscape orientation')
    for _ in range(2): adb('shell','input','swipe',str(x1+w//2),str(y1+int(h*.80)),str(x1+w//2),str(y1+int(h*.25)),'450')
    tap(find_text('START DELIVERY'))
    tap(find_text('START ENGINE'))
    find_text('STOP ENGINE')
    find_text('CURRENT DELIVERY')
    tap(find_text('PAUSE'))
    tap(find_text('RESUME DRIVE'))
    focus=adb('shell','dumpsys','activity','activities')
    if PACKAGE not in focus: raise RuntimeError('Game activity is not present')
    log=adb('logcat','-d','-s','AndroidRuntime:E',check=False)
    if 'FATAL EXCEPTION' in log and PACKAGE in log: raise RuntimeError('App reported a fatal Android exception')
    print('PASS: APK installed, launched, opened route and delivery, engine start, pause and resume on Android emulator.')

if __name__ == '__main__':
    try: main()
    except Exception as e:
        runtime = adb('logcat','-d','-s','AndroidRuntime:E',check=False)
        print('::error::Android emulator test failed: ' + str(e))
        if runtime.strip(): print('::error::AndroidRuntime: ' + runtime[-1500:].replace('\n',' | '))
        sys.exit(1)
