import { useState } from "react";
import { Text, StyleSheet, ScrollView } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import Input from "../components/Input";
import Button from "../components/Button";
import { useCustomerStore } from "../store/customerStore";
import { colors, spacing } from "../constants/theme";

export default function CustomerFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const existing = useCustomerStore((s) => s.customers.find((c) => c.id === id));
  const addCustomer = useCustomerStore((s) => s.addCustomer);
  const updateCustomer = useCustomerStore((s) => s.updateCustomer);
  const saving = useCustomerStore((s) => s.saving);
  const error = useCustomerStore((s) => s.error);

  const isEdit = !!existing;
  const [name, setName] = useState(existing?.name ?? "");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [formError, setFormError] = useState("");

  const handleSave = async () => {
    if (!name.trim()) {
      setFormError("Please enter the customer's name.");
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setFormError("Phone number must be 10 digits (e.g. 0771234567).");
      return;
    }
    setFormError("");

    const data = { name: name.trim(), phone: phone.trim(), note: note.trim() };
    const success = existing
      ? await updateCustomer(existing.id, data)
      : await addCustomer(data);

    if (success) router.back();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: isEdit ? "Edit Customer" : "New Customer" }} />

      <Input label="Name" value={name} onChangeText={setName} placeholder="e.g. Kamal Perera" />
      <Input
        label="Phone"
        value={phone}
        onChangeText={setPhone}
        placeholder="0771234567"
        keyboardType="phone-pad"
        maxLength={10}
      />
      <Input
        label="Note (optional)"
        value={note}
        onChangeText={setNote}
        placeholder="e.g. Lives near the temple"
        multiline
      />

      {(formError || error) && <Text style={styles.error}>{formError || error}</Text>}

      <Button title={isEdit ? "Save Changes" : "Add Customer"} onPress={handleSave} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md },
  error: { color: colors.danger, marginBottom: spacing.sm },
});