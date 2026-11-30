
import { create } from 'zustand'
import anecdoteService from './services/anecdotes'

const useNotificationStore = create((set, get) => ({
  notification: null,
  actions: {
    setNotification: value => {
      set(() => ({ notification: value }))
      setTimeout(() => {
        set(() => ({ notification: null }))
      }, 5000)
    }, 
  }
}))

const useAnecdoteStore = create((set, get) => ({
  anecdotes: [],
  filter: '',
  actions: {
    add: async (content) => {
      const newAnecdote = await anecdoteService.createNew(content)
      set(state => ({ anecdotes: state.anecdotes.concat(newAnecdote)
        .toSorted((a, b) => b.votes - a.votes) })) 
        useNotificationStore.getState().actions.setNotification('Anecdote \''+ content+ '\' added')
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
        useNotificationStore.getState().actions.setNotification('you voted \''+ anecdote.content + '\'')
    },
    delete: async (id) => {
        const anecdote = get().anecdotes.find(n => n.id === id)
        const deleted =  await anecdoteService.deleteAnecdote(id)
        if (deleted) {
          set(state => ({
            anecdotes: state.anecdotes.filter(n => n.id !== id )
            .toSorted((a, b) => b.votes - a.votes)
          }))
       }
        useNotificationStore.getState().actions.setNotification('You deleted \''+ anecdote.content + '\'')
    },
    setFilter: value => set(() => ({ filter: value })),
    initialize: async () => {
      const anecdotes = await anecdoteService.getAll()
      set(() => ({ 
        anecdotes: anecdotes.toSorted((a, b) => b.votes - a.votes) 
      }))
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
export const useNotification = () => useNotificationStore((state) => state.notification)
export const useNotificationActions = () => useNotificationStore((state) => state.actions)
export const useFilter = () => useAnecdoteStore((state) => state.filter)
export const useAnecdotesActions = () => useAnecdoteStore((state) => state.actions)
export default useAnecdoteStore