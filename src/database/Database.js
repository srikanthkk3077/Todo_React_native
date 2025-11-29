import SQLite from "react-native-sqlite-2";

// OPEN DATABASE
export const getDBConnection = () => {
  return SQLite.openDatabase("tasks.db", "1.0", "Tasks Database", 1);
};

// CREATE TABLES
// CREATE TABLES
export const createTables = (db) => {
  db.transaction((tx) => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        description TEXT,
        priority TEXT,
        status TEXT,
        dueDate TEXT,
        completedDate TEXT
      );`
    );
  });
};


// GET ALL TASKS
export const getTasks = (db) => {
  return new Promise((resolve) => {
    db.transaction((tx) => {
      tx.executeSql("SELECT * FROM tasks", [], (tx, results) => {
        let tasks = [];
        let len = results.rows.length;

        for (let i = 0; i < len; i++) {
          tasks.push(results.rows.item(i));
        }

        resolve(tasks);
      });
    });
  });
};

// INSERT TASK
export const saveTask = (db, task) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO tasks (title, description, priority, status, dueDate, completedDate) VALUES (?, ?, ?, ?, ?, ?)",
      [task.title, task.description, task.priority, "pending", task.dueDate, null]
    );
  });
};

// UPDATE TASK
export const updateTaskDB = (db, task) => {
  db.transaction((tx) => {
    tx.executeSql(
      "UPDATE tasks SET title=?, description=?, priority=?, status=?, dueDate=?, completedDate=? WHERE id=?",
      [
        task.title,
        task.description,
        task.priority,
        task.status,
        task.dueDate,
        task.completedDate,
        task.id,
      ]
    );
  });
};


// DELETE TASK
export const deleteTaskDB = (db, id) => {
  db.transaction((tx) => {
    tx.executeSql("DELETE FROM tasks WHERE id=?", [id]);
  });
};
