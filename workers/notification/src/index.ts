export type Channel = "in_app" | "email" | "push" | "whatsapp";

export function notify(input: { userId: string; channel: Channel; title: string; body: string }) {
  return { ...input, status: "queued" as const };
}
