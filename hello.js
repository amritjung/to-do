const tasks = [
    { id: 1, title: "Buy milk", completed: false },
    { id: 2, title: "Walk the dog", completed: true },
    { id: 3, title: "Learn Node.js", completed: false },
  ];
  
  // This is a function declaration. "function" is the keyword, "addTask" is
  // the name we're giving it, and "title" (inside the parentheses) is a
  // PARAMETER — a placeholder for whatever value we pass in when we call it.
  function addTask(title) {
    // We build a brand new task object using the title we were given.
    const newTask = {
      id: tasks.length + 1,   // a quick (not perfect) way to generate a new id
      title: title,
      completed: false,
    };
    tasks.push(newTask);       // add it to our list, just like before
    return newTask;             // RETURN sends a value back to whoever called us
  }
  
  // Calling the function: we pass in "Read a book" as the "title" parameter.
  const created = addTask("Read a book");
  console.log("Just created:", created);
  console.log(`We now have ${tasks.length} tasks.`);
  
  // A second function: find one task by its id.
  // ".find()" is a built-in array method that checks each item with a
  // function you give it, and returns the FIRST item where that function
  // returns true. Here, "t => t.id === id" means "for task t, is t's id
  // equal to the id we're looking for?"
  function findTaskById(id) {
    return tasks.find((t) => t.id === id);
  }
  
  const found = findTaskById(2);
  console.log("Found task with id 2:", found);
  
  // A third function: mark a task as completed.
  function completeTask(id) {
    const task = findTaskById(id);   // reuse the function we just wrote!
    if (task) {
      task.completed = true;
    }
    return task;
  }
  
  completeTask(3);
  console.log("Task 3 after completing:", findTaskById(3));