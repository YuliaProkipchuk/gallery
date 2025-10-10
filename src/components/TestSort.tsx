import { LayoutGroup, motion } from "motion/react"
import { useState } from "react"

export function TestSort() {
  const [items, setItems] = useState([
    { id: '1', name: 'A', pinned: false },
    { id: '2', name: 'B', pinned: false },
    { id: '3', name: 'C', pinned: false },
  ])

  const toggle = (id: string) => {
    setItems(prev => {
      const updated = prev.map(item => 
        item.id === id ? { ...item, pinned: !item.pinned } : item
      )
      return updated.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1
        if (!a.pinned && b.pinned) return 1
        return 0
      })
    })
  }

  return (
    <LayoutGroup>
      <div style={{ display: 'flex', gap: '8px' }}>
        {items.map(item => (
          <motion.button
            key={item.id}
            layout
            onClick={() => toggle(item.id)}
            style={{
              padding: '10px 20px',
              background: item.pinned ? 'blue' : 'gray',
            }}
            transition={{
              layout: { type: 'spring', stiffness: 350, damping: 30 }
            }}
          >
            {item.name}
          </motion.button>
        ))}
      </div>
    </LayoutGroup>
  )
}
