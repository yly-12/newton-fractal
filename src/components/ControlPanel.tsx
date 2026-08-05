import type { Dispatch, SetStateAction } from 'react'

export interface FormData {
  iterations: number
  count: number
  defaultRootsList: number[][][]
}

export interface Props {
  formData: FormData
  setFormData: Dispatch<SetStateAction<FormData>>
}

export default function ControlPanel(props: Props) {
  return (
    <div className='control-panel fixed right-0 top-0 w-60 h-100 bg-blue-400 select-none'>
      <form>
        <div className=''>
          <label htmlFor='iterations' className='flex justify-between items-center select-none'>
            iterations (↑ ↓)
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
          <label htmlFor='count' className='flex justify-between items-center select-none'>
            Root Count (← →)
            <input
              type='number'
              min={2}
              max={10}
              step={1}
              value={props.formData.count}
              onChange={e =>
                props.setFormData({ ...props.formData, count: Number(e.target.value) })
              }
            />
          </label>
        </div>
        {props.formData.defaultRootsList[props.formData.count].map((root, i) => (
          <div key={i} className='flex justify-between items-center'>
            <div>{`root${i + 1}`}</div>
            <div>{root[0]}</div>
            <div>{root[1]}</div>
          </div>
        ))}
      </form>
    </div>
  )
}
