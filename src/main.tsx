import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Note: StrictMode is intentionally omitted — its dev-mode double-invoking of
// effects would double-fire the sound/notification side effects on every
// phase transition, which is noisy for a game with an audio engine.
ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
