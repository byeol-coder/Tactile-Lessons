import { GraduationCap, Expand } from 'lucide-react';

export function PageIntro() {
  return (
    <section className="title-row">
      <div>
        <h1>
          <GraduationCap />
          Tactile Lessons
        </h1>
        <p>촉각으로 배우고, 소리로 이해하는 촉각 학습 플랫폼</p>
      </div>
      <button className="outline">
        <Expand />
        수업 전체 화면
      </button>
    </section>
  );
}
