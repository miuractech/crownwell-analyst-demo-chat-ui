import { MantineProvider } from '@mantine/core'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import '@mantine/core/styles.css'


createRoot(document.getElementById('root')!).render(
  <MantineProvider forceColorScheme='dark'>
    <App />
  </MantineProvider>,
)

