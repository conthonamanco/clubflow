// What each role may see of an application. The note and the decision go to the Executive only;
// the assessment to the Executive and the assigned Interviewer. Nothing else is ever added.
import { endTime } from './scheduling.js';

export function interviewOf(row) {
  if (row.schedule_status !== 'confirmed' || !row.start_time || !row.interviewer_id || !row.room_id) return null;
  return {
    date: row.schedule_date, start: row.start_time, end: endTime(row.start_time, row.schedule_duration),
    room: row.room_name, interviewer: row.interviewer_name, interviewerId: row.interviewer_id,
  };
}

const assessmentOf = (row) => (row.rating === null ? null : { rating: row.rating, feedback: row.feedback });

export function applicationView(user, row) {
  const view = {
    id: row.id, positionId: row.position_id, position: row.position, studentId: row.student_id, name: row.name,
    email: row.email, statement: row.statement, slots: row.slots, cvName: row.cv_name, submittedAt: row.submitted_at,
    status: row.status, interview: interviewOf(row), result: row.result,
  };
  if (user.role === 'executive') Object.assign(view, { note: row.note, decision: row.decision, assessment: assessmentOf(row) });
  if (user.role === 'interviewer') view.assessment = assessmentOf(row);
  return view;
}

// 403 rules after the record exists: an Interviewer before confirmation, another applicant, another interviewer.
export function readProblem(user, row, confirmed) {
  if (user.role === 'executive') return null;
  if (user.role === 'interviewer' && !confirmed) return 'not_confirmed';
  if (user.role === 'applicant' && row.owner_id === user.id) return null;
  if (user.role === 'interviewer' && interviewOf(row)?.interviewerId === user.id) return null;
  return 'forbidden';
}
