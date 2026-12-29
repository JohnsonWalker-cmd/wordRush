import { useState } from "react";
import { TextInput } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react-native";
import { Button, Row, Card, T, useColors } from "./ui";
import { db, identity } from "./auth";
type Standing = {
  position: number;
  username: string;
  country_code: string;
  points: number;
  mine: boolean;
};
export function flag(code: string) {
  return Array.from(code.toUpperCase())
    .map((s) => String.fromCodePoint(s.charCodeAt(0) + 127397))
    .join("");
}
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
  const style = {
    color: c.ink,
    backgroundColor: c.soft,
    padding: 14,
    borderRadius: 14,
  };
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
          {["Classic", "Weekly", "Daily"].map((p) => (
            <Button
              key={p}
              label={p === "Classic" ? "Classic · All time" : p}
              quiet={p !== period}
              onPress={() => set(p)}
            />
          ))}
          <TextInput
            accessibilityLabel="Country code"
            placeholder="Country code · All"
            placeholderTextColor={c.muted}
            style={style}
            maxLength={2}
            value={country}
            onChangeText={filter}
          />
          <TextInput
            accessibilityLabel="Search players"
            placeholder="Find a username"
            placeholderTextColor={c.muted}
            style={style}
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
            <Row key={p.username}>
              <T color={c.accent}>#{p.position}</T>
              <T numberOfLines={1} style={{ flex: 1 }} heavy>
                {flag(p.country_code)} {p.username}
                {p.mine ? " (you)" : ""}
              </T>
              <T>{p.points} pts</T>
            </Row>
          ))
      )}
    </Card>
  );
}
