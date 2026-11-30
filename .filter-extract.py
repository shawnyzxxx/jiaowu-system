import re, io
src = io.open('worker/index.ts', encoding='utf-8').read()
m = re.search(r"sk-[A-Za-z0-9_-]{8,}", src)
if not m:
    print('NO_KEY_FOUND')
    raise SystemExit(1)
key = m.group(0)
print('KEY_LENGTH', len(key))
print('KEY_PREFIX', key[:6])
print('KEY_SUFFIX', key[-4:])
out = io.open('/tmp/filter-replace.txt', 'w', encoding='utf-8')
out.write(key + '==>YOUR_DEEPSEEK_API_KEY_HERE')
out.close()
print('WROTE_REPLACE_FILE')
