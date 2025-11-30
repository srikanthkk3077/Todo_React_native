import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/Resiter";
import HomeScreen from "../screens/Home";
import CreateTask from "../screens/CreateTask";
import CompletedTask from "../screens/ComplectedTask";

const Stack = createNativeStackNavigator();

export default function RouteNavigation() {
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const checkLogin = async () => {
      const email = await AsyncStorage.getItem("userEmail");
      if (email) {
        setLoggedIn(true); // user already registered & logged in
      }
      setLoading(false);
    };
    checkLogin();
  }, []);

  if (loading) return null; // prevent flicker

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* If logged in → start at Home. If not → start at Register */}
       {loggedIn ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="CreateTask" component={CreateTask} />
            <Stack.Screen name="completed" component={CompletedTask} /> 
          </>
        ) : (
          <>
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="CreateTask" component={CreateTask} />
            <Stack.Screen name="completed" component={CompletedTask} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
