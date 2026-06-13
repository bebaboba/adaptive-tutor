/* Shows the current adaptive decision (Layer 5): which mode the tutor is in,
   why (the inference that triggered it), and what it changes about the next
   reply. This is the "effect" half of the cause → effect the inspector makes
   legible. */

const MODE_LABEL = {
  neutral: 'Responsive',
  'worked-example': 'Worked example',
  'direct-answer': 'Direct answer',
  stretch: 'Productive difficulty',
};

const MODE_DESC = {
  neutral: 'Teaches responsively and offers the learner choices.',
  'worked-example': 'Slows down and walks through one concrete worked example.',
  'direct-answer': 'Gives the answer first, then offers the optional “why.”',
  stretch: 'Introduces a harder twist to deepen understanding.',
};

export default function Adaptation({ mode, reason }) {
  return (
    <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 mt-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Adaptation</span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-600 text-white font-medium">
          {MODE_LABEL[mode] || mode}
        </span>
      </div>
      <p className="text-xs text-slate-600">{reason}</p>
      <p className="text-[11px] text-slate-500 mt-1">
        <span className="font-medium text-slate-600">Tutor will:</span> {MODE_DESC[mode] || ''}
      </p>
    </div>
  );
}
