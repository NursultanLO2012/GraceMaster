export interface FamousGame {
  id: string;
  titleRu: string;
  subtitleRu: string;
  playersRu: string;
  year: string;
  tagRu: string;
  pgn: string;
}

export const CURATED_GAMES: FamousGame[] = [
  {
    id: 'carlsen-karjakin-2016',
    titleRu: 'Жертва ферзя за корону',
    subtitleRu: 'Карлсен — Карякин · Тай-брейк ЧМ, Нью-Йорк',
    playersRu: 'Магнус Карлсен — Сергей Карякин',
    year: '2016',
    tagRu: '50.Qh6+!!',
    pgn: `[Event "WCC Tiebreak 2016"]
[Site "New York, NY USA"]
[Date "2016.11.30"]
[Round "1.4"]
[White "Carlsen, Magnus"]
[Black "Karjakin, Sergey"]
[Result "1-0"]
[ECO "B54"]
[WhiteElo "2895"]
[BlackElo "2811"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. f3 e5 6. Nb3 Be7 7. c4 a5 8. Be3 a4
9. Nc1 O-O 10. Nc3 Qa5 11. Qd2 Na6 12. Be2 Nc5 13. O-O Bd7 14. Rb1 Rfc8 15. b4 axb3
16. axb3 Qd8 17. Nd3 Ne6 18. Nb4 Bc6 19. Rfd1 h5 20. Bf1 h4 21. Qf2 Nd7 22. g3 Ra3
23. Bh3 Rca8 24. Nc2 R3a6 25. Nb4 Ra5 26. Nc2 b6 27. Rd2 Qc7 28. Rbd1 Bf8 29. gxh4 Nf4
30. Bxf4 exf4 31. Bxd7 Qxd7 32. Nb4 Ra3 33. Nxc6 Qxc6 34. Nb5 Rxb3 35. Nd4 Qxc4
36. Nxb3 Qxb3 37. Qe2 Be7 38. Kg2 Qe6 39. h5 Ra3 40. Rd3 Ra2 41. R3d2 Ra3 42. Rd3
Ra7 43. Rd5 Rc7 44. Qd2 Qf6 45. Rf5 Qh4 46. Rc1 Ra7 47. Qxf4 Ra2+ 48. Kh1 Qf2
49. Rc8+ Kh7 50. Qh6+ 1-0`,
  },
  {
    id: 'opera-game-1858',
    titleRu: 'Оперная партия Морфи',
    subtitleRu: 'Пол Морфи — Герцог Брауншвейгский · Париж',
    playersRu: 'Пол Морфи — Консультанты',
    year: '1858',
    tagRu: '16.Qb8+!!',
    pgn: `[Event "Paris Opera"]
[Site "Paris, France"]
[Date "1858.11.02"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  },
  {
    id: 'kasparov-topalov-1999',
    titleRu: 'Бессмертная партия Каспарова',
    subtitleRu: 'Гарри Каспаров — Веселин Топалов · Вейк-ан-Зее',
    playersRu: 'Гарри Каспаров — Веселин Топалов',
    year: '1999',
    tagRu: '24.Rxd4!!',
    pgn: `[Event "Hoogovens Group A"]
[Site "Wijk aan Zee, NED"]
[Date "1999.01.20"]
[White "Garry Kasparov"]
[Black "Veselin Topalov"]
[WhiteElo "2812"]
[BlackElo "2700"]
[Result "1-0"]

1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 c6 6. f3 b5 7. Nge2 Nbd7 8. Bh6 Bxh6 9. Qxh6 Bb7 10. a3 e5 11. O-O-O Qe7 12. Kb1 a6 13. Nc1 O-O-O 14. Nb3 exd4 15. Rxd4 c5 16. Rd1 Nb6 17. g3 Kb8 18. Na5 Ba8 19. Bh3 d5 20. Qf4+ Ka7 21. Rhe1 d4 22. Nd5 Nbxd5 23. exd5 Qd6 24. Rxd4 cxd4 25. Re7+ Kb6 26. Qxd4+ Kxa5 27. b4+ Ka4 28. Qc3 Qxd5 29. Ra7 Bb7 30. Rxb7 Qc4 31. Qxf6 Kxa3 32. Qxa6+ Kxb4 33. c3+ Kxc3 34. Qa1+ Kd2 35. Qb2+ Kd1 36. Bf1 Rd2 37. Rd7 Rxd7 38. Bxc4 bxc4 39. Qxh8 Rd3 40. Qa8 c3 41. Qa4+ Ke1 42. f4 f5 43. Kc1 Rd2 44. Qa7 1-0`,
  },
  {
    id: 'fischer-byrne-1956',
    titleRu: 'Партия века Бобби Фишера',
    subtitleRu: 'Дональд Бирн — Бобби Фишер · Нью-Йорк',
    playersRu: 'Дональд Бирн — Бобби Фишер',
    year: '1956',
    tagRu: '17...Be6!!',
    pgn: `[Event "Third Rosenwald Trophy"]
[Site "New York, USA"]
[Date "1956.10.17"]
[White "Donald Byrne"]
[Black "Robert James Fischer"]
[Result "0-1"]

1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6 Nxd1 26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3 Ne4 32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+ 38. Kd1 Bb3+ 39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1`,
  },
  {
    id: 'anderssen-immortal-1851',
    titleRu: 'Бессмертная партия Андерсена',
    subtitleRu: 'Адольф Андерсен — Лионель Кизерицкий · Лондон',
    playersRu: 'Адольф Андерсен — Лионель Кизерицкий',
    year: '1851',
    tagRu: '22.Qf6+!!',
    pgn: `[Event "Casual Game"]
[Site "London, England"]
[Date "1851.06.21"]
[White "Adolf Anderssen"]
[Black "Lionel Kieseritzky"]
[Result "1-0"]

1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0`,
  },
  {
    id: 'quick-blunder-demo',
    titleRu: 'Ловушка и быстрый разгром',
    subtitleRu: 'Итальянская партия — учебный разбор зевков',
    playersRu: 'Алексей — Дмитрий',
    year: '2026',
    tagRu: '9.Bxf7+!',
    pgn: `[Event "Учебный разбор"]
[Site "Гроссмейстер"]
[Date "2026.12.28"]
[White "Алексей"]
[Black "Дмитрий"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Nxe4 8. Bxb4 Nxb4 9. Bxf7+ Kxf7 10. Qb3+ d5 11. Ne5+ Kg8 12. Qxb4 Qd6 13. Qb3 Qb6 14. Qxd5+ Qe6 15. Qxe4 1-0`,
  },
];
