import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { finishSession, readProfile } from '../services/auth'
import { CreatorPreview, Icon } from './CreatorPreview'
import '../theme/website.css'

const destination = '/bookings'
const fonts = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']
const colors = ['Purple', 'Charcoal', 'Orange', 'Red']
const example = { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo: '' }
const benefits = [
  ['image', 'Post exclusive content for your subscribers'],
  ['card', 'Sell memberships & one-off unlocks'],
  ['link', 'Replace every other bio link with this one'],
] as const

export function Website() {
  const navigate = useNavigate()
  const [profile] = useState(() => readProfile('profile') || readProfile('session'))
  const saved = profile?.website
  const [font, setFont] = useState(saved && fonts.includes(saved.font) ? saved.font : fonts[0])
  const [theme, setTheme] = useState(saved && colors.includes(saved.theme) ? saved.theme : colors[0])

  function finish() {
    finishSession({ ...(profile || example), website: { theme, font } })
    navigate(destination, { replace: true })
  }

  return (
    <main className="website font-inter" data-color={theme}>
      <header className="text-center">
        <h1 className="text-type-21">Here's your website</h1>
        <p className="text-type-22 text-secondary">Preview and customize the look — you can always change this later.</p>
      </header>
      <div className="builder">
        <CreatorPreview username={(profile || example).username} font={font} />
        <aside className="settings">
          <section className="appearance">
            <h2 className="text-type-39">Make it yours</h2>
            <p className="text-type-18 text-secondary">Pick a look for your site. You can change this anytime.</p>
            <fieldset>
              <legend>Color</legend>
              <div className="swatches">
                {colors.map(item => (
                  <button key={item} type="button" data-color={item} aria-pressed={theme === item}
                    className="text-type-40" onClick={() => setTheme(item)}>
                    <span />{item}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Font</legend>
              <div className="fonts">
                {fonts.map(item => (
                  <button key={item} type="button" data-font={item} aria-pressed={font === item}
                    onClick={() => setFont(item)}>
                    <span aria-hidden>Aa</span>{item}
                  </button>
                ))}
              </div>
            </fieldset>
          </section>
          <ul className="benefits text-type-46 text-secondary">
            {benefits.map(([icon, label]) => <li key={icon}><Icon name={icon} />{label}</li>)}
          </ul>
        </aside>
      </div>
      <footer>
        <button type="button" className="text-type-45" onClick={finish}>Complete Building the Website</button>
        <button type="button" className="text-type-46" onClick={finish}>Skip to Dashboard</button>
      </footer>
    </main>
  )
}
