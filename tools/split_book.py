"""Split the book PDF into chapter text files with book-page markers (needed only for new content work
and for copycheck.py). The book text is copyrighted: never commit content/src/.
Usage: python3 split_book.py /path/to/Cognitive_Behavioral_Therapy_Made_Simple.pdf
Writes content/src/ch01.txt ... ch11.txt beside this script (ch11 = Conclusion). Book page = PDF page - 14."""
import subprocess, sys, os
here = os.path.dirname(os.path.abspath(__file__)); os.makedirs(here + '/content/src', exist_ok=True)
subprocess.run(['pdftotext', '-layout', sys.argv[1], here + '/book.txt'], check=True)
pages = open(here + '/book.txt', encoding='utf-8', errors='replace').read().split('\f')
starts = {'ch01': 16, 'ch02': 32, 'ch03': 46, 'ch04': 66, 'ch05': 84, 'ch06': 100, 'ch07': 118, 'ch08': 134, 'ch09': 156, 'ch10': 172, 'ch11': 195, 'end': 202}
keys = list(starts)
for a, b in zip(keys, keys[1:]):
    open('%s/content/src/%s.txt' % (here, a), 'w', encoding='utf-8').write(''.join('\n\n=== BOOK PAGE %d ===\n' % (p - 14) + pages[p - 1] for p in range(starts[a], starts[b])))
    print(a)
os.remove(here + '/book.txt')
