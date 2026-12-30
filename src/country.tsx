import { useState } from "react";
import { FlatList, Modal, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check, ChevronDown, X } from "lucide-react-native";
import { countries, findCountries, flag, type Country } from "./countries";
import { Field, Row, T, useColors } from "./ui";
export function CountryPicker({
  value,
  onChange,
  label = "Country",
  all = false,
}: {
  value: string;
  onChange: (code: string) => void;
  label?: string;
  all?: boolean;
}) {
  const c = useColors();
  const [open, show] = useState(false),
    [needle, search] = useState("");
  const everywhere: Country = { code: "", name: "All countries" };
  const chosen =
    countries.find((x) => x.code === value) ||
    (all && !value ? everywhere : undefined);
  // Older profiles may hold a code outside the list. ZZ means not chosen yet.
  const unlisted = !chosen && value !== "ZZ" ? value : "";
  const text = (x: Country) => (x.code ? flag(x.code) : "🌍") + "  " + x.name;
  const close = () => {
    show(false);
    search("");
  };
  return (
    <View style={{ gap: 6 }}>
      <T size={14}>{label}</T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${chosen?.name || unlisted || "not selected"}`}
        onPress={() => show(true)}
        style={{
          backgroundColor: c.card,
          borderColor: c.soft,
          borderWidth: 2,
          borderRadius: 15,
          padding: 14,
        }}
      >
        <Row>
          <T
            numberOfLines={1}
            size={17}
            style={{ flex: 1 }}
            color={chosen || unlisted ? c.ink : c.muted}
          >
            {chosen ? text(chosen) : unlisted || "Choose your country"}
          </T>
          <ChevronDown color={c.muted} />
        </Row>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
          <View
            style={{
              flex: 1,
              width: "100%",
              maxWidth: 560,
              alignSelf: "center",
              padding: 19,
              gap: 14,
            }}
          >
            <Row>
              <T heavy size={24}>
                {label}
              </T>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close country list"
                hitSlop={12}
                onPress={close}
              >
                <X color={c.ink} />
              </Pressable>
            </Row>
            <Field
              label="Search countries"
              placeholder="Start typing a name"
              value={needle}
              onChangeText={search}
            />
            <FlatList
              style={{ flex: 1 }}
              keyboardShouldPersistTaps="handled"
              data={[
                ...(all && !needle.trim() ? [everywhere] : []),
                ...findCountries(needle),
              ]}
              keyExtractor={(x) => x.code || "all"}
              ListEmptyComponent={<T>No matching country.</T>}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                  accessibilityState={{ selected: item.code === value }}
                  onPress={() => {
                    onChange(item.code);
                    close();
                  }}
                  style={{
                    minHeight: 50,
                    justifyContent: "center",
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    backgroundColor:
                      item.code === value ? c.soft : "transparent",
                  }}
                >
                  <Row>
                    <T style={{ flex: 1 }}>{text(item)}</T>
                    {item.code === value && <Check color={c.accent} />}
                  </Row>
                </Pressable>
              )}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
