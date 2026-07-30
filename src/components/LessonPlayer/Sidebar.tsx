import { useState } from 'react';
import { Search, Map } from 'lucide-react';
import { packs } from '../../data';
import type { LessonPack } from '../../data';

type Props = {
  currentLesson: LessonPack;
  onSelectLesson: (lesson: LessonPack) => void;
  onSampleLesson: () => void;
  /** P7: true면(완료 화면) 네이티브 hidden으로 grid 공간·접근성 트리·Tab 순서에서
   *  함께 제외한다. 컴포넌트는 계속 마운트돼 있어 검색어 등 내부 상태는 유지된다. */
  hidden?: boolean;
};

// 원본에는 '검색' / '다른 샘플 보기' 버튼과 검색 결과 항목에 onClick이 전혀 연결되어 있지 않아
// 눌러도 반응하지 않는 '죽은 버튼'이었다. draftQuery(입력 중 값)와 appliedQuery(확정된 검색어)를
// 분리해 '검색' 버튼이 실제로 검색을 확정하는 동작을 하도록 만들었다.
export function Sidebar({ currentLesson, onSelectLesson, onSampleLesson, hidden }: Props) {
  const [draftQuery, setDraftQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');

  const visibleLessons = packs.filter((lesson) =>
    `${lesson.title} ${lesson.subject} ${lesson.grade}`.toLowerCase().includes(appliedQuery.toLowerCase()),
  );

  const handleSearch = () => setAppliedQuery(draftQuery);
  const handleSelect = (lesson: LessonPack) => {
    onSelectLesson(lesson);
    setDraftQuery('');
    setAppliedQuery('');
  };

  return (
    <aside className="sidebar" hidden={hidden}>
      {/* P7: input과 검색 버튼을 한 행으로 정렬(.search-row). 동작·문구는 변경하지 않음. */}
      <div className="search-row">
        <label className="search">
          {/* 접근성 수정: 라벨이 아이콘(SVG)과 input만 감싸고 있어 접근 가능한 이름이
              비어 있었다. placeholder는 포커스 시 사라지고 보조 기술마다 취급이 달라
              라벨 대체가 될 수 없어, 시각적으로 숨긴 실제 라벨 텍스트를 추가했다. */}
          <span className="sr-only">과목·주제 검색</span>
          <Search aria-hidden="true" />
          <input
            value={draftQuery}
            onChange={(e) => setDraftQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="과목·주제 검색 (예: 태양계)"
          />
        </label>
        <button className="search-button" onClick={handleSearch}>
          검색
        </button>
      </div>
      <button className="sample" onClick={onSampleLesson}>
        <Map />
        다른 샘플 보기
      </button>
      {/* 정보 중복 정리: 현재 수업 제목은 위 mode-bar에 이미 표시되고, 아래 목록에서도
          .current로 강조된다. 여기서 세 번째로 반복하지 않고 개수만 안내한다. */}
      <p className="lesson-count">전체 {packs.length}개 수업</p>
      {/* P7: 커스텀 아코디언 JS 없이 네이티브 details/summary로 전환 — 기본 닫힘,
          기본 marker 유지, focus-visible은 브라우저 기본 동작을 그대로 따른다. */}
      <details className="guide">
        <summary>수업 이용 방법</summary>
        <strong>하나의 학습 주제를 손끝과 귀로 탐색하며 개념과 구조를 이해해요.</strong>
        <ol>
          <li>과목·주제를 검색하거나 샘플 학습 보기로 시작</li>
          <li>주제에 맞는 수업을 둘러보며 핵심 개념 확인</li>
          <li>닷패드를 연결하면 촉각으로 확인</li>
        </ol>
      </details>
      <ul className="results">
          {visibleLessons.map((lesson) => (
            <li key={lesson.id}>
              <button className={lesson.id === currentLesson.id ? 'current' : undefined} onClick={() => handleSelect(lesson)}>
                <b>{lesson.title}</b>
                <span>{lesson.subject} · {lesson.pages.length}단계</span>
              </button>
            </li>
          ))}
          {visibleLessons.length === 0 && <li className="empty">검색 결과가 없습니다.</li>}
      </ul>
    </aside>
  );
}
