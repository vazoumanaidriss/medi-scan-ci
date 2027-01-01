'use client'

export default function SignOutButton() {
  async function handle() {
    try {
      await fetch('/api/auth/signout', { method: 'POST' })
    } catch {}
    window.location.href = '/'
  }
  return (
    <button type="button" onClick={handle} className="text-slate-600 text-sm hover:underline">
      Déconnexion
    </button>
  )
}
