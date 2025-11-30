import SQLite from "react-native-sqlite-2";

// OPEN DATABASE
export const getDBConnection = () => {
  // Change "tasks.db" to "tasks_v2.db"
  return SQLite.openDatabase("tasks_v2.db", "1.0", "Tasks Database", 1);
};

export const createTables = (db) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      // 1. Create table safely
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

      // 2. Try adding column only if NOT exists
      tx.executeSql(
        "ALTER TABLE tasks ADD COLUMN completedDate TEXT;",
        [],
        () => resolve(), 
        () => {
          // Column exists → ignore error
          resolve();
          return false; // tells SQLite this error is handled
        }
      );
    });
  });
};


// GET ALL TASKS
export const getTasks = (db) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT * FROM tasks ORDER BY id DESC",
        [],
        (_, results) => {
          let tasks = [];
          for (let i = 0; i < results.rows.length; i++) {
            tasks.push(results.rows.item(i));
          }
          resolve(tasks);
        },
        (_, err) => reject(err)
      );
    });
  });
};

// INSERT TASK
export const saveTask = (db, task) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "INSERT INTO tasks (title, description, priority, status, dueDate, completedDate) VALUES (?, ?, ?, ?, ?, ?)",
        [task.title, task.description, task.priority, "pending", task.dueDate, null],
        (_, results) => resolve(results),
        (_, err) => reject(err)
      );
    });
  });
};

// UPDATE TASK
export const updateTaskDB = (db, task) => {
  return new Promise((resolve, reject) => {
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
        ],
        (_, results) => resolve(results),
        (_, err) => reject(err)
      );
    });
  });
};

// DELETE TASK
export const deleteTaskDB = (db, id) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "DELETE FROM tasks WHERE id=?",
        [id],
        () => resolve(),
        (_, err) => reject(err)
      );
    });
  });
};