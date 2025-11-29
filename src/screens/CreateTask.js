import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  getDBConnection,
  saveTask,
  updateTask as updateTaskDB, // FIX: rename SQLite update function
} from "../database/Database";

export default function CreateTask({ navigation, route }) {
  const edit = route.params?.edit;

  const [title, setTitle] = useState(edit?.title ?? "");
  const [description, setDescription] = useState(edit?.description ?? "");
  const [priority, setPriority] = useState(edit?.priority ?? "low");
  const [dueDate, setDueDate] = useState(edit?.dueDate ?? "");

  const [dropOpen, setDropOpen] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) return;

    const db = await getDBConnection();

    if (edit) {
      // UPDATE TASK IN SQLITE
      await updateTaskDB(db, {
        id: edit.id,
        title,
        description,
        priority,
        dueDate,
        status: edit.status, // Keep previous status
      });
    } else {
      // ADD NEW TASK IN SQLITE
      await saveTask(db, {
        title,
        description,
        priority,
        dueDate,
      });
    }

    navigation.goBack(); // Go back to HomeScreen
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{edit ? "Edit Task" : "Create Task"}</Text>

      <TextInput
        placeholder="Title"
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        placeholder="Description"
        style={styles.input}
        value={description}
        onChangeText={setDescription}
      />

      {/* PRIORITY DROPDOWN */}
      <Text style={styles.label}>Priority</Text>

      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setDropOpen(!dropOpen)}
      >
        <Text style={styles.dropdownText}>{priority}</Text>
      </TouchableOpacity>

      {dropOpen && (
        <View style={styles.dropdownMenu}>
          {["low", "medium", "high"].map((item) => (
            <TouchableOpacity
              key={item}
              style={styles.dropdownItem}
              onPress={() => {
                setPriority(item);
                setDropOpen(false);
              }}
            >
              <Text style={styles.dropdownItemText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <TextInput
        placeholder="Due Date (yyyy-mm-dd)"
        style={styles.input}
        value={dueDate}
        onChangeText={setDueDate}
      />

      <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
        <Text style={styles.btnText}>
          {edit ? "Update Task" : "Add Task"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
  },
  dropdownText: {
    fontSize: 16,
  },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginTop: 5,
    backgroundColor: "white",
    overflow: "hidden",
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dropdownItemText: {
    fontSize: 16,
  },
  btn: {
    marginTop: 20,
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
