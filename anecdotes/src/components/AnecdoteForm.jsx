import { useAnecdotesActions } from "../store"

const AnecdoteForm = () => {

  const actions = useAnecdotesActions()   
  
  const addAnecdote = async (e) => {    
    e.preventDefault()    
    const content = e.target.anecdote.value
    actions.add( content )
    e.target.reset()  
  }

  return (
    <div>
      <h2>create new</h2>
      <form onSubmit={addAnecdote}>
        <div>
        <input name="anecdote" data-testid="new" />
        </div>
        <button type="submit">create</button>
      </form>
    </div>
  )
}

export default AnecdoteForm