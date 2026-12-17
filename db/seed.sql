INSERT INTO publishers (name)
VALUES
    ('Ace Books'),            -- 1
    ('Bantam Books'),         -- 2
    ('Orbit Books'),          -- 3
    ('Pocket Books'),         -- 4
    ('Ballantine Books'),     -- 5
    ('Del Rey'),              -- 6
    ('New American Library'), -- 7
    ('Harper Perennial'),     -- 8
    ('Simon & Schuster'),     -- 9
    ('Anchor Books'),         -- 10
    ('Broadway Books'),       -- 11
    ('Tor Books');            -- 12

INSERT INTO authors (name)
VALUES
    ('Frank Herbert'),     -- 1
    ('Isaac Asimov'),      -- 2
    ('Dan Simmons'),       -- 3
    ('James S. A. Corey'), -- 4
    ('Larry Niven'),       -- 5
    ('Jerry Pournelle'),   -- 6
    ('William Gibson'),    -- 7
    ('Neal Stephenson'),   -- 8
    ('Philip K. Dick'),    -- 9
    ('Richard K. Morgan'), -- 10
    ('George Orwell'),     -- 11
    ('Aldous Huxley'),     -- 12
    ('Ray Bradbury'),      -- 13
    ('Margaret Atwood'),   -- 14
    ('Andy Weir'),         -- 15
    ('Cixin Liu'),         -- 16
    ('Arthur C. Clarke'),  -- 17
    ('Mary Shelley');      -- 18

INSERT INTO genres (name)
VALUES
    ('Space opera'),    -- 1
    ('Cyberpunk'),      -- 2
    ('Dystopian'),      -- 3
    ('Hard sci-fi'),    -- 4
    ('Classic sci-fi'); -- 5

INSERT INTO books (title, isbn, year_published, price, stock, publisher_id)
VALUES
    ('Dune',                                    '9780441013593', 1965, 12.99, 8,  1),  -- 1
    ('Foundation',                              '9780553293357', 1951,  9.99, 5,  2),  -- 2
    ('Hyperion',                                '9780553283686', 1989, 10.99, 3,  2),  -- 3
    ('Leviathan Wakes',                         '9780316129084', 2011, 17.99, 6,  3),  -- 4
    ('The Mote in God''s Eye',                  '9780671741921', 1974,  9.99, 2,  4),  -- 5
    ('Neuromancer',                             '9780441569595', 1984, 10.99, 4,  1),  -- 6
    ('Snow Crash',                              '9780553380958', 1992, 18.00, 3,  2),  -- 7
    ('Do Androids Dream of Electric Sheep?',    '9780345404473', 1968, 16.99, 5,  5),  -- 8
    ('Altered Carbon',                          '9780345457684', 2002, 17.00, 0,  6),  -- 9  (out of stock)
    ('1984',                                    '9780451524935', 1949,  9.99, 10, 7),  -- 10
    ('Brave New World',                         '9780060850524', 1932, 15.99, 7,  8),  -- 11
    ('Fahrenheit 451',                          '9781451673319', 1953, 15.99, 6,  9),  -- 12
    ('The Handmaid''s Tale',                    '9780385490818', 1985, 16.00, 4,  10), -- 13
    ('The Martian',                             '9780553418026', 2011, 17.00, 9,  11), -- 14
    ('Project Hail Mary',                       '9780593135204', 2021, 28.99, 5,  5),  -- 15
    ('The Three-Body Problem',                  '9780765382030', 2008, 18.99, 4,  12), -- 16
    ('Rendezvous with Rama',                    '9780553287899', 1973,  9.99, 2,  2),  -- 17
    ('Frankenstein',                            NULL,            1818, 2500.00, 1, NULL); -- 18 (antique copy: no ISBN, no publisher)

INSERT INTO book_authors (book_id, author_id)
VALUES
    (1, 1), (2, 2), (3, 3), (4, 4),
    (5, 5), (5, 6),             -- The Mote in God's Eye: two authors
    (6, 7), (7, 8), (8, 9), (9, 10), (10, 11), (11, 12), (12, 13), (13, 14),
    (14, 15), (15, 15),         -- Andy Weir: two books
    (16, 16), (17, 17), (18, 18);

INSERT INTO book_genres (book_id, genre_id)
VALUES
    (1, 1),
    (2, 1), (2, 5),
    (3, 1),
    (4, 1), (4, 4),
    (5, 1),
    (6, 2),
    (7, 2),
    (8, 2), (8, 3),
    (9, 2),
    (10, 3), (10, 5),
    (11, 3), (11, 5),
    (12, 3),
    (13, 3),
    (14, 4),
    (15, 4),
    (16, 4),
    (17, 4), (17, 5),
    (18, 5);
