import { useState } from "react";
import { View, Text, TextInput, FlatList, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useCustomerStore } from "../../store/customerStore";
import CustomerCard from "../../components/CustomerCard";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, spacing } from "../../constants/theme";

export default function CustomersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const customers = useCustomerStore((s) => s.customers);
  const loading = useCustomerStore((s) => s.loading);
  const error = useCustomerStore((s) => s.error);
  const loadCustomers = useCustomerStore((s) => s.loadCustomers);

  const text = search.trim().toLowerCase();
  const filtered = customers.filter(
    (c) => c.name.toLowerCase().includes(text) || c.phone.includes(text)
  );

  if (loading && customers.length === 0) return <LoadingScreen />;

  return (
    <View style={styles.screen}>
      <TextInput
        style={styles.search}
        value={search}
        onChangeText={setSearch}
        placeholder="Search by name or phone"
        placeholderTextColor={colors.muted}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      {/* FlatList only renders the rows on screen, so long lists stay fast */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CustomerCard
            customer={item}
            onPress={() => router.push({ pathname: "/customer/[id]", params: { id: item.id } })}
          />
        )}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={loadCustomers}
        ListEmptyComponent={
          <EmptyState
            message={search ? "No customers match your search." : "No customers yet. Tap + to add one."}
          />
        }
      />

      {/* Floating add button */}
      <Pressable style={styles.fab} onPress={() => router.push("/customer-form")}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  search: {
    backgroundColor: colors.white,
    margin: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.danger, marginHorizontal: spacing.md },
  list: { padding: spacing.md, paddingTop: spacing.sm, paddingBottom: 100 },
  fab: {
    position: "absolute",
    right: spacing.lg,
    bottom: spacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },
  fabText: { color: colors.white, fontSize: 32, lineHeight: 36 },
});