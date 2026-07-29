// 교사용 지도 데이터 — packs.ts와 완전히 분리된 별도 파일이다.
// packs.ts는 "index.html에서 자동 생성" 주석이 있는 파일이라, 그 안에 교사용 데이터를
// 함께 넣으면 나중에 재생성될 때 유실될 위험이 있다. 그래서 packs.ts와 그 타입은 전혀
// 건드리지 않고, pack.id + page.id 문자열 조합으로만 연결한다.
//
// P4 1차 범위: 20개 수업 중 moon-surface-v1 / shape-basic-v1 / emotion-cards-v1
// 3개 수업에만 실제 데이터를 채웠다. 나머지 17개 수업은 이 파일에 항목이 없으므로
// getTeacherGuide()가 undefined를 반환하고, InfoPanel은 기존과 동일하게 "아직 제공되지
// 않음" 안내를 보여준다.
import { packs } from './packs';

export type TeacherCheckQuestion = {
  // 확인 질문
  question: string;
  // 정답 하나가 아니라, 다음 단계로 넘어가도 좋다고 볼 수 있는 관찰 가능한 반응 기준.
  // (예: "학생이 ~을 손으로 가리키거나 말로 설명할 수 있다")
  observationCriteria: string;
};

export type TeacherGuide = {
  // 교사가 이 단계에서 무엇을 강조하거나 어떻게 유도할지(alt/audio 문장의 단순 재인용이 아님)
  explain?: string;
  // 학생이 손끝으로 실제 찾아야 할 핵심 지점/비교 요소
  tactileFocus?: string[];
  // 확인 질문 + 관찰 기준 쌍(보통 1~2개)
  checkQuestions?: TeacherCheckQuestion[];
  // 지도 시 주의할 점 — 근거가 있을 때만, 없으면 생략
  caution?: string[];
};

// packId -> pageId -> TeacherGuide
type TeacherGuideMap = Record<string, Record<string, TeacherGuide>>;

export const teacherGuides: TeacherGuideMap = {
  'moon-surface-v1': {
    p1: {
      explain:
        '이 지도 전체의 표기 규칙(선=경계, 채움=목표·밝은 지점)을 먼저 짚어준 뒤, 달 전체 윤곽 안에서 착륙 지점이 어디 있는지 손끝으로 훑어보게 합니다.',
      tactileFocus: ['달 전체를 둘러싼 큰 원 윤곽선', '오른쪽 아래의 채워진 착륙 지점'],
      checkQuestions: [
        {
          question: '달 전체를 둘러싼 경계선과 채워져 있는 착륙 지점을 각각 손으로 짚을 수 있나요?',
          observationCriteria: '학생이 원 둘레(선)와 채워진 지점(면)을 서로 다른 촉감으로 구분해 각각 가리킬 수 있다.',
        },
      ],
      caution: ['이 수업의 첫 단계이자 표기 규칙을 처음 적용하는 단계이므로, 선과 채움의 촉감 차이를 충분히 비교할 시간을 주세요.'],
    },
    p2: {
      explain: '두 크레이터 사이에 착륙 지점이 있다는 상대적 위치 관계를 강조해서 짚어줍니다.',
      tactileFocus: ['왼쪽 크레이터 윤곽', '오른쪽 크레이터 윤곽', '가운데 아래 채워진 착륙 지점'],
      checkQuestions: [
        {
          question: '착륙 지점이 두 크레이터 중 어느 쪽에 더 가까운가요, 아니면 가운데인가요?',
          observationCriteria: '학생이 두 크레이터의 위치를 비교하며 착륙 지점의 상대적 위치를 손으로 가리키거나 말로 설명할 수 있다.',
        },
      ],
    },
    p3: {
      explain: "채워진 원은 '바다'(평평한 지역), 윤곽선 원은 '충돌구'(크레이터 경계)라는 용어와 표기를 짝지어 설명합니다.",
      tactileFocus: ['왼쪽의 채워진 원(바다)', '오른쪽의 윤곽선 원(충돌구)'],
      checkQuestions: [
        {
          question: "어느 쪽이 '바다'이고 어느 쪽이 '충돌구'인지 표기 차이로 구분할 수 있나요?",
          observationCriteria: "학생이 채워진 원을 '바다', 테두리만 있는 원을 '충돌구'라고 표기 차이에 근거해 구분해 말할 수 있다.",
        },
      ],
      caution: ['이 단계에서 표기와 용어를 헷갈리면, 1단계의 표기 규칙으로 돌아가 다시 확인하세요.'],
    },
    p4: {
      explain: "세 원의 '채워진 넓이 변화'에 집중해 초승달 → 반달 → 보름달 순서를 짚어줍니다.",
      tactileFocus: ['왼쪽 원(초승달, 좁게 채움)', '가운데 원(반달, 절반 채움)', '오른쪽 원(보름달, 넓게 채움)'],
      checkQuestions: [
        {
          question: '세 원 중 채워진 부분이 가장 넓은 것과 가장 좁은 것을 찾을 수 있나요?',
          observationCriteria: '학생이 채워진 넓이를 비교해 가장 좁은 원(초승달)과 가장 넓은 원(보름달)을 손으로 짚을 수 있다.',
        },
      ],
    },
    p5: {
      explain: '지금까지 배운 세 가지 표기(바다=채움, 충돌구=윤곽, 착륙 지점=작은 채움점)를 하나의 지도 안에서 순서대로 찾아보게 합니다.',
      tactileFocus: ['왼쪽 위 채워진 바다 지역', '오른쪽 아래 윤곽선 충돌구', '가운데 아래 작게 채워진 착륙 지점'],
      checkQuestions: [
        {
          question: '바다, 충돌구, 착륙 지점을 순서대로 손끝으로 짚을 수 있나요?',
          observationCriteria: '학생이 안내된 순서(바다 → 충돌구 → 착륙 지점)대로 세 지점을 헷갈리지 않고 짚을 수 있다.',
        },
        {
          question: '이 지도 안에서 세 가지 표기를 서로 구분할 수 있나요?',
          observationCriteria: '학생이 넓은 채움·작은 채움점·윤곽선을 각각 다른 대상으로 구분해 설명할 수 있다.',
        },
      ],
      caution: ['5단계 중 종합 확인 단계입니다. 학생이 어려워하면 1단계(표기 규칙)나 3단계(용어)로 돌아가 복습한 뒤 다시 시도하세요.'],
    },
  },
  'shape-basic-v1': {
    p1: {
      explain: "이 수업 전체에서 반복되는 '왼쪽=윤곽선, 오른쪽=채움' 배치 규칙을 첫 페이지에서 명확히 짚어줍니다.",
      tactileFocus: ['왼쪽 삼각형의 윤곽선(테두리만 만져지는 느낌)', '오른쪽 삼각형의 채워진 면(안쪽 전체가 만져지는 느낌)'],
      checkQuestions: [
        {
          question: "왼쪽과 오른쪽 삼각형 중 어느 쪽이 '채워진' 것인가요?",
          observationCriteria: '학생이 두 삼각형을 만져보고 안쪽이 꽉 찬 쪽과 테두리만 있는 쪽을 구분해 가리킬 수 있다.',
        },
      ],
      caution: ['이 수업의 첫 단계이므로 윤곽선과 채움의 촉감 차이를 급하게 넘어가지 말고 충분히 비교할 시간을 주세요.'],
    },
    p2: {
      explain: "삼각형에 이어 사각형에서도 같은 '왼쪽=윤곽/오른쪽=채움' 규칙이 반복된다는 점을 확인시켜, 규칙이 도형과 무관하게 일관됨을 짚어줍니다.",
      tactileFocus: ['왼쪽 사각형 윤곽선', '오른쪽 사각형 채움'],
      checkQuestions: [
        {
          question: '삼각형에서 본 규칙(왼쪽=윤곽, 오른쪽=채움)이 사각형에서도 똑같이 적용되나요?',
          observationCriteria: '학생이 이전 단계(삼각형)와 비교해 같은 규칙이 반복된다는 것을 말이나 손동작으로 확인할 수 있다.',
        },
      ],
    },
    p3: {
      explain: '지금까지는 왼쪽/오른쪽 비교였지만, 이 단계는 하나의 그림 안에 두 표기가 겹쳐 있는 경우입니다 — 큰 채움 위에 작은 윤곽선이 있다는 점을 먼저 짚어주세요.',
      tactileFocus: ['배경의 채워진 사각형 전체', '그 안에 겹쳐진 작은 원의 윤곽선'],
      checkQuestions: [
        {
          question: '큰 채워진 사각형과 그 안의 작은 윤곽선 원을 구분해 찾을 수 있나요?',
          observationCriteria: '학생이 배경(채움)과 그 위에 겹친 작은 도형(윤곽선)을 서로 다른 층으로 인식해 각각 가리킬 수 있다.',
        },
      ],
      caution: ['이전 단계보다 표기가 겹쳐 있어 혼동하기 쉬우므로, 필요하면 배경과 겹친 도형을 손으로 번갈아 짚어보게 하세요.'],
    },
    p4: {
      explain: '삼각형·사각형과 달리 원은 꼭짓점이 없어 윤곽선을 따라가기가 상대적으로 더 어려울 수 있다는 점을 염두에 두고 안내합니다.',
      tactileFocus: ['왼쪽 원의 둥근 윤곽선', '오른쪽 원의 채워진 면'],
      checkQuestions: [
        {
          question: '꼭짓점이 없는 원에서도 왼쪽=윤곽/오른쪽=채움 규칙을 구분할 수 있나요?',
          observationCriteria: '학생이 삼각형·사각형과 달리 꼭짓점 단서 없이도 윤곽선과 채움의 촉감 차이만으로 구분할 수 있다.',
        },
      ],
    },
    p5: {
      explain: '지금까지 익힌 왼쪽/오른쪽 규칙이 없는 2x2 배치에서, 표기(윤곽/채움) 자체만으로 구분할 수 있는지 확인하는 종합 단계입니다.',
      tactileFocus: ['왼쪽 위 채운 삼각형', '오른쪽 위 윤곽 삼각형', '왼쪽 아래 윤곽 원', '오른쪽 아래 채운 원'],
      checkQuestions: [
        {
          question: '네 도형 중 채워진 것과 윤곽선인 것을 모두 구분할 수 있나요?',
          observationCriteria: '학생이 위치 규칙(왼쪽/오른쪽) 없이도 촉감만으로 채움과 윤곽선 도형을 각각 두 개씩 구분할 수 있다.',
        },
      ],
      caution: ['이 수업은 다른 수업들의 표기 규칙을 이해하는 기초가 되므로, 이 단계를 어려워하면 다음 수업으로 넘어가기 전에 처음부터 다시 확인하는 것을 권장합니다.'],
    },
  },
  'emotion-cards-v1': {
    p1: {
      explain: "표정 판별의 핵심은 입 모양이라는 점을 짚어주고, '위로 둥글게 올라간 입 = 웃음'이라는 첫 번째 대응 관계를 소개합니다.",
      tactileFocus: ['얼굴 윤곽 안의 눈 두 개(위치 확인용)', '위로 둥글게 올라간 입 모양'],
      checkQuestions: [
        {
          question: '이 입 모양이 위로 올라가 있나요, 아래로 처져 있나요?',
          observationCriteria: "학생이 입 모양의 방향(위로 올라감)을 손으로 따라가며 확인하고 '웃음'과 연결해 말할 수 있다.",
        },
      ],
    },
    p2: {
      explain: "웃음(위로 올라간 입)과 반대로 슬픔은 '아래로 처진 입'이라는 대비를 강조합니다.",
      tactileFocus: ['아래로 처진 입 모양'],
      checkQuestions: [
        {
          question: '이전 단계(웃음)의 입 모양과 비교했을 때 방향이 어떻게 다른가요?',
          observationCriteria: '학생이 이전 단계와 비교해 입꼬리 방향이 반대로 바뀌었다는 것을 손으로 비교하며 설명할 수 있다.',
        },
      ],
    },
    p3: {
      explain: "일자 입은 위로도 아래로도 굽지 않은 중립 상태임을 짚어주고, 안내 음성의 '입 모양이 바뀌면 표정도 바뀐다'는 원리를 학생이 스스로 정리해보게 합니다.",
      tactileFocus: ['곧게 뻗은 일자 입 모양(굽은 방향이 없는 상태)'],
      checkQuestions: [
        {
          question: '이 입은 웃음이나 슬픔의 입 모양과 비교했을 때 어떤 점이 다른가요?',
          observationCriteria: '학생이 일자 입에는 위/아래로 굽은 방향이 없다는 점을 이전 두 단계와 비교해 설명할 수 있다.',
        },
      ],
    },
    p4: {
      explain: "지금까지는 입꼬리의 위/아래 방향으로 표정을 구분했지만, 이 단계는 '동그랗게 오므린' 모양이라는 새로운 기준이 등장한다는 점을 짚어주세요.",
      tactileFocus: ['동그랗게 오므려진 입 모양(위/아래 방향이 아니라 둥근 정도로 구분)'],
      checkQuestions: [
        {
          question: '이 입 모양은 앞선 세 단계(웃음/슬픔/무표정)와 어떤 점에서 구분 기준이 다른가요?',
          observationCriteria: '학생이 이전 단계들은 입꼬리 방향으로, 이 단계는 입의 둥근 정도로 구분된다는 차이를 인식할 수 있다.',
        },
      ],
      caution: ['학생이 오므린 입 모양과 둥근 얼굴 윤곽 자체를 혼동할 수 있으므로, 얼굴 윤곽 전체와 입 모양 부분을 먼저 구분해서 짚어주세요.'],
    },
    p5: {
      explain: '네 가지 표정 중 웃음과 슬픔 두 가지만 남겨 대비를 통해 확인하는 종합 단계입니다.',
      tactileFocus: ['왼쪽 얼굴의 올라간 입꼬리', '오른쪽 얼굴의 내려간 입꼬리'],
      checkQuestions: [
        {
          question: '왼쪽과 오른쪽 중 어느 얼굴이 웃는 표정인가요?',
          observationCriteria: '학생이 입꼬리 방향(올라감/내려감)만으로 왼쪽은 웃음, 오른쪽은 슬픔으로 구분해 말할 수 있다.',
        },
      ],
    },
  },
};

export function getTeacherGuide(packId: string, pageId: string): TeacherGuide | undefined {
  return teacherGuides[packId]?.[pageId];
}

// 개발 환경 전용 ID 검증 — teacherGuides에 등록된 pack/page id가 실제 packs.ts 데이터에
// 존재하는지 확인한다. packs.ts나 그 타입은 바꾸지 않고, 문자열 오타로 데이터가 조용히
// 누락되는 것만 막기 위한 최소 점검이다. import.meta.env.DEV로 감싸 운영 빌드에는
// 포함되지 않고, 화면에는 아무것도 노출하지 않는다(console.warn만 사용).
if (import.meta.env.DEV) {
  const packIds = new Set(packs.map((pack) => pack.id));
  for (const packId of Object.keys(teacherGuides)) {
    if (!packIds.has(packId)) {
      console.warn(`[teacherGuides] "${packId}"는 packs.ts에 존재하지 않는 pack id입니다.`);
      continue;
    }
    const pack = packs.find((candidate) => candidate.id === packId)!;
    const pageIds = new Set(pack.pages.map((page) => page.id));
    for (const pageId of Object.keys(teacherGuides[packId])) {
      if (!pageIds.has(pageId)) {
        console.warn(`[teacherGuides] "${packId}"의 "${pageId}" page id가 packs.ts에 없습니다.`);
      }
    }
  }
}
