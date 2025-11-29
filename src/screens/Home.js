import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

import {
  getDBConnection,
  createTables,
  getTasks,
  deleteTaskDB,
  updateTaskDB,
} from "../database/Database";

export default function HomeScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);

  const [searchText, setSearchText] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [darkMode, setDarkMode] = useState(false);

  const theme = darkMode ? darkStyles : lightStyles;

  // LOAD TASKS FROM SQLITE
  useEffect(() => {
    const loadData = async () => {
      const db = getDBConnection();
      createTables(db);
      const storedTasks = await getTasks(db);
      setTasks(storedTasks);
    };

    loadData();
  }, []);

  // REFRESH LIST when navigating back from CreateTask screen
  useEffect(() => {
    const refresh = navigation.addListener("focus", async () => {
      const db = getDBConnection();
      const updated = await getTasks(db);
      setTasks(updated);
    });

    return refresh;
  }, [navigation]);

  // FILTER + SEARCH
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchText.toLowerCase()) ||
      task.description.toLowerCase().includes(searchText.toLowerCase());

    const matchesPriority =
      filterPriority === "all" || task.priority === filterPriority;

    const matchesStatus =
      filterStatus === "all" || task.status === filterStatus;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  // DELETE TASK
  const handleDelete = (id) => {
    Alert.alert("Delete Task?", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const db = getDBConnection();
          await deleteTaskDB(db, id);

          setTasks((prev) => prev.filter((t) => t.id !== id));
        },
      },
    ]);
  };

  // TOGGLE STATUS — now stores completedDate when completed, clears when reopened
const handleToggleStatus = async (item) => {
  const newStatus = item.status === "completed" ? "pending" : "completed";

  const completedDate =
    newStatus === "completed" ? new Date().toISOString() : null;

  const db = getDBConnection();

  await updateTaskDB(db, {
    ...item,
    status: newStatus,
    completedDate: completedDate,
  });

  const updated = await getTasks(db);
  setTasks(updated);
};


  return (
    <View style={theme.container}>
      {/* Theme Switch */}
      <TouchableOpacity
        style={theme.themeSwitch}
        onPress={() => setDarkMode(!darkMode)}
      >
        <Text style={theme.themeText}>
          {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
        </Text>
      </TouchableOpacity>

      {/* Create Task Button */}
      <TouchableOpacity
        style={theme.createBtn}
        onPress={() => navigation.navigate("CreateTask")}
      >
        <Text style={theme.createBtnText}>+ Create New Task</Text>
      </TouchableOpacity>

      {/* Search Input */}
      <TextInput
        style={theme.search}
        placeholder="Search tasks..."
        placeholderTextColor={darkMode ? "#aaa" : "#777"}
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* Priority Filter */}
      <View style={theme.filterRow}>
        <Text style={theme.filterLabel}>Priority:</Text>
        {["all", "low", "medium", "high"].map((p) => (
          <TouchableOpacity
            key={p}
            onPress={() => setFilterPriority(p)}
            style={[
              theme.filterBtn,
              filterPriority === p && theme.activeFilter,
            ]}
          >
            <Text style={theme.filterText}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Status Filter */}
      <View style={theme.filterRow}>
        <Text style={theme.filterLabel}>Status:</Text>
        {["all", "pending", "completed"].map((s) => (
          <TouchableOpacity
            key={s}
            onPress={() => setFilterStatus(s)}
            style={[
              theme.filterBtn,
              filterStatus === s && theme.activeFilter,
            ]}
          >
            <Text style={theme.filterText}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={theme.card}>
            <Text style={theme.cardTitle}>{item.title}</Text>
            <Text style={theme.cardText}>📄 {item.description}</Text>
            <Text style={theme.cardText}>⭐ Priority: {item.priority}</Text>
            <Text style={theme.cardText}>⏳ Status: {item.status}</Text>
            <Text style={theme.cardText}>📅 Due: {item.dueDate}</Text>

            {/* Show completed date if present */}
            {item.completedDate ? (
              <Text style={theme.cardText}>
                ✅ Completed on:{" "}
                {new Date(item.completedDate).toLocaleString()}
              </Text>
            ) : null}

            <View style={theme.btnRow}>
              <TouchableOpacity
                style={[
                  theme.statusBtn,
                  item.status === "completed"
                    ? theme.reopenBtn
                    : theme.completeBtn,
                ]}
                onPress={() => handleToggleStatus(item)}
              >
                <Text style={theme.btnText}>
                  {item.status === "completed" ? "Reopen" : "Complete"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={theme.editBtn}
                onPress={() => navigation.navigate("CreateTask", { edit: item })}
              >
                <Text style={theme.btnText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={theme.deleteBtn}
                onPress={() => handleDelete(item.id)}
              >
                <Text style={theme.btnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}



// 🌞 LIGHT MODE
const lightStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 16,
  },

  themeSwitch: {
    alignItems: "flex-end",
    marginBottom: 10,
  },
  themeText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },

  createBtn: {
    backgroundColor: "#2563EB",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  createBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  search: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 12,
    marginVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  filterLabel: {
    fontWeight: "600",
    marginRight: 8,
    color: "#444",
  },
  filterBtn: {
    backgroundColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 6,
  },
  filterText: {
    color: "#333",
    fontSize: 13,
  },
  activeFilter: {
    backgroundColor: "#2563EB",
  },

  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#111",
  },
  cardText: {
    color: "#444",
    marginBottom: 4,
  },

  btnRow: {
    flexDirection: "row",
    marginTop: 12,
    justifyContent: "space-between",
  },
  statusBtn: {
    padding: 10,
    borderRadius: 10,
    flex: 1,
    marginRight: 6,
  },
  completeBtn: { backgroundColor: "#10B981" },
  reopenBtn: { backgroundColor: "#F59E0B" },

  editBtn: {
    backgroundColor: "#3B82F6",
    padding: 10,
    borderRadius: 10,
    flex: 1,
    marginRight: 6,
  },
  deleteBtn: {
    backgroundColor: "#EF4444",
    padding: 10,
    borderRadius: 10,
    flex: 1,
  },

  btnText: {
    color: "white",
    textAlign: "center",
    fontWeight: "600",
  },
});

// 🌙 DARK MODE  
const darkStyles = StyleSheet.create({
  ...lightStyles,
  container: { flex: 1, backgroundColor: "#0F172A", padding: 16 },

  search: {
    backgroundColor: "#1E293B",
    color: "#fff",
    borderColor: "#334155",
  },

  filterBtn: {
    backgroundColor: "#334155",
  },

  filterText: { color: "#E2E8F0" },
  activeFilter: { backgroundColor: "#2563EB" },

  card: {
    backgroundColor: "#1E293B",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },

  cardTitle: { color: "#fff" },
  cardText: { color: "#cbd5e1" },

  themeText: { color: "#fff" },
});
