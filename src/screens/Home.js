import React, { useState, useEffect, useCallback } from "react";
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

  // Helper function to load data
  const loadData = async () => {
    try {
      const db = getDBConnection();
      await createTables(db);
      const storedTasks = await getTasks(db);
      setTasks(storedTasks);
    } catch (error) {
      console.error(error);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    loadData();
  }, []);

  // REFRESH ON FOCUS
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  // FILTER LOGIC
  const filteredTasks = tasks.filter((task) => {
    const taskTitle = task.title ? task.title.toLowerCase() : "";
    const taskDesc = task.description ? task.description.toLowerCase() : "";
    const search = searchText.toLowerCase();

    const matchesSearch = taskTitle.includes(search) || taskDesc.includes(search);
    const matchesPriority = filterPriority === "all" || task.priority === filterPriority;
    const matchesStatus = filterStatus === "all" || task.status === filterStatus;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  // DELETE
  const handleDelete = (id) => {
    Alert.alert("Delete Task?", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const db = getDBConnection();
            await deleteTaskDB(db, id);
            await loadData(); // Reload from DB to ensure sync
          } catch (e) {
            console.error(e);
          }
        },
      },
    ]);
  };

  // TOGGLE STATUS
  const handleToggleStatus = async (item) => {
    const newStatus = item.status === "completed" ? "pending" : "completed";
    const completedDate = newStatus === "completed" ? new Date().toISOString() : null;

    try {
      const db = getDBConnection();
      await updateTaskDB(db, {
        ...item,
        status: newStatus,
        completedDate: completedDate,
      });
      await loadData(); // Reload to see changes
    } catch (e) {
      console.error(e);
    }
  };

  const renderItem = ({ item }) => (
    <View style={theme.card}>
      <View style={{flexDirection:'row', justifyContent:'space-between'}}>
        <Text style={theme.cardTitle}>{item.title}</Text>
        <Text style={{ fontSize: 20 }}>
          {item.priority === 'high' ? '🔴' : item.priority === 'medium' ? '🟡' : '🟢'}
        </Text>
      </View>
      
      {item.description ? <Text style={theme.cardText}>📄 {item.description}</Text> : null}
      <Text style={theme.cardText}>⏳ Status: {item.status}</Text>
      {item.dueDate ? <Text style={theme.cardText}>📅 Due: {item.dueDate}</Text> : null}

      {/* Show completed date if present */}
      {item.completedDate ? (
        <Text style={[theme.cardText, { color: '#10B981', fontWeight: 'bold' }]}>
          ✅ Completed: {new Date(item.completedDate).toLocaleDateString()}
        </Text>
      ) : null}

      <View style={theme.btnRow}>
        <TouchableOpacity
          style={[
            theme.statusBtn,
            item.status === "completed" ? theme.reopenBtn : theme.completeBtn,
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
  );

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
    {/* /* Completed Tasks Button   */}
      <TouchableOpacity
        onPress={() => navigation.navigate("completed")}
        style={theme.createBtn}
      >
        <Text style={theme.createBtnText}>📘 Completed Tasks</Text>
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
            <Text style={[theme.filterText, filterPriority === p && {color: 'white'}]}>
               {p.charAt(0).toUpperCase() + p.slice(1)}
            </Text>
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
            <Text style={[theme.filterText, filterStatus === s && {color: 'white'}]}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={renderItem}
        ListEmptyComponent={
            <Text style={{textAlign:'center', marginTop: 50, color:'#888'}}>
                No tasks found.
            </Text>
        }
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
    paddingTop: 50, // Added padding for status bar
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
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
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
    borderRadius: 8,
    flex: 1,
    marginRight: 6,
  },
  completeBtn: { backgroundColor: "#10B981" },
  reopenBtn: { backgroundColor: "#F59E0B" },
  editBtn: {
    backgroundColor: "#3B82F6",
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 6,
  },
  deleteBtn: {
    backgroundColor: "#EF4444",
    padding: 10,
    borderRadius: 8,
    flex: 1,
  },
  btnText: {
    color: "white",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 12,
  },
});

// 🌙 DARK MODE
const darkStyles = StyleSheet.create({
  ...lightStyles,
  container: { flex: 1, backgroundColor: "#0F172A", padding: 16, paddingTop: 50 },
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
  cardTitle: { color: "#fff", fontSize: 18, fontWeight: "bold", marginBottom: 6 },
  cardText: { color: "#cbd5e1", marginBottom: 4 },
  themeText: { color: "#fff" },
  filterLabel: { color: "#cbd5e1", fontWeight: "600", marginRight: 8 },
});