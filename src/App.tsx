import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [theme, setTheme] = useState('light')
  const [neutral, setNeutral] = useState('neutral')
  const [brand, setBrand] = useState('neutral')

  useEffect(() => {
    const html = document.documentElement
    html.dataset.theme = theme
    html.dataset.neutral = neutral
    html.dataset.brand = brand
  }, [theme, neutral, brand])

  return (
    <div className="playground">
      <div className="controls">
        <label>
          Theme{' '}
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>

        <label>
          Neutrals{' '}
          <select value={neutral} onChange={(e) => setNeutral(e.target.value)}>
            <option value="neutral">Neutral</option>
            <option value="slate">Slate</option>
            <option value="gray">Gray</option>
            <option value="zinc">Zinc</option>
            <option value="stone">Stone</option>
          </select>
        </label>

        <label>
          Brand{' '}
          <select value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="neutral">Neutral</option>
            <option value="blue">Blue</option>
          </select>
        </label>
      </div>

      <div className="card">
        <h2>WIII Design System</h2>
        <p>Every color, size, and radius on this card comes from your Figma tokens.</p>
        <button className="brand-button">Brand button</button>
      </div>
    </div>
  )
}

export default App