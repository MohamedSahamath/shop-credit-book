import { View, Text, StyleSheet } from "react-native";
import { useAuthStore } from "../../store/authStore";
import { useCustomerStore } from "../../store/customerStore";
import { useEntryStore } from "../../store/entryStore";
import Button from "../../components/Button";
import { confirmAction } from "../../utils/confirm";
import { colors, spacing } from "../../constants/theme";

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const customerCount = useCustomerStore((s) => s.customers.length);
  const resetCustomers = useCustomerStore((s) => s.reset);
  const resetEntries = useEntryStore((s) => s.reset);

  const handleLogout = () => {
    confirmAction("Log out", "Do you want to log out?", "Log out", async () => {
      await logout();
      resetCustomers();
      resetEntries();
    });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🏪</Text>
        </View>
        <Text style={styles.shopName}>{user?.displayName || "My Shop"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.stat}>{customerCount} customers</Text>
      </View>

      <Button title="Log Out" variant="danger" onPress={handleLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: "center",
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  avatarText: { fontSize: 40 },
  shopName: { fontSize: 22, fontWeight: "700", color: colors.text },
  email: { fontSize: 15, color: colors.muted, marginTop: spacing.xs },
  stat: { fontSize: 14, color: colors.primary, marginTop: spacing.sm, fontWeight: "600" },
});