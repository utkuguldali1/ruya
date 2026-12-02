import { useRoute } from './lib/router'
import Sky from './components/Sky'
import Home from './views/Home'
import Write from './views/Write'
import Week from './views/Week'
import DreamView from './views/DreamView'
import Settings from './views/Settings'
import Signs from './views/Signs'
import Reality from './views/Reality'

export default function App() {
  const route = useRoute()

  let screen
  switch (route.name) {
    case 'write':
      // key: başka bir rüyaya geçince form sıfırlansın
      screen = <Write key={route.id ?? (route.voice ? 'ses' : 'yaz')} voice={route.voice} id={route.id} />
      break
    case 'week':
      screen = <Week anchor={route.anchor} />
      break
    case 'dream':
      screen = <DreamView key={route.id} id={route.id} />
      break
    case 'signs':
      screen = <Signs key={route.tag ?? ''} tag={route.tag} />
      break
    case 'reality':
      screen = <Reality />
      break
    case 'settings':
      screen = <Settings />
      break
    default:
      screen = <Home />
  }

  return (
    <>
      <div className="edge-bottom" aria-hidden="true" />
      <Sky door={route.name === 'home'} />
      <main className="screen" key={route.name}>
        {screen}
      </main>
    </>
  )
}
