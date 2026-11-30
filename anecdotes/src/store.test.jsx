import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('./services/anecdotes', () => ({
  default: {
    getAll: vi.fn(),
    createNew: vi.fn(),
    update: vi.fn(),
  }
}))

import App from './App'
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

describe('useAnecdotes filtering', () => {
  beforeEach( async () => {

    const anecdotes = [
    { id: 1, content: 'React is nice', votes: 0 },
    { id: 2, content: 'PHP is great', votes: 0 },
  ]
    anecdoteService.getAll.mockResolvedValue(anecdotes)

    const { result: actionsResult } = renderHook(() => useAnecdotesActions())
    
    await act(async () => {
      await actionsResult.current.initialize()
    })

  })

  it('pass filtered anecdotes to list', async () => {
    render(<App />)
    const user = userEvent.setup()

    await user.type(
      screen.getByTestId('filter'),
      'react'
    )

    expect(screen.getByText('React is nice')).toBeInTheDocument()
    expect(
      screen.queryByText('PHP is great')
    ).not.toBeInTheDocument()
  })
})

describe('votes', () => {
  beforeEach( async () => {

    const anecdotes = [
    { id: 1, content: 'Test', votes: 0 },
  ]
    anecdoteService.getAll.mockResolvedValue(anecdotes)

    const { result: actionsResult } = renderHook(() => useAnecdotesActions())
    
    await act(async () => {
      await actionsResult.current.initialize()
    })
  })

  it('voting increases the number of votes for an anecdote', async () => {
    anecdoteService.update.mockResolvedValue({
      id: 1,
      content: 'Test',
      votes: 1
    })
    
    render(<App />)
    const user = userEvent.setup()
    const voteButton = screen.getByText('vote')
    await user.click(voteButton)
    expect(screen.getByTestId('qty_votes')).toHaveTextContent(1)
  })
})