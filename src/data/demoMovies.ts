import type { Genre, Movie, MovieDetail } from '../types/movie';

export const DEMO_GENRES: Genre[] = [
  { id: 18, name: '드라마' },
  { id: 878, name: 'SF' },
  { id: 53, name: '스릴러' },
  { id: 10749, name: '로맨스' },
  { id: 35, name: '코미디' },
  { id: 16, name: '애니메이션' },
  { id: 28, name: '액션' },
  { id: 9648, name: '미스터리' },
];

export const DEMO_MOVIES: Movie[] = [
  {
    id: 157336,
    title: '인터스텔라',
    original_title: 'Interstellar',
    overview:
      '세계 각국의 정부와 경제가 완전히 붕괴된 미래가 다가온다. 지난 20세기에 범한 잘못이 전 세계적인 식량 부족을 불러왔고, NASA도 해체되었다. 이때 시공간에 불가사의한 틈이 열리고, 남은 자들에게는 이 곳을 탐험해 인류를 구해야 하는 임무가 지워진다.',
    poster_path: null,
    backdrop_path: null,
    release_date: '2014-11-06',
    vote_average: 8.4,
    popularity: 185.2,
    genre_ids: [18, 878],
    isDemo: true,
  },
  {
    id: 496243,
    title: '기생충',
    original_title: '기생충',
    overview:
      '전원백수로 살 길 막막하지만 사이는 좋은 기택 가족. 장남 기우에게 명문대생 친구가 연결시켜 준 고액 과외 자리는 모처럼 싹튼 고정수입의 희망이다. 온 가족의 도움과 기대 속에 박사장 집으로 향하는 기우. 그러나 두 가족의 만남 뒤엔 걷잡을 수 없는 사건이 기다리고 있었다.',
    poster_path: null,
    backdrop_path: null,
    release_date: '2019-05-30',
    vote_average: 8.5,
    popularity: 162.8,
    genre_ids: [35, 53, 18],
    isDemo: true,
  },
  {
    id: 313369,
    title: '라라랜드',
    original_title: 'La La Land',
    overview:
      '꿈을 꾸는 사람들을 위한 별들의 도시 라라랜드. 재즈 피아니스트 세바스찬과 배우 지망생 미아, 인생에서 가장 빛나는 순간 만난 두 사람은 미완성인 서로의 무대를 만들어가기 시작한다.',
    poster_path: null,
    backdrop_path: null,
    release_date: '2016-12-07',
    vote_average: 7.9,
    popularity: 140.4,
    genre_ids: [35, 18, 10749],
    isDemo: true,
  },
  {
    id: 129,
    title: '센과 치히로의 행방불명',
    original_title: '千と千尋の神隠し',
    overview:
      '이사 가던 날, 수상한 터널을 지나자 인간에게는 금지된 신들의 세계로 오게 된 치히로. 신들의 음식을 먹은 치히로의 부모님은 돼지로 변해버리고, 치히로는 원래의 세계로 돌아가기 위해 유바바의 온천장에서 일을 시작한다.',
    poster_path: null,
    backdrop_path: null,
    release_date: '2002-06-28',
    vote_average: 8.5,
    popularity: 132.1,
    genre_ids: [16, 18],
    isDemo: true,
  },
  {
    id: 244786,
    title: '위플래쉬',
    original_title: 'Whiplash',
    overview:
      '최고의 드러머를 꿈꾸는 음대 신입생 앤드류는 폭군 같은 플레처 교수의 밴드에 들어가게 된다. 극한의 압박 속에서 앤드류는 광기 어린 집착으로 드럼에 매달리기 시작한다.',
    poster_path: null,
    backdrop_path: null,
    release_date: '2015-03-12',
    vote_average: 8.4,
    popularity: 128.5,
    genre_ids: [18],
    isDemo: true,
  },
  {
    id: 372058,
    title: '너의 이름은.',
    original_title: '君の名は。',
    overview:
      '아직 만난 적 없는 너를, 찾고 있어. 도쿄에 사는 소년 타키와 시골에 사는 소녀 미츠하는 서로의 몸이 뒤바뀌는 기이한 꿈을 꾸기 시작한다.',
    poster_path: null,
    backdrop_path: null,
    release_date: '2017-01-04',
    vote_average: 8.5,
    popularity: 120.9,
    genre_ids: [16, 10749, 18],
    isDemo: true,
  },
  {
    id: 155,
    title: '다크 나이트',
    original_title: 'The Dark Knight',
    overview:
      '정의로운 지방 검사 하비 덴트, 고든 반장과 함께 범죄 소탕 작전을 펼치며 고담시를 지켜나가는 배트맨. 하지만 최악의 악당 조커가 등장하면서 도시는 혼돈에 빠진다.',
    poster_path: null,
    backdrop_path: null,
    release_date: '2008-08-06',
    vote_average: 8.5,
    popularity: 150.7,
    genre_ids: [18, 28, 53],
    isDemo: true,
  },
  {
    id: 666277,
    title: '패스트 라이브즈',
    original_title: 'Past Lives',
    overview:
      '서울에서 어린 시절을 보낸 나영과 해성. 24년 후 뉴욕에서 다시 만난 두 사람은 지나온 시간과 인연의 의미를 되돌아본다.',
    poster_path: null,
    backdrop_path: null,
    release_date: '2024-03-06',
    vote_average: 7.8,
    popularity: 98.4,
    genre_ids: [18, 10749],
    isDemo: true,
  },
];

export function getDemoMovieDetail(movieId: number): MovieDetail | null {
  const found = DEMO_MOVIES.find((m) => m.id === movieId);
  if (!found) return null;
  const genres = found.genre_ids
    .map((gid) => DEMO_GENRES.find((g) => g.id === gid))
    .filter((g): g is Genre => Boolean(g));
  return {
    ...found,
    genres,
    runtime: 132,
    tagline: '예시 데이터로 제공되는 영화 정보입니다.',
  };
}
