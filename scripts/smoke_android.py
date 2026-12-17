#!/usr/bin/env python3
"""Exercise the offline account gate and test drive in a booted Android emulator."""
import subprocess,time,sys,re,xml.etree.ElementTree as ET
PACKAGE='com.faizantruck.prototype'
def adb(*args,check=True):
    return subprocess.run(['adb',*args],check=check,text=True,capture_output=True).stdout
def hierarchy():
    adb('shell','uiautomator','dump','/sdcard/window.xml',check=False)
    raw=adb('shell','cat','/sdcard/window.xml',check=False)
    try:return ET.fromstring(raw[raw.index('<?xml'):])
    except (ValueError,ET.ParseError):return None
def find(label,seconds=40):
    end=time.monotonic()+seconds;last=''
    while time.monotonic()<end:
        root=hierarchy();found=[]
        if root is not None:
            for n in root.iter('node'):
                text=(n.get('text','')+' '+n.get('content-desc','')).strip();m=re.fullmatch(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]',n.get('bounds',''))
                if m:
                    x1,y1,x2,y2=map(int,m.groups())
                    if x2>x1 and y2>y1:
                        last+=text[:35]+' / '
                        if label.casefold() in text.casefold():found.append(((x2-x1)*(y2-y1),(x1,y1,x2,y2),text))
            if found:return min(found,key=lambda x:x[0])
        time.sleep(1)
    raise RuntimeError('Could not find '+label+'; UI: '+last[-900:])
def tap(label):
    _,(x1,y1,x2,y2),text=find(label);print('::notice::Tap '+text[:70]+' '+str((x1,y1,x2,y2)))
    adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))
try:
    adb('install','-r','downloads/FAIZAN-TRUCK-preview.apk');adb('logcat','-c')
    adb('shell','am','start','-n',PACKAGE+'/.MainActivity')
    find('CREATE ACCOUNT',80);tap('CONTINUE PREVIEW AS GUEST');tap('Choose route');tap('START JOB');tap('Start or stop engine')
    _,(x1,y1,x2,y2),_=find('Accelerate');x=str((x1+x2)//2);y=str((y1+y2)//2)
    adb('shell','input','swipe',x,y,x,y,'1800');find('ENGINE ON');tap('Exit drive')
    logs=adb('logcat','-d','-s','AndroidRuntime:E',check=False)
    if 'FATAL EXCEPTION' in logs and PACKAGE in logs:raise RuntimeError('Android fatal exception '+logs[-1200:])
    print('PASS: installed, opened account gate, continued as guest, selected route and drove test prototype.')
except Exception as exc:
    print('::error::Android smoke test failed: '+str(exc));sys.exit(1)
