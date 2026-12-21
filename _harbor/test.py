import sqlite3, unittest
from pathlib import Path

class Harbor(unittest.TestCase):
    def test_limits(self):
        db = sqlite3.connect(':memory:')
        db.executescript(Path(__file__).with_name('schema.sql').read_text())
        def feed(i, visitor='a', day='2026-01-01', t=None):
            return db.execute("INSERT OR IGNORE INTO feed VALUES (?,?,?,?,?)",
                              (str(i), visitor, 'net', day, i*3 if t is None else t)).rowcount
        self.assertEqual(feed(1), 1)
        db.executescript(Path(__file__).with_name('schema.sql').read_text())
        self.assertEqual(db.execute('SELECT total FROM port').fetchall(), [(1,)])
        self.assertEqual(feed(1), 0)
        self.assertEqual(feed(2,t=4), 0)
        self.assertEqual(sum(feed(i) for i in range(2,14)), 9)
        self.assertEqual(feed(14,'b'), 1)
        self.assertEqual(feed(15,day='2026-01-02'), 1)
        self.assertEqual(db.execute('SELECT total FROM port').fetchone(), (12,))
        self.assertEqual(db.execute('SELECT * FROM milestones WHERE level=10').fetchall(), [(10,'2026-01-01')])
        for i in range(16,24):
            self.assertEqual(feed(i,day='2026-01-02'), 1)
        self.assertEqual(db.execute('SELECT count(*) FROM feed').fetchone(), (9,))
        self.assertEqual(db.execute('SELECT level FROM milestones').fetchall(), [(10,)])
        for i in range(24,1504):
            self.assertEqual(feed(i,str(i//10),day='2026-01-02'),1)
        self.assertEqual(db.execute('SELECT level FROM milestones ORDER BY level').fetchall(),
                         [(10,), (50,), (100,), (300,), (1500,)])

if __name__ == '__main__':
    unittest.main()
