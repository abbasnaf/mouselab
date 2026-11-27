export interface ClickStats {
  totalClicks: number
  leftClicks: number
  rightClicks: number
  middleClicks: number
  averageInterval: number
  fastestInterval: number
  slowestInterval: number
  startTime: number | null
  endTime: number | null
}

export function useClickStats(): ClickStats {
  const clickCountRef = useRef<number>(0)
  const clickTimesRef = useRef<number[]>([])
  
  const handlePointerDown = (event: PointerEvent) => {
    if (event.button === 0) { // Left click
      event.preventDefault()
      clickCountRef.current++
      clickTimesRef.current.push(performance.now())
      
      // Track intervals between clicks
      if (clickTimesRef.current.length > 1) {
        const lastClick = clickTimesRef.current[clickTimesRef.current.length - 2]
        const interval = performance.now() - lastClick
        console.log('Click interval:', interval, 'ms')
      }
    } else if (event.button === 2) { // Right click
      event.preventDefault()
      clickCountRef.current++
    } else if (event.button === 1) { // Middle click
      event.preventDefault()
      clickCountRef.current++
    }
  }

  const handlePointerUp = () => {
    // Click counted on pointerdown for speed
  }

  return {
    totalClicks: clickCountRef.current,
    averageInterval: 'N/A',
    fastestInterval: 'N/A',
    slowestInterval: 'N/A',
    startTime: null,
    endTime: null,
  }
}
