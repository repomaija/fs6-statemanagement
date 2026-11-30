import { useAnecdotes, useAnecdotesActions } from "../store"

const AnecdoteList = () => {

  const anecdotes = useAnecdotes()
  const actions = useAnecdotesActions()

  const vote = (id) => {
    actions.vote(id)
  }

  const deleteAnecdote = (id) => {
    actions.delete(id)
  }

  return (
    <div>
      {
      anecdotes.map((anecdote) => (
        <div key={anecdote.id}>
          <div>{anecdote.content}</div>
          <div>
            has <span data-testid="qty_votes">{anecdote.votes}</span>
            <button onClick={() => vote(anecdote.id)}>vote</button>
            {anecdote.votes === 0 &&
            <button onClick={() => deleteAnecdote(anecdote.id)}>delete</button>
          }
          </div>
        </div>

      ))
      }
      </div>
  )
}

export default AnecdoteList