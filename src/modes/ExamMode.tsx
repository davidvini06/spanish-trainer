import type { SectionId } from '../lib/types';

export function ExamMode({ section }: { section: SectionId }) {
  return <p className="card muted" data-section={section}>Раздел в разработке.</p>;
}
