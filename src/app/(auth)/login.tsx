import { useEffect, useState } from "react";
import { Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { useAuthStore } from "../../store/authStore";
import { colors, spacing } from "../../constants/theme";

export default function LoginScreen() {
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");

  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleLogin = () => {
    if (!email.trim() || !password) {
      setFormError("Please enter your email and password.");
      return;
    }
    setFormError("");
    login(email.trim(), password);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.logo}>📒</Text>
          <Text style={styles.title}>Shop Credit Book</Text>
          <Text style={styles.subtitle}>Log in to manage your customers</Text>

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
          />

          {(formError || error) && <Text style={styles.error}>{formError || error}</Text>}

          <Button title="Log In" onPress={handleLogin} loading={loading} />

          <Text style={styles.footer}>
            Don't have an account?{" "}
            <Link href="/register" style={styles.link}>
              Register
            </Link>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.lg },
  logo: { fontSize: 56, textAlign: "center" },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.primary,
    textAlign: "center",
    marginTop: spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  error: { color: colors.danger, marginBottom: spacing.sm, textAlign: "center" },
  footer: { textAlign: "center", marginTop: spacing.lg, color: colors.muted },
  link: { color: colors.primary, fontWeight: "700" },
});