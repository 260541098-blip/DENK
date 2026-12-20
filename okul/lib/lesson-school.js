'use strict'
// The original school directory is authoritative. SQLite holds lesson data and draft keys.
module.exports = function schoolDirectory({ db, currentSession, prefs, accountKey, saveDb }) {
  const sizes = [1, 1.25, 1.5, 2]
  const parent = (user) => (db.parents || []).find((p) => p.user === user)
  return {
    current: (ctx) => currentSession(ctx)?.acc,
    accounts: () => [
      ...db.teachers.map((t) => [t.username, t.name, 'teacher']),
      ...db.students.map((s) => [s.studentNo, s.name, 'student']),
      ...(db.parents || []).map((p) => [p.user, p.name, 'parent']),
    ],
    students: () => db.students.map((s) => ({ id: s.studentNo, name: s.name })),
    links: () => (db.parents || []).flatMap((p) => p.studentNos.map((n) => [p.user, n])),
    linked: (user, no) =>
      !!parent(user)?.studentNos.includes(no) && db.students.some((s) => s.studentNo === no),
    unlink(user, no) {
      const p = parent(user)
      p.studentNos = p.studentNos.filter((n) => n !== no)
      saveDb()
    },
    prefs(key, local) {
      if (!db.prefs?.[key] && Object.keys(local).length) return local
      const p = prefs.prefsOf(key)
      return {
        size: sizes[p.text - 1],
        lang: local.lang === 'ku' && p.lang === 'tr' ? 'ku' : p.lang,
        theme: p.hc ? 'contrast' : p.dark ? 'dark' : 'light',
        spacing: p.spacing,
        calm: p.calm,
        simple: p.simple,
      }
    },
    savePrefs(role, id, input) {
      const key = accountKey(role, id)
      const next = {
        ...prefs.prefsOf(key),
        text: sizes.indexOf(input.size) + 1,
        lang: input.lang === 'ku' ? 'tr' : input.lang,
        hc: input.theme === 'contrast',
        dark: input.theme === 'dark',
        spacing: input.spacing,
        calm: input.calm,
        simple: input.simple,
      }
      db.prefs ||= {}
      db.prefs[key] = { prefs: next, updatedAt: new Date().toISOString() }
      saveDb()
    },
  }
}
