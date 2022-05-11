import NewtonFractal from './components/NewtonFractal'
import ControlPanel from './components/ControlPanel'
import { useState } from 'react'

function App() {
  const [formData, setFormData] = useState({
    iterations: 50,
    order: 3
  })
  return (
    <div id='App' className='h-screen w-screen'>
      <NewtonFractal {...formData} />
      <ControlPanel formData={formData} setFormData={setFormData} />
    </div>
  )
}
export default App
