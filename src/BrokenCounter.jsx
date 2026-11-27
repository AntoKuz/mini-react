import { createElement, useState } from './mini-react.js'

export function BrokenCounter() {
  const [count, setCount] = useState(0)
  let hint = ''
  if (count === 0) [hint] = useState('Нажмите плюс')
  const [step, setStep] = useState(1)
  return (
    <div className="counter">
      <h1>Счёт: {count}</h1>
      <p>{hint}</p>
      <button onClick={() => setCount(count + step)}>+{step}</button>
      <button onClick={() => setStep(step * 2)}>Шаг ×2</button>
    </div>
  )
}
