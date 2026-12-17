import ReactDOM from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { getRouter } from './router'
import { useSettingsStore, type DeviceSettings } from './stores/useSettingsStore'

const router = getRouter()

// Applied before the first render so a saved light theme does not flash dark.
const applyColorTheme = ({ theme }: DeviceSettings) =>
  document.documentElement.classList.toggle('dark', theme === 'dark')
applyColorTheme(useSettingsStore.getState())
useSettingsStore.subscribe(applyColorTheme)

const rootElement = document.getElementById('app')!

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(<RouterProvider router={router} />)
}
