import { useState } from 'react';
import { Search, Map } from 'lucide-react';
import { lessons } from '../../data';

type Props = {
  onSelectLesson: (lesson: string) => void;
  onSampleLesson: () => void;
};

// 원본에는 '검색' / '다른 샘플 보기' 버튼과 검색 결과 항목에 onClick이 전혀 연결되어 있지 않아
// 눌러도 반응하지 않는 '죽은 버튼'이었다. draftQuery(입력 중 값)와 appliedQuery(확정된 검색어)를
// 분리해 '검색' 버튼이 실제로 검색을 확정하는 동작을 하도록 만들었다.
export function Sidebar({ onSelectLesson, onSampleLesson }: Props) {
  const [draftQuery, setDraftQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');

  const visibleLessons = lessons.filter((lesson) => lesson.includes(appliedQuery));

  const handleSearch = () => setAppliedQuery(draftQuery);
  const handleSelect = (lesson: string) => {
    onSelectLesson(lesson);
    setDraftQuery('');
    setAppliedQuery('');
  };

  return (
    <aside className="sidebar">
      <label className="search">
        <Search />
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
      <button className="sample" onClick={onSampleLesson}>
        <Map />
        다른 샘플 보기
      </button>
      <div className="guide">
        <strong>하나의 학습 주제를 손끝과 귀로 탐색하며 개념과 구조를 이해해요.</strong>
        <ol>
          <li>과목·주제를 검색하거나 샘플 학습 보기로 시작</li>
          <li>주제에 맞는 수업을 둘러보며 핵심 개념 확인</li>
          <li>닷패드를 연결하면 촉각으로 확인</li>
        </ol>
      </div>
      {appliedQuery && (
        <ul className="results">
          {visibleLessons.map((lesson) => (
            <li key={lesson}>
              <button onClick={() => handleSelect(lesson)}>{lesson}</button>
            </li>
          ))}
          {visibleLessons.length === 0 && <li className="empty">검색 결과가 없습니다.</li>}
        </ul>
      )}
    </aside>
  );
}
