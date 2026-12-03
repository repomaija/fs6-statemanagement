import { useNotification } from "../store"
const Notification = () => {

  const notification = useNotification()

  const style = {
    border: "solid",
    padding: 10,
    borderWidth: 1,
    marginBottom: 5,
  }
  if (notification === null) {
    return null
  } else {
    return <div data-testid="notification" style={style}>{notification}</div>
  }
}

export default Notification
