export type LessonStep = {
  title: string;
  description: string;
};

// 현재 샘플로 노출 중인 학습 3단계 (실 데이터 연동 전 임시 콘텐츠)
export const steps: LessonStep[] = [
  { title: '오각형', description: '다섯 개의 변으로 이루어진 도형입니다.' },
  { title: '육각형', description: '여섯 개의 변으로 이루어진 도형입니다.' },
  { title: '팔각형', description: '여덟 개의 변으로 이루어진 도형입니다.' },
];

// 검색/샘플 전환에 쓰이는 레슨 목록 (카테고리 데이터가 없어 상위 카테고리는 '생활'로 고정 — 가정)
export const lessons: string[] = [
  '생활 사물 읽기',
  '기초 도형과 촉각 기호',
  '동물 실루엣 찾기',
  '달 표면 탐험',
];

export const footerGroups: string[][] = [
  ['Tactile Worlds', '소개', '문의하기'],
  ['Tactile Image Bank', '둘러보기', '요청 게시판', '활동 피드', '가격'],
  ['Dot Games', '게임 둘러보기', '게임 만들기'],
  ['Dot Library', '도서', '자료 변환', '내 서재', '구독 안내'],
  ['Dot Maps', '둘러보기', '경로 안내'],
  ['Tactile Lessons', '수업 둘러보기', '교사용 안내'],
];
