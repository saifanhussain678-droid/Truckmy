#!/usr/bin/env python3
"""Install and launch the preview on an Android emulator and verify its home UI."""
import subprocess, time, sys
PACKAGE='com.faizantruck.prototype'
def adb(*args,check=True):
    return subprocess.run(['adb',*args],check=check,text=True,capture_output=True).stdout
try:
    adb('install','-r','downloads/FAIZAN-TRUCK-preview.apk')
    adb('logcat','-c')
    adb('shell','am','start','-n',PACKAGE+'/.MainActivity')
    deadline=time.monotonic()+100
    while time.monotonic()<deadline:
        time.sleep(3)
        adb('shell','uiautomator','dump','/sdcard/window.xml',check=False)
        tree=adb('shell','cat','/sdcard/window.xml',check=False)
        if 'Choose route' in tree and 'Open truck shop' in tree:
            break
    else:
        raise RuntimeError('Home controls not found in emulator accessibility tree: '+tree[-1500:])
    logs=adb('logcat','-d','-s','AndroidRuntime:E',check=False)
    if 'FATAL EXCEPTION' in logs and PACKAGE in logs: raise RuntimeError('Fatal exception: '+logs[-1200:])
    print('PASS: APK installed, launched and displayed home controls in the Android emulator.')
except Exception as exc:
    print('::error::Android smoke test failed: '+str(exc));sys.exit(1)
