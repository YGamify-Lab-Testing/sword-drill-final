// Exam-only policy. A blur and a visibility event from the same departure
// are one interruption, not two. A new attempt always starts from zero.
export const MAX_EXAM_FOCUS_BREAKS = 2;

export function initialExamIntegrity() {
  return { focused: true, breaks: 0, blocked: false };
}

export function updateExamIntegrity(state, focused) {
  if (state.blocked || state.focused === focused) return state;
  if (focused) return { ...state, focused: true };
  const breaks = state.breaks + 1;
  return { focused: false, breaks, blocked: breaks > MAX_EXAM_FOCUS_BREAKS };
}
