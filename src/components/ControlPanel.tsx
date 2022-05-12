export interface Props {
  formData: {
    iterations: number
    order: number
  }
  setFormData: (data: any) => void
}

export default function ControlPanel(props: Props) {
  return (
    <div className='control-panel fixed right-0 top-0 w-1/4 h-100 bg-blue-400'>
      <form>
        <div className=''>
          <label htmlFor='iterations' className='flex justify-between items-center select-none'>
            iterations
            <input
              className=''
              type='number'
              min={0}
              max={500}
              step={1}
              value={props.formData.iterations}
              onChange={e =>
                props.setFormData({ ...props.formData, iterations: Number(e.target.value) })
              }
            />
          </label>
        </div>
        <div>
          <label htmlFor='order' className='flex justify-between items-center select-none'>
            Root Count
            <input
              type='number'
              min={2}
              max={10}
              step={1}
              value={props.formData.order}
              onChange={e =>
                props.setFormData({ ...props.formData, order: Number(e.target.value) })
              }
            />
          </label>
        </div>
      </form>
    </div>
  )
}
