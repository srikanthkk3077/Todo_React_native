import { createSlice } from "@reduxjs/toolkit";

const taskSlice = createSlice({
  name: "tasks",
  initialState: {
    list: [],
  },
  reducers: {
    addTask: (state, action) => {
      state.list.push({ id: Date.now(), ...action.payload });
    },
    updateTask: (state, action) => {
      const index = state.list.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.list[index] = action.payload;
      }
    },
    deleteTask: (state, action) => {
      state.list = state.list.filter(t => t.id !== action.payload);
    },
     setTasksFromStorage: (state, action) => {
      state.list = action.payload;
    },
    toggleStatus: (state, action) => {
      const index = state.list.findIndex(t => t.id === action.payload);
      if (index !== -1) {
        state.list[index].status =
          state.list[index].status === "pending" ? "completed" : "pending";
      } 
    },
  },
});

export const { addTask, updateTask, deleteTask,setTasksFromStorage,toggleStatus } = taskSlice.actions;
export default taskSlice.reducer;
