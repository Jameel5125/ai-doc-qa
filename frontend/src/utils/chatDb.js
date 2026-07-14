import { openDB } from 'idb'

const DB_NAME = 'askgenie-db'
const STORE_NAME = 'messages'

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      const store = db.createObjectStore(STORE_NAME, {
        keyPath: 'id',
        autoIncrement: true,
      })
      store.createIndex('by_doc', ['sessionId', 'filename'])
    },
  })
}

export async function saveMessage(sessionId, filename, message) {
  const db = await getDb()
  await db.add(STORE_NAME, {
    sessionId,
    filename,
    role: message.role,
    text: message.text,
    sources: message.sources || null,
    timestamp: Date.now(),
  })
}

export async function getMessages(sessionId, filename) {
  const db = await getDb()
  const all = await db.getAllFromIndex(STORE_NAME, 'by_doc', [sessionId, filename])
  return all.map((m) => ({ role: m.role, text: m.text, sources: m.sources }))
}