import { animate, motion, Target, useMotionValue } from "framer-motion"
import { Key, useEffect, useState } from "react"

const defaultGetCardStyle = (i: number): Target => ({
  z: i * -50,
  rotateZ: i * 2,
})

const defaultGetOverlayStyle = (i: number): Target => ({
  opacity: i * 0.1,
})

export function CardStackLayout<T extends { id: Key }>({
  items,
  index,
  renderItem,
  onIndexChange,
  dragThreshold = 50,
  className = "",
  overlayClassName = "absolute inset-0 bg-black rounded-2xl ",
  getCardStyle = defaultGetCardStyle,
  getOverlayStyle = defaultGetOverlayStyle,
  perspectiveOrigin = "100% 150%",
}: {
  items: T[]
  index: number
  className?: string
  renderItem: (item: T) => React.ReactNode
  onIndexChange: (newIndex: number) => void
  dragThreshold?: number
  overlayClassName?: string
  getCardStyle?: (i: number) => Target
  getOverlayStyle?: (i: number) => Target
  perspectiveOrigin?: string
}) {
  const [currentIndex, setCurrentIndex] = useState(index)
  const rotatedItems = [
    ...items.slice(currentIndex),
    ...items.slice(0, currentIndex),
  ]
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [draggedItemId, setDraggedItemId] = useState<Key | null>(null)

  useEffect(() => {
    // ドラッグではなく、index が変更された場合
    // 少し横にずらしてから元に戻すアニメーションをする
    if (!x.isAnimating() && index !== currentIndex) {
      setDraggedItemId(rotatedItems[0].id)
      const direction = index > currentIndex ? 1 : -1
      animate(x, direction * dragThreshold, {
        duration: 0.1,
        ease: "easeOut",
        onComplete: () => {
          setCurrentIndex(index)
          animate(x, 0, {
            duration: 0.3,
            ease: "easeInOut",
          })
        },
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()

    setDraggedItemId(rotatedItems[0].id)

    observeDrag(
      e.nativeEvent,
      (dx, dy) => {
        x.set(dx)
        y.set(dy)
      },
      () => {
        if (Math.abs(x.get()) > dragThreshold) {
          const newIndex = index + (x.get() > 0 ? -1 : 1)
          const clampedIndex = Math.max(0, Math.min(newIndex, items.length - 1))
          setCurrentIndex(clampedIndex)
          onIndexChange(clampedIndex)
        }
        animate(x, 0, {
          duration: 0.3,
          ease: "easeInOut",
        })
        animate(y, 0, {
          duration: 0.3,
          ease: "easeInOut",
        })
      },
    )
  }

  return (
    <div
      className={`relative ${className}`}
      style={{
        gridTemplateAreas: "'overlap'",
        transformStyle: "preserve-3d",
        perspective: "1000px",
        perspectiveOrigin,
      }}
      onMouseDown={onMouseDown}
    >
      {rotatedItems.map((item, i) => {
        const translateX = item.id === draggedItemId ? x : 0
        const translateY = item.id === draggedItemId ? y : 0
        return (
          <motion.div
            key={item.id}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              pointerEvents: i === 0 ? "auto" : "none",
              transition: "opacity 0.3s",
              x: translateX,
              y: translateY,
            }}
            animate={{
              ...getCardStyle(i),
            }}
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              y: { type: "spring", stiffness: 300, damping: 30 },
              z: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { type: "spring", stiffness: 300, damping: 30 },
              rotateY: { type: "spring", stiffness: 300, damping: 30 },
            }}
          >
            {/* fade overlay */}
            <motion.div
              className={`pointer-events-none ${overlayClassName}`}
              animate={{
                ...getOverlayStyle(i),
              }}
            />
            {renderItem(item)}
          </motion.div>
        )
      })}
    </div>
  )
}

function observeDrag(
  e: MouseEvent,
  onMove: (dx: number, dy: number) => void,
  onEnd: () => void,
) {
  const startX = e.clientX
  const startY = e.clientY
  const onMoveHandler = (e: MouseEvent) => {
    onMove(e.clientX - startX, e.clientY - startY)
  }
  const onEndHandler = () => {
    window.removeEventListener("mousemove", onMoveHandler)
    window.removeEventListener("mouseup", onEndHandler)
    onEnd()
  }
  window.addEventListener("mousemove", onMoveHandler)
  window.addEventListener("mouseup", onEndHandler)
}
