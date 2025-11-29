import React,{useEffect} from 'react';
import { Provider } from 'react-redux';
import RouteNavigation from './src/natigations/RouteNavigation';
import { store } from './src/store/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setTasksFromStorage } from './src/store/taskSlice';
const { dispatch } = store;

export default function App() {

  useEffect(() => {
    const loadTasks = async () => {
      const stored = await AsyncStorage.getItem("TASKS");
      if (stored) {
        dispatch(setTasksFromStorage(JSON.parse(stored)));
      }
    };

    loadTasks();
  }, []);
  return (
    <Provider store={store}>
      <RouteNavigation />
    </Provider>
  );
}
