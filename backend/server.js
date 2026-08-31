const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 3000;

// MIDDLEWARE: this line tells Express "automatically read incoming
// request bodies that are JSON text, and turn them into a real
// JavaScript object I can use at req.body." Without this line,
// req.body would be undefined and our POST route below wouldn't work.
app.use(cors());
app.use(express.json());

const tasks = [
  { id: 1, title: "Buy milk", completed: false },
  { id: 2, title: "Walk the dog", completed: true },
  { id: 3, title: "Learn Node.js", completed: false },
];

// We keep track of the next id to hand out, so ids stay unique even
// after tasks get added and removed later.
let nextId = 4;

app.get("/", (req, res) => {
  res.send("Hello from my To-Do App server!");
});

app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

// A POST route for creating a new task.
// "req.body" is the parsed data the client sent us — thanks to the
// middleware above, we can read req.body.title directly as a string.
app.post("/api/tasks", (req, res) => {
  const title = req.body.title;

  // Basic validation: if no title was sent, reject the request with a
  // 400 status code, which means "Bad Request" — the client made a
  // mistake, not us. We "return" immediately so the rest of the
  // function doesn't run afterward.
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

  const newTask = {
    id: nextId,
    title: title,
    completed: false,
  };
  nextId = nextId + 1;

  tasks.push(newTask);

  // 201 means "Created" — the standard status code for "I successfully
  // made a new thing you asked for." We send back the task we created.
  res.status(201).json(newTask);
});

// The ":id" in the path is a ROUTE PARAMETER — a placeholder. If someone
// visits /api/tasks/3, Express captures "3" and makes it available as
// req.params.id (always as a STRING, even though it looks like a number —
// that's why we convert it with Number() below).
app.put("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);
    const task = tasks.find((t) => t.id === id);
  
    if (!task) {
      // 404 means "Not Found" — the standard code for "that thing doesn't exist."
      return res.status(404).json({ error: "Task not found" });
    }

    // Only update fields the client actually sent. "!== undefined" means
  // "this field was actually included in the request" — so you can
  // update just completed, just title, or both, in the same route.
  if (req.body.completed !== undefined) {
    task.completed = req.body.completed;
  }
  if (req.body.title !== undefined) {
    task.title = req.body.title;
  }

  res.json(task);
});

// DELETE works the same way, but removes the task instead.
app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);

  // findIndex is like find, but returns the POSITION of the match
  // (or -1 if nothing matches) instead of the item itself — we need
  // the position to remove it from the array.
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }

  // .splice(position, howMany) removes items from an array in place.
  // Here: starting at "index", remove exactly 1 item.
  tasks.splice(index, 1);

  // 204 means "No Content" — success, but there's nothing to send back.
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});