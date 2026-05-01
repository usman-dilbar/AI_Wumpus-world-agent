import { useState, useEffect, useRef } from 'react'
import './App.css'

function createGrid(size) {
  let grid = []
  for (let i = 0; i < size; i++) {
    let row = []
    for (let j = 0; j < size; j++) {
      row.push({
        pit: false,
        wumpus: false,
        gold: false,
        visited: false
      })
    }
    grid.push(row)
  }
  return grid
}

function addItems(grid, numPits) {
  const size = grid.length
  
  let placed = 0
  while (placed < numPits) {
    let r = Math.floor(Math.random() * size)
    let c = Math.floor(Math.random() * size)
    if ((r === 0 && c === 0) || grid[r][c].pit) continue
    grid[r][c].pit = true
    placed++
  }
  
  let done = false
  while (!done) {
    let r = Math.floor(Math.random() * size)
    let c = Math.floor(Math.random() * size)
    if ((r === 0 && c === 0) || grid[r][c].pit) continue
    grid[r][c].wumpus = true
    done = true
  }
  
  done = false
  while (!done) {
    let r = Math.floor(Math.random() * size)
    let c = Math.floor(Math.random() * size)
    if ((r === 0 && c === 0) || grid[r][c].pit || grid[r][c].wumpus) continue
    grid[r][c].gold = true
    done = true
  }
  
  return grid
}

export default function App() {
  const [size, setSize] = useState(4)
  const [pits, setPits] = useState(2)
  const [grid, setGrid] = useState(null)
  const [agentPos, setAgentPos] = useState([0, 0])
  const [visited, setVisited] = useState([])
  const [message, setMessage] = useState('Game started!')
  const [gameOver, setGameOver] = useState(false)
  const [autoRunning, setAutoRunning] = useState(false)
  const autoIntervalRef = useRef(null)

  function newGame() {
    if (autoIntervalRef.current) {
      clearInterval(autoIntervalRef.current)
      autoIntervalRef.current = null
    }
    setAutoRunning(false)
    const newGrid = createGrid(size)
    addItems(newGrid, pits)
    setGrid(newGrid)
    setAgentPos([0, 0])
    setVisited([[0, 0]])
    setMessage('Game started! Agent at (0,0)')
    setGameOver(false)
  }

  function moveAgent() {
    if (gameOver || !grid) return

    const [r, c] = agentPos
    const moves = []
    
    if (r > 0) moves.push([r - 1, c])
    if (r < size - 1) moves.push([r + 1, c])
    if (c > 0) moves.push([r, c - 1])
    if (c < size - 1) moves.push([r, c + 1])

    if (moves.length === 0) return

    const [nr, nc] = moves[Math.floor(Math.random() * moves.length)]
    const cell = grid[nr][nc]

    if (cell.pit) {
      setMessage(`DEAD! Agent fell in pit at (${nr}, ${nc})`)
      setGameOver(true)
      if (autoIntervalRef.current) {
        clearInterval(autoIntervalRef.current)
        autoIntervalRef.current = null
      }
      setAutoRunning(false)
      return
    }

    if (cell.wumpus) {
      setMessage(`DEAD! Wumpus ate agent at (${nr}, ${nc})`)
      setGameOver(true)
      if (autoIntervalRef.current) {
        clearInterval(autoIntervalRef.current)
        autoIntervalRef.current = null
      }
      setAutoRunning(false)
      return
    }

    if (cell.gold) {
      setMessage(`WON! Got gold at (${nr}, ${nc})`)
      setGameOver(true)
      if (autoIntervalRef.current) {
        clearInterval(autoIntervalRef.current)
        autoIntervalRef.current = null
      }
      setAutoRunning(false)
      return
    }

    setAgentPos([nr, nc])
    if (!visited.some(v => v[0] === nr && v[1] === nc)) {
      setVisited([...visited, [nr, nc]])
    }
    setMessage(`Moved to (${nr}, ${nc})`)
  }

  function toggleAuto() {
    if (autoRunning) {
      if (autoIntervalRef.current) {
        clearInterval(autoIntervalRef.current)
        autoIntervalRef.current = null
      }
      setAutoRunning(false)
      return
    }

    if (gameOver) return

    setAutoRunning(true)
    const interval = setInterval(() => {
      moveAgent()
    }, 800)
    autoIntervalRef.current = interval
  }

  useEffect(() => {
    return () => {
      if (autoIntervalRef.current) {
        clearInterval(autoIntervalRef.current)
      }
    }
  }, [])

  useEffect(() => {
    newGame()
  }, [size, pits])

  if (!grid) return <div>Loading...</div>

  return (
    <div className="app">
      <header>
        <h1>Wumpus World Game</h1>
        <p>Simple AI Agent Navigation</p>
        <p>Design BY Minahil Fatima 23F-0576</p>
      </header>

      <div className="controls">
        <label>
          Grid Size:
          <input 
            type="number" 
            min="3" 
            max="8" 
            value={size}
            onChange={e => setSize(+e.target.value)}
            disabled={!gameOver}
          />
        </label>
        <label>
          Pits:
          <input 
            type="number" 
            min="1" 
            max="5" 
            value={pits}
            onChange={e => setPits(+e.target.value)}
            disabled={!gameOver}
          />
        </label>
        <button onClick={newGame}>New Game</button>
        <button onClick={moveAgent} disabled={gameOver}>Move</button>
        <button onClick={toggleAuto} disabled={gameOver}>{autoRunning ? 'Stop Auto' : 'Auto'}</button>
      </div>

      <div className="message">{message}</div>

      <div className="grid-container">
        <div className="grid" style={{gridTemplateColumns: `repeat(${size}, 1fr)`}}>
          {grid.map((row, r) => 
            row.map((cell, c) => {
              const isAgent = agentPos[0] === r && agentPos[1] === c
              const isVisited = visited.some(v => v[0] === r && v[1] === c)
              let content = ''
              let className = 'cell'

              if (isAgent) {
                content = 'A'
                className += ' agent'
              } else if (cell.pit) {
                content = 'P'
                if (isVisited) className += ' visited'
              } else if (cell.wumpus) {
                content = 'W'
                if (isVisited) className += ' visited'
              } else if (cell.gold) {
                content = 'G'
                if (isVisited) className += ' visited'
              } else {
                content = '.'
                if (isVisited) className += ' visited'
              }

              return (
                <div key={`${r}-${c}`} className={className}>
                  {content}
                </div>
              )
            })
          )}
        </div>
      </div>

      <div className="info">
        <p>Agent Position: ({agentPos[0]}, {agentPos[1]})</p>
        <p>Visited: {visited.length} cells</p>
        <p>Pit = P | Wumpus = W | Gold = G | Agent = A</p>
      </div>
    </div>
  )
}
