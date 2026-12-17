import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Untis – Block Breaker mit 2.000 Leveln" },
      {
        name: "description",
        content:
          "Untis: Block Breaker mit 2.000 Leveln, 12 monatlichen Seasons, Bossen, Season-Shop und KI-Lern-Quiz.",
      },
      { property: "og:title", content: "Untis – Block Breaker mit 2.000 Leveln" },
      {
        property: "og:description",
        content: "12 monatliche Seasons, Bosse, exklusive Shop-Items und ein KI-Lern-Quiz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Das Spiel ist eine eigenständige Seite unter /untis/game.html und füllt hier den ganzen Bildschirm.
function Index() {
  return (
    <main className="fixed inset-0 bg-black">
      <h1 className="sr-only">Untis – Block Breaker</h1>
      <iframe
        src="/untis/game.html"
        title="Untis – Block Breaker"
        className="h-full w-full border-0"
        allow="fullscreen; clipboard-read; clipboard-write; camera"
      />
    </main>
  );
}
