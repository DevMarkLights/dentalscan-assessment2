import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * CHALLENGE: MESSAGING SYSTEM
 * 
 * Your goal is to build a basic communication channel between the Patient and Dentist.
 * 1. Implement the POST handler to save a new message into a Thread.
 * 2. Implement the GET handler to retrieve message history for a given thread.
 * 3. Focus on data integrity and proper relations.
 */

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const threadId = searchParams.get("threadId");

  if (threadId == null) {
    return NextResponse.json({ error: "Missing threadId" }, { status: 400 });
  }

  // TODO: Fetch messages for this thread
  let messages = []; // fetch from prisma
  const thread = await prisma.thread.findUnique({
    where: {id: threadId}, 
    include: {messages: true}
  }).catch((err) => {
    console.error(`Failed to find threadID: ${threadId}`, err);
    return null
  });

  messages = thread?.messages ?? [];
  for(var i = 0; i < messages.length; i++ ){
    messages[i] = messages[i].sender+ ': '+messages[i].content
  }
  
  return NextResponse.json({ messages });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { threadId, content, sender } = body;

    if (threadId == null || content == null || sender == null) {
      return NextResponse.json({ error: "Missing threadId or content or sender" }, { status: 400 });
    }

    let thread = await prisma.thread.findUnique({ where: { id: threadId } });

    if(thread ==  null){
      //create thread
      thread = await prisma.thread.create({
        data: { id: threadId, patientId: sender }
      }).catch((err) => {
        console.error('Failed to create a new thread', err)
        return null
      })
    }

    if (thread == null){
      return NextResponse.json({ ok: false , message: 'Failed to create a new thread'}, {status: 500});
    }

    const message = await prisma.message.create({
      data:{
        threadId: threadId,
        content: content,
        sender: sender
      }
    })

    // TODO: Save message to database
    // console.log(`[STUB] New message in thread ${threadId}: ${content}`);

    return NextResponse.json({ ok: true , message: content});
  } catch (err) {
    console.error("Messaging API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
