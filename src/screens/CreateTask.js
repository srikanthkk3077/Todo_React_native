import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

import {
  getDBConnection,
  saveTask,
  updateTaskDB, // Imported directly by correct name
} from "../database/Database";

export default function CreateTask({ navigation, route }) {
  const edit = route.params?.edit;

  const [title, setTitle] = useState(edit?.title ?? "");
  const [description, setDescription] = useState(edit?.description ?? "");
  const [priority, setPriority] = useState(edit?.priority ?? "low");
  const [dueDate, setDueDate] = useState(edit?.dueDate ?? "");

  const [dropOpen, setDropOpen] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      alert("Please enter a title");
      return;
    }

    try {
      const db = getDBConnection();

      if (edit) {
        // UPDATE EXISTING TASK
        await updateTaskDB(db, {
          id: edit.id,
          title,
          description,
          priority,
          dueDate,
          status: edit.status,
          completedDate: edit.completedDate,
        });
      } else {
        // CREATE NEW TASK
        await saveTask(db, {
          title,
          description,
          priority,
          dueDate,
        });
      }

      navigation.goBack(); 
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{edit ? "Edit Task" : "Create Task"}</Text>

      <Text style={styles.label}>Title</Text>
      <TextInput
        placeholder="Enter Task Title"
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        placeholder="Enter Description"
        style={styles.input}
        value={description}
        onChangeText={setDescription}
        multiline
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

      <Text style={styles.label}>Due Date</Text>
      <TextInput
        placeholder="YYYY-MM-DD"
        style={styles.input}
        value={dueDate}
        onChangeText={setDueDate}
      />

      <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
        <Text style={styles.btnText}>
          {edit ? "Update Task" : "Add Task"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#fff" },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
    color: "#555",
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f9f9f9",
  },
  dropdownText: {
    fontSize: 16,
    textTransform: "capitalize",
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
    textTransform: "capitalize",
  },
  btn: {
    marginTop: 30,
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
});