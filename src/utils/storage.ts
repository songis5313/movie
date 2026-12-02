import type { EmotionTag, UserMovieRecord } from '../types/movie';

const STORAGE_KEY = 'cineslide_collection_v1';

export interface StorageResult<T> {
  data: T;
  error: string | null;
}

export function loadCollection(): StorageResult<UserMovieRecord[]> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { data: [], error: null };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { data: [], error: '저장된 데이터 형식이 올바르지 않아 초기화했습니다.' };
    }
    // 영화 고유 ID(movieId) 기준으로 중복 제거
    const dedupedMap = new Map<number, UserMovieRecord>();
    for (const item of parsed) {
      if (item && typeof item.movieId === 'number') {
        dedupedMap.set(item.movieId, item as UserMovieRecord);
      }
    }
    return { data: Array.from(dedupedMap.values()), error: null };
  } catch {
    return {
      data: [],
      error: '브라우저 저장소(localStorage)를 불러오는 중 오류가 발생했습니다.',
    };
  }
}

export function persistCollection(records: UserMovieRecord[]): string | null {
  try {
    // 저장 전 movieId 기준 중복 방지
    const map = new Map<number, UserMovieRecord>();
    for (const rec of records) {
      map.set(rec.movieId, rec);
    }
    const uniqueRecords = Array.from(map.values());
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(uniqueRecords));
    return null;
  } catch {
    return '기록을 저장하는 중 오류가 발생했습니다. 브라우저 저장 공간을 확인해주세요.';
  }
}

export function upsertMovieRecord(
  current: UserMovieRecord[],
  record: UserMovieRecord
): { next: UserMovieRecord[]; error: string | null } {
  const existingIndex = current.findIndex((item) => item.movieId === record.movieId);
  const next = [...current];
  if (existingIndex >= 0) {
    next[existingIndex] = {
      ...record,
      createdAt: current[existingIndex].createdAt,
      updatedAt: new Date().toISOString(),
    };
  } else {
    next.unshift(record);
  }
  const error = persistCollection(next);
  return { next, error };
}

export function removeMovieRecord(
  current: UserMovieRecord[],
  movieId: number
): { next: UserMovieRecord[]; error: string | null } {
  const next = current.filter((item) => item.movieId !== movieId);
  const error = persistCollection(next);
  return { next, error };
}

/**
 * MY RANKING 정렬 규칙:
 * 1. 아직 평가하지 않은 영화(status !== 'watched' 또는 personalRating === null)는 제외
 * 2. 개인 평점(personalRating) 높은 순
 * 3. 동일 점수 시 재관람 점수(rewatchScore) 높은 순
 * 4. 그 다음에는 최근에 평가한 영화(updatedAt) 우선
 */
export function getRankedMovies(
  records: UserMovieRecord[],
  emotionFilter?: EmotionTag | 'ALL'
): UserMovieRecord[] {
  return records
    .filter((rec) => {
      if (rec.status !== 'watched' || rec.personalRating === null) {
        return false;
      }
      if (emotionFilter && emotionFilter !== 'ALL') {
        return rec.emotionTags.includes(emotionFilter);
      }
      return true;
    })
    .sort((a, b) => {
      const ratingDiff = (b.personalRating ?? 0) - (a.personalRating ?? 0);
      if (ratingDiff !== 0) return ratingDiff;

      const rewatchDiff = (b.rewatchScore ?? 0) - (a.rewatchScore ?? 0);
      if (rewatchDiff !== 0) return rewatchDiff;

      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
}
