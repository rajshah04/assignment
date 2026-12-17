import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Controls'
import { finishSession, readProfile } from '../services/auth'

const fonts = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']
const themes = ['Violet', 'Ocean', 'Rose', 'Honey']
const fallback = { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo: '' }

export function Website() {
  const navigate = useNavigate()
  const [profile] = useState(() => readProfile('profile') || readProfile('session'))
  const { firstName, lastName, username, photo } = profile || fallback
  const [font, setFont] = useState(localStorage.getItem('website.font') || fonts[0])
  const [theme, setTheme] = useState(localStorage.getItem('website.theme') || themes[0])

  function finish() {
    if (!profile) return navigate('/profile')
    localStorage.setItem('website.font', font)
    localStorage.setItem('website.theme', theme)
    finishSession(profile)
    navigate('/', { replace: true })
  }

  return (
    <main className="website font-inter">
      <header className="text-center">
        <h1 className="text-type-21">Your Website</h1>
        <p className="mt-space-8 text-type-22 text-secondary">Preview and customize your website.</p>
      </header>
      <section className="preview">
        <div className="preview-bar text-type-5">creators.app/{username}</div>
        <div className="preview-body" data-theme={theme} data-font={font}>
          <header className="flex justify-between text-type-24"><strong>{firstName} {lastName}</strong><span>Share</span></header>
          <div className="preview-grid">
            <article>
              {photo ? <img className="avatar" src={photo} alt="" /> : <div className="avatar">{firstName[0]}</div>}
              <h2 className="text-type-33">{firstName} {lastName}</h2>
              <p className="text-type-26">@{username}</p>
              <strong className="preview-link text-type-24">Book a call</strong>
            </article>
            <div className="grid gap-space-12">
              <article className="feature"><h2 className="text-type-25">Connect with me</h2>
                <strong className="text-type-24">1:1 Video Call</strong></article>
              <article><h2 className="text-type-25">My links</h2>
                {['Instagram', 'YouTube', 'LinkedIn'].map(site =>
                  <p key={site} className="preview-link text-type-24">{site} ↗</p>)}
              </article>
            </div>
          </div>
        </div>
      </section>
      <section className="customize">
        <h2 className="text-type-39">Customize</h2>
        <fieldset>
          <legend>Theme</legend>
          <div className="choices">
            {themes.map(item => <button key={item} data-theme={item} aria-label={item}
              aria-pressed={theme === item} onClick={() => setTheme(item)} />)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Font</legend>
          <div className="choices">
            {fonts.map(item => <button key={item} data-font={item}
              aria-pressed={font === item} onClick={() => setFont(item)}>{item}</button>)}
          </div>
        </fieldset>
      </section>
      <footer className="flex justify-center gap-space-16">
        <Button className="social" onClick={() => navigate(profile ? '/profile' : '/')}>Back</Button>
        <Button onClick={finish}>Continue</Button>
      </footer>
    </main>
  )
}
