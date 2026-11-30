import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'

vi.mock('./services/anecdotes', () => ({
  default: {
    getAll: vi.fn(),
    createNew: vi.fn(),
    update: vi.fn(),
  }
}))

import anecdoteService from './services/anecdotes'
import useAnecdoteStore, { useAnecdotes, useAnecdotesActions } from './store'

beforeEach(() => {
  useAnecdoteStore.setState({ anecdotes: [], filter: '' })
  vi.clearAllMocks()
})

describe('useAnecdoteActions', () => {
  it('initialize loads anecdotes from service', async () => {
    const mockAnecdotes = [{ id: 1, content: 'Test', votes: 0 }]
    anecdoteService.getAll.mockResolvedValue(mockAnecdotes)

    const { result } = renderHook(() => useAnecdotesActions())

    await act(async () => {
      await result.current.initialize()
    })

    const { result: anecdotesResult } = renderHook(() => useAnecdotes())
    expect(anecdotesResult.current).toEqual(mockAnecdotes)
  })

  it('get anecdotes sorted by votes ', async () => {
    const mockAnecdotes = [
      { id: 1, content: 'Test1', votes: 0 },
      { id: 2, content: 'Test2', votes: 2 },
      { id: 3, content: 'Test3', votes: 1 }
    ]
    anecdoteService.getAll.mockResolvedValue(mockAnecdotes)

    const { result: actionsResult } = renderHook(() => useAnecdotesActions())
    const { result: anecdotesResult } = renderHook(() => useAnecdotes())
    
    await act(async () => {
      await actionsResult.current.initialize()
    })

    const mockAnecdotesSorted = mockAnecdotes.toSorted((a, b) => b.votes - a.votes) 
    expect(anecdotesResult.current).toEqual(mockAnecdotesSorted)
  })

})