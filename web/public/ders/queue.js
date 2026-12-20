'use strict'
// Single shared tablet. Keep only encrypted drafts until the same learner reauthenticates.
const vault = (() => {
  const slot = 'denk-v2-private'
  let serial = Promise.resolve(),
    pending = null
  async function key(s) {
    return crypto.subtle.importKey(
      'raw',
      Uint8Array.from(atob(s.key), (c) => c.charCodeAt(0)),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    )
  }
  function put(state, item) {
    pending = item
    const run = serial
      .catch(() => {})
      .then(async () => {
        if (!crypto.subtle)
          throw Error('Kalıcı taslak için güvenli bağlantı gerekli. Bu sayfayı açık tut.')
        const iv = crypto.getRandomValues(new Uint8Array(12))
        const data = await crypto.subtle.encrypt(
          { name: 'AES-GCM', iv },
          await key(state),
          new TextEncoder().encode(JSON.stringify(item)),
        )
        localStorage.setItem(slot, JSON.stringify({ iv: [...iv], body: [...new Uint8Array(data)] }))
      })
    serial = run
    return run
  }
  async function load(s) {
    await serial.catch(() => {})
    const raw = localStorage.getItem(slot)
    if (!raw) {
      if (pending && pending.owner !== s.me.id) throw Error('Kilitli')
      return pending
    }
    const parsed = JSON.parse(raw)
    const data = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(parsed.iv) },
      await key(s),
      new Uint8Array(parsed.body),
    )
    return (pending = JSON.parse(new TextDecoder().decode(data)))
  }
  async function clear() {
    await serial.catch(() => {})
    localStorage.removeItem(slot)
    pending = null
  }
  return {
    put,
    load,
    clear,
    ready: () => serial,
    forget: () => {
      pending = null
    },
    exists: () => !!(pending || localStorage.getItem(slot)),
    get: () => pending,
  }
})()
