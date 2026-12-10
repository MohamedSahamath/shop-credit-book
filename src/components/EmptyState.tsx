import { View, Text, StyleSheet } from "react-native";
import { colors, spacing } from "../constants/theme";

export default function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.xl, alignItems: "center" },
  text: { color: colors.muted, fontSize: 15, textAlign: "center" },
});