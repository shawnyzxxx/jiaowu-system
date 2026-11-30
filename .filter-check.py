import io, re
s = io.open('/tmp/filter-replace.txt', encoding='utf-8').read()
print('LINES', s.count(chr(10)) + 1)
print(re.sub(r'sk-[A-Za-z0-9_-]+', 'sk-[REDACTED]', s))
