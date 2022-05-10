export interface Props {
  formData: {
    iterations: number
  }
  setFormData: (data: any) => void
}

export default function ControlPanel(props: Props) {
  return (
    <div className='control-panel fixed right-0 top-0 w-1/4 h-100 bg-blue-400'>
      <form>
        <div className='flex justify-between items-center'>
          <label htmlFor='iterations'>iterations</label>
          <input
            className=''
            type='number'
            min={0}
            max={500}
            step={1}
            value={props.formData.iterations}
            onChange={e => props.setFormData({ iterations: Number(e.target.value) })}
          />
        </div>
      </form>
    </div>
  )
}
