import { Linking } from "react-native";
import { Card, Page, T, useColors } from "../src/ui";
const contact = "sakajohnson1@gmail.com";
const sections: [string, string[]][] = [
  [
    "What we collect",
    [
      "If you create an account: your email address, password, username and country. Our sign-in provider stores the password in protected form, and we cannot read it.",
      "If you play ranked games: your answers, response times, scores, XP and streaks.",
      "If you play as a guest: your games stay on your device and are not sent to us.",
    ],
  ],
  [
    "What other people can see",
    [
      "Your username, country, scores and leaderboard position are public. Your email address is never shown to other players.",
    ],
  ],
  [
    "What stays on your device",
    [
      "Your settings, saved words, latest 100 games and sign-in session are stored on your device. Saved words and past games remain after you sign out, so anyone using the device can see them.",
    ],
  ],
  [
    "How we use it",
    [
      "We use this information to run your account, check ranked games, show leaderboards and keep play fair. We do not sell it, show adverts or use advertising trackers.",
    ],
  ],
  [
    "Who processes it",
    [
      "Supabase provides our accounts and database. Our website host and email provider also handle technical data, such as IP addresses and the messages we send you, to deliver the service.",
    ],
  ],
  [
    "Your choices",
    [
      "You can change your username and country on the Account page. You can also permanently delete your account there, which removes your profile, ranked games and scores.",
      "To remove data saved on your device, clear this site's data in your browser, or uninstall the app.",
    ],
  ],
];
export default function Privacy() {
  const c = useColors();
  return (
    <Page title="Privacy policy" back>
      <T color={c.muted}>Last updated 30 December 2026</T>
      {sections.map(([title, lines]) => (
        <Card key={title}>
          <T heavy size={18} accessibilityRole="header">
            {title}
          </T>
          {lines.map((line) => (
            <T key={line} size={15} style={{ lineHeight: 22 }}>
              {line}
            </T>
          ))}
        </Card>
      ))}
      <Card>
        <T heavy size={18} accessibilityRole="header">
          Contact
        </T>
        <T size={15}>Questions about your data? Email us:</T>
        <T
          heavy
          color={c.accent}
          accessibilityRole="link"
          onPress={() => Linking.openURL(`mailto:${contact}`).catch(() => {})}
          style={{ paddingVertical: 10 }}
        >
          {contact}
        </T>
      </Card>
    </Page>
  );
}
