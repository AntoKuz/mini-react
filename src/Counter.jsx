import { createElement, useState } from './mini-react.js'

export function Counter() {
  const [count, setCount] = useState(0)
  const [step, setStep] = useState(1)
  return (
    <div className="counter">
      <h1>Счёт: {count}</h1>
      <button onClick={() => setCount(count + step)}>+{step}</button>
      <button onClick={() => setStep(step * 2)}>Шаг ×2</button>
    </div>
  )
}
