import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  getDBConnection,
  getTasks,
} from "../database/Database";

export default function CompletedTask({ navigation }) {
  const [completedTasks, setCompletedTasks] = useState([]);

  const loadCompleted = async () => {
    try {
      const db = getDBConnection();
      const allTasks = await getTasks(db);

      // Filter only completed tasks
      const filtered = allTasks.filter(t => t.status === "completed");

      setCompletedTasks(filtered);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadCompleted();
  }, []);

  // Reload whenever screen focuses
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadCompleted);
    return unsubscribe;
  }, [navigation]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title}</Text>

      {item.description ? (
        <Text style={styles.desc}>📄 {item.description}</Text>
      ) : null}

      {item.completedDate ? (
        <Text style={[styles.completed]}>
          ✅ Completed: {new Date(item.completedDate).toLocaleDateString()}
        </Text>
      ) : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Completed Tasks</Text>

      <FlatList
        data={completedTasks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>No completed tasks yet.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 40, backgroundColor: "#F3F4F6" },
  heading: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#777",
    fontSize: 16,
  },
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 6 },
  desc: { color: "#444", marginBottom: 6 },
  completed: {
    color: "#10B981",
    fontWeight: "bold",
    marginTop: 4,
  },
});
