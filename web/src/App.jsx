import { useState, useEffect } from "react";

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    // fetch() is a built-in browser function for making network
    // requests. By default it makes a GET request, which is exactly
    // what we want to READ the task list.
    fetch("http://localhost:3000/api/tasks")
      // The response arrives in pieces; .json() reads the whole body
      // and parses it from JSON text into a real JavaScript
      // array/object. This itself takes a moment, so it also returns
      // something we wait on with another .then().
      .then((response) => response.json())
      // Now "data" is the actual array of tasks the backend sent —
      // save it into our state, which makes React redraw the list.
      .then((data) => setTasks(data));
  }, []);

  function handleAddTask() {
    if (newTaskTitle.trim() === "") return;

    // fetch's second argument is an "options object" describing the
    // request: method (POST, since we're creating something), headers
    // (telling the server "what I'm sending you is JSON," matching the
    // express.json() middleware on the backend), and body — the actual
    // data being sent.
    //
    // body must be a STRING, not a JS object directly, so we convert
    // our object into JSON text with JSON.stringify() — the exact
    // opposite of response.json(), which turns JSON text back INTO
    // a JS object.
    fetch("http://localhost:3000/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTaskTitle }),
    })
      .then((response) => response.json())
      .then((createdTask) => {
        // The server created the task and assigned it a real id — we
        // use exactly what it sent back, not something we made up
        // ourselves, so our local list matches the server perfectly.
        setTasks([...tasks, createdTask]);
        setNewTaskTitle("");
      });
  }

  // Flips one task's "completed" value, leaving every other task untouched.
  //
  // tasks.map() runs this function for EVERY task and builds a new array
  // from whatever each call returns. For the task that matches our id, we
  // return a NEW object — { ...task, completed: !task.completed } copies
  // every field from the old task, then overwrites just "completed" with
  // its opposite (!means "not"). For every other task, we just return it
  // unchanged. Same rule as before: never mutate the original directly.
  function handleToggleComplete(id) {
    const task = tasks.find((t) => t.id === id);

    // Template literal again, to build a URL like
    // "http://localhost:3000/api/tasks/3" using the task's real id.
    fetch(`http://localhost:3000/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    })
      .then((response) => response.json())
      .then((updatedTask) => {
        // Replace just this one task in our local list with the
        // updated version the server sent back.
        setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)));
      });
  }

  // .filter() builds a new array containing only the items where the
  // function returns true. "task.id !== id" keeps every task EXCEPT the
  // one we're deleting — so the matching one simply doesn't make it
  // into the new array.
  function handleDeleteTask(id) {
    fetch(`http://localhost:3000/api/tasks/${id}`, {
      method: "DELETE",
    }).then(() => {
      // DELETE doesn't send back a task to use, so once it succeeds we
      // just remove it from our own local list the same way as before.
      setTasks(tasks.filter((t) => t.id !== id));
    });
  }

  return (
    <div>
      <h1>My To-Do App</h1>

      <input
        type="text"
        value={newTaskTitle}
        onChange={(e) => setNewTaskTitle(e.target.value)}
        placeholder="New task..."
      />
      <button onClick={handleAddTask}>Add Task</button>

      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <input
              type="checkbox"
              checked={task.completed}
              // GOTCHA worth understanding: we write
              // onChange={() => handleToggleComplete(task.id)}
              // — wrapping it in an arrow function — instead of
              // onChange={handleToggleComplete(task.id)}.
              // Without the wrapper, handleToggleComplete(task.id) would
              // RUN IMMEDIATELY while React is drawing the page, instead
              // of waiting for a click. Wrapping it in () => ... creates
              // a new function that only runs handleToggleComplete when
              // the checkbox is actually clicked. This pattern comes up
              // constantly whenever a handler needs an argument.
              onChange={() => handleToggleComplete(task.id)}
            />
            <span
              style={{
                textDecoration: task.completed ? "line-through" : "none",
              }}
            >
              {task.title}
            </span>
            <button onClick={() => handleDeleteTask(task.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;