"""
Opens a page in Safari's engine, which lays some things out differently from Chrome's, and takes pictures of it.

  safari.py <address> <wide> <tall> <steps.json>

The steps are a list, done in order: {"wait": "something true"}, {"js": "something to run"}, {"log": "something to print"},
{"sleep": 500} and {"shot": "name"}, which saves name.png beside the steps.

Needs: apt-get install gir1.2-webkit2-4.1 python3-gi-cairo xvfb, a screen (Xvfb :99 -screen 0 1400x1400x24 and DISPLAY=:99), and
the system's own python (/usr/bin/python3.12). For what an older iPhone does, unpack libwebkit2gtk-4.1-0 and its friends at 2.44.0
(Safari 17.4) with dpkg -x, and run this with them on LD_LIBRARY_PATH and GI_TYPELIB_PATH and their webkit2gtk-4.1 folder mounted
over the system's.
"""
import sys, json, gi, os
gi.require_version('Gtk','3.0'); gi.require_version('WebKit2','4.1')
from gi.repository import Gtk, WebKit2, GLib, Gdk
url, w, h, steps = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), json.load(open(sys.argv[4]))
here = os.path.dirname(os.path.abspath(sys.argv[4]))
ctx = WebKit2.WebContext.new_ephemeral()
view = WebKit2.WebView.new_with_context(ctx)
s = view.get_settings()
s.set_enable_webgl(True); s.set_enable_write_console_messages_to_stdout(True); s.set_enable_developer_extras(False)
s.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.ALWAYS)
s.set_user_agent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1')
win = Gtk.OffscreenWindow() if os.environ.get('OFF') else Gtk.Window()
win.set_decorated(False) if hasattr(win,'set_decorated') else None
win.set_default_size(w,h); view.set_size_request(w,h); win.add(view); win.show_all()
def value(res):
    try: return view.evaluate_javascript_finish(res).to_string()
    except Exception as e: return 'ERR '+str(e)
i = [0]
def nxt():
    if i[0] >= len(steps): Gtk.main_quit(); return False
    st = steps[i[0]]; i[0] += 1
    if 'sleep' in st: GLib.timeout_add(st['sleep'], nxt)
    elif 'js' in st or 'log' in st:
        src = st.get('js') or st['log']
        def cb(v,res,_=None):
            out = value(res)
            if 'log' in st or out.startswith('ERR'): print(out, flush=True)
            nxt()
        view.evaluate_javascript(src if 'js' in st else '(()=>{const v=('+src+');return typeof v==="string"?v:JSON.stringify(v)})()', -1, None, None, None, cb)
    elif 'wait' in st:
        tries=[0]
        def poll():
            def cb(v,res,_=None):
                out=value(res)
                if out=='true': nxt()
                elif tries[0]>st.get('most',240): print('gave up waiting for', st['wait'], flush=True); nxt()
                else: tries[0]+=1; GLib.timeout_add(250, poll)
            view.evaluate_javascript('!!('+st['wait']+')', -1, None, None, None, cb); return False
        poll()
    elif 'shot' in st:
        def cb(v,res,_=None):
            try: v.get_snapshot_finish(res).write_to_png(f"{here}/{st['shot']}.png")
            except Exception as e: print('shot', e, flush=True)
            nxt()
        view.get_snapshot(WebKit2.SnapshotRegion.VISIBLE, WebKit2.SnapshotOptions.NONE, None, cb)
    return False
view.connect('load-changed', lambda v,e: GLib.timeout_add(300,nxt) if e==WebKit2.LoadEvent.FINISHED and i[0]==0 else None)
view.connect('load-failed', lambda v,e,u,err: print('load failed',err.message))
view.load_uri(url); GLib.timeout_add(int(os.environ.get('MOST','100000')), lambda: (print('out of time at step',i[0]),Gtk.main_quit()))
Gtk.main()
