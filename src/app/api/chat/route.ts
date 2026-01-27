import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // In a real app, you would call OpenAI/Claude/Ollama here.
    // We'll simulate a streaming response for now.

    const lastMessage = messages[messages.length - 1].content;
    const responseText = `Sizning "${lastMessage}" xabaringizga javoban: Men AI yordamchisiman. Bu Open-WebUI interfeysiga o'xshash qilib yaratilgan veb-ilova.`;

    // Create a readable stream
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const words = responseText.split(" ");
        for (const word of words) {
          controller.enqueue(encoder.encode(word + " "));
          await new Promise((resolve) => setTimeout(resolve, 100)); // Simulate delay
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Xatolik yuz berdi" }, { status: 500 });
  }
}
