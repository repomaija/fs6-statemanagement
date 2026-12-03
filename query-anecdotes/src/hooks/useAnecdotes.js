import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAnecdotes, createAnecdote, updateAnecdote } from '../requests'
import { useNotificationActions } from "../store"

export const useAnecdotes = () => {
  const queryClient = useQueryClient()

  const notificationActions = useNotificationActions()

  const result = useQuery({
    queryKey: ['anecdotes'],
    queryFn: getAnecdotes,
    refetchOnWindowFocus: false,
    retry: 1
  })

  const newAnecdoteMutation = useMutation({
    mutationFn: createAnecdote,
    onSuccess: (newAnecdote) => {
      const anecdotes = queryClient.getQueryData(['anecdotes'])
      queryClient.setQueryData(['anecdotes'], anecdotes.concat(newAnecdote))
      notificationActions.setNotification('Anecdote \''+ newAnecdote.content+ '\' created')
    },
    onError: (error) => {
      notificationActions.setNotification(error.message)
    }
  })

  const updateAnecdoteMutation = useMutation({
    mutationFn: updateAnecdote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anecdotes'] })
    }
  })

  return {
    anecdotes: result.data,
    isPending: result.isPending,
    isError: result.isError,
    error: result.error,
    addAnecdote: (content) => {
      newAnecdoteMutation.mutate({ content, votes: 0 })
    },
    vote: (anecdote) => {
      updateAnecdoteMutation.mutate({ 
        ...anecdote, votes: anecdote.votes + 1 
      })
      notificationActions.setNotification('you voted \''+ anecdote.content + '\'')}
    }
}