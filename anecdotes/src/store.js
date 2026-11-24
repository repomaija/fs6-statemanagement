
import { create } from 'zustand'
import anecdoteService from './services/anecdotes'

const useAnecdoteStore = create((set, get) => ({
  anecdotes: [],
  filter: '',
  actions: {
    add: async (content) => {
      const newAnecdote = await anecdoteService.createNew(content)
      set(state => ({ anecdotes: state.anecdotes.concat(newAnecdote)
        .toSorted((a, b) => b.votes - a.votes) })) 
    },
    vote: async (id) => {
        const anecdote = get().anecdotes.find(n => n.id === id)
        const updated = await anecdoteService.update(
          id, { ...anecdote, votes: anecdote.votes + 1 }
        )
        set(state => ({
          anecdotes: state.anecdotes.map(n => n.id === id ? updated : n)
          .toSorted((a, b) => b.votes - a.votes)
        }))
    },
    setFilter: value => set(() => ({ filter: value })),
    initialize: async () => {
      const anecdotes = await anecdoteService.getAll()
      set(() => ({ anecdotes }))
    }, 
  },
}))

export const useAnecdotes = () => {
  const anecdotes = useAnecdoteStore((state) => state.anecdotes)
  const filter = useAnecdoteStore((state) => state.filter)

  if (filter === '') {
    return anecdotes
  } else {
    return anecdotes.filter(anecdote => {
        return anecdote.content.toLowerCase().match(filter.toLowerCase())
    })
  }
}
export const useFilter = () => useAnecdoteStore((state) => state.filter)
export const useAnecdotesActions = () => useAnecdoteStore((state) => state.actions)
