import NewtonFractal from './components/NewtonFractal'
import ControlPanel from './components/ControlPanel'
import { useEffect, useState } from 'react'

import { roots as defaultRootsList } from './config/config'

function App() {
  const [formData, setFormData] = useState({
    iterations: 0,
    count: 3,
    defaultRootsList,
  })

  function onKeyPress(e: KeyboardEvent) {
    
    switch (e.key) {
      case 'ArrowLeft':
        setFormData(data => {
          return {
            ...data,
            count: Math.max(data.count - 1, 2),
          }
        });
        break;
      case 'ArrowRight':
        setFormData(data => {
          return {
            ...data,
            count: Math.min(data.count + 1, 10),
          }
        });
        break;
      case 'ArrowUp':
        setFormData(data => {
          return {
            ...data,
            iterations: Math.min(data.iterations + 1, 500),
          }
        })
        break
      case 'ArrowDown':
        setFormData(data => {
          return {
            ...data,
            iterations: Math.max(data.iterations - 1, 0),
          }
        })
    }

    
  }

  useEffect(() => {
    window.addEventListener('keyup', onKeyPress)
    return () => window.removeEventListener('keyup', onKeyPress)
  })

  return (
    <div id='App' className='h-screen w-screen'>
      <NewtonFractal {...formData} />
      <ControlPanel formData={formData} setFormData={setFormData} />
    </div>
  )
}
export default App
