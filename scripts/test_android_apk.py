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

def find_text(needle, seconds=60):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        root = hierarchy()
        if root is not None:
            for node in root.iter('node'):
                content = (node.get('text', '') + ' ' + node.get('content-desc', '')).casefold()
                if needle.casefold() in content:
                    return node
        time.sleep(2)
    raise RuntimeError('Could not find UI element: ' + needle)

def tap(node):
    match = re.fullmatch(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', node.get('bounds', ''))
    if not match: raise RuntimeError('UI element has no valid touch bounds')
    x1,y1,x2,y2=map(int,match.groups())
    if x1 >= x2 or y1 >= y2: raise RuntimeError('UI element has empty touch bounds')
    adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))

def main():
    adb('install','-r','downloads/FAIZAN-TRUCK-debug.apk')
    adb('logcat','-c')
    adb('shell','am','start','-n', PACKAGE + '/.MainActivity')
    tap(find_text('START YOUR JOURNEY'))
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
        print('::error::Android emulator test failed: ' + str(e))
        sys.exit(1)
