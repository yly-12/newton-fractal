import NewtonFractal from './components/NewtonFractal'
import ControlPanel from './components/ControlPanel'
import { useState } from 'react'

import { roots as defaultRootsList } from './config/config'

function App() {
  const [formData, setFormData] = useState({
    iterations: 50,
    order: 3,
    defaultRootsList,
  })
  return (
    <div id='App' className='h-screen w-screen'>
      <NewtonFractal {...formData} />
      <ControlPanel formData={formData} setFormData={setFormData} />
    </div>
  )
}
export default App
