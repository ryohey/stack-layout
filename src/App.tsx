import { useState } from "react"
import { CardStackLayout } from "./CardStackLayout"

const cards = [
  {
    id: 1,
    title: "Card 1",
    description: "This is the first card. Drag left or right to navigate.",
    color: "bg-blue-500",
  },
  {
    id: 2,
    title: "Card 2",
    description: "This is the second card. You can also use the buttons below.",
    color: "bg-emerald-500",
  },
  {
    id: 3,
    title: "Card 3",
    description: "This is the third card. The stack animates with framer-motion.",
    color: "bg-violet-500",
  },
  {
    id: 4,
    title: "Card 4",
    description: "This is the fourth card. Cards stack behind with rotation.",
    color: "bg-rose-500",
  },
]

export function App() {
  const [index, setIndex] = useState(0)

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-2xl font-bold text-gray-800">CardStackLayout Demo</h1>

      <div className="w-80 h-48">
        <CardStackLayout
          items={cards}
          index={index}
          onIndexChange={setIndex}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          renderItem={(card) => (
            <div
              className={`w-full h-full rounded-2xl ${card.color} text-white p-6 flex flex-col justify-between shadow-xl`}
            >
              <h2 className="text-xl font-bold">{card.title}</h2>
              <p className="text-sm opacity-90">{card.description}</p>
            </div>
          )}
        />
      </div>

      <div className="flex items-center gap-4 mt-4">
        <button
          className="px-4 py-2 bg-white rounded-lg shadow text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
        >
          ← Prev
        </button>
        <span className="text-gray-500 text-sm">
          {index + 1} / {cards.length}
        </span>
        <button
          className="px-4 py-2 bg-white rounded-lg shadow text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={() => setIndex((i) => Math.min(cards.length - 1, i + 1))}
          disabled={index === cards.length - 1}
        >
          Next →
        </button>
      </div>

      <div className="flex gap-2">
        {cards.map((card, i) => (
          <button
            key={card.id}
            className={`w-2 h-2 rounded-full transition-colors ${
              i === index ? "bg-gray-700" : "bg-gray-300"
            }`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  )
}
