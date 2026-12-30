import { useState } from "react";
import { Pressable, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react-native";
import { CountryPicker } from "./country";
import { Button, Field, Row, Card, T, purple, useColors } from "./ui";
import { flag } from "./countries";
import { db, identity } from "./auth";
type Standing = {
  position: number;
  username: string;
  country_code: string;
  points: number;
  mine: boolean;
};
export function Board({ preview = false }: { preview?: boolean }) {
  const [period, set] = useState("Classic"),
    [country, filter] = useState(""),
    [needle, search] = useState("");
  const id = identity((s) => s.id),
    c = useColors();
  const q = useQuery({
    queryKey: ["standings", period, country, needle, id],
    enabled: !!db,
    retry: 1,
    queryFn: async () => {
      const res = await db!
        .rpc("standings", { period, country, needle })
        .throwOnError();
      return (res.data as Standing[]).sort((a, b) => a.position - b.position);
    },
  });
  if (!db)
    return preview ? null : (
      <Card>
        <T>
          Worldwide scores require a Supabase connection. Local scores stay on
          this device.
        </T>
      </Card>
    );
  return (
    <Card>
      <Row>
        <Row>
          <Trophy color={c.accent} />
          <T heavy size={20}>
            Worldwide
          </T>
        </Row>
        <Button quiet label="Refresh" onPress={() => q.refetch()} />
      </Row>
      {!preview && (
        <>
          <View
            accessibilityRole="tablist"
            style={{
              flexDirection: "row",
              padding: 4,
              borderRadius: 15,
              backgroundColor: c.soft,
            }}
          >
            {["Classic", "Weekly", "Daily"].map((p) => (
              <Pressable
                key={p}
                accessibilityRole="tab"
                accessibilityState={{ selected: p === period }}
                onPress={() => set(p)}
                style={{
                  flex: 1,
                  minHeight: 44,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 12,
                  backgroundColor: p === period ? purple : "transparent",
                }}
              >
                <T heavy size={15} color={p === period ? "white" : c.accent}>
                  {p}
                </T>
              </Pressable>
            ))}
          </View>
          <T size={13} color={c.muted}>
            {period === "Classic"
              ? "Best ranked Classic scores of all time"
              : period === "Weekly"
                ? "Best ranked Classic scores this week (UTC)"
                : "Today's Daily Challenge scores (UTC)"}
          </T>
          <CountryPicker all value={country} onChange={filter} />
          <Field
            label="Search players"
            placeholder="Find a username"
            value={needle}
            onChangeText={search}
          />
        </>
      )}
      {q.isPending ? (
        <T>Loading scores…</T>
      ) : q.isError ? (
        <T>Could not load rankings. Check your connection and refresh.</T>
      ) : !q.data.length ? (
        <T>No verified results here yet.</T>
      ) : (
        q.data
          .filter((p) => !preview || p.position <= 3 || p.mine)
          .map((p) => (
            <View
              key={p.username}
              style={{
                padding: 10,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: p.mine ? c.accent : "transparent",
                backgroundColor: p.mine ? c.soft : "transparent",
              }}
            >
              <Row>
                <T color={c.accent}>#{p.position}</T>
                <T numberOfLines={1} style={{ flex: 1 }} heavy>
                  {flag(p.country_code)} {p.username}
                  {p.mine ? " (you)" : ""}
                </T>
                <T>{p.points} pts</T>
              </Row>
            </View>
          ))
      )}
    </Card>
  );
}
