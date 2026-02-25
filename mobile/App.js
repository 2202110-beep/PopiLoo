import { StatusBar } from "expo-status-bar";
import AppNavigator from "./src/navigation/AppNavigator";
import { AuthProvider } from "./src/context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" backgroundColor="#1a1a2e" />
      <AppNavigator />
    </AuthProvider>
  );
}
