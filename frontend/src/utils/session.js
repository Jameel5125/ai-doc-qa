// src/utils/session.js
export function getSessionId() {
  let sessionId = localStorage.getItem('askgenie_session_id');
  
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem('askgenie_session_id', sessionId);
  }
  
  return sessionId;
}