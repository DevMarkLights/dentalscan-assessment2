"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";

export default function Messages({messagingOpen,setMessagingOpen, inputRef, threadId}) {
    const [messages,setMessages] = useState<string[]>([])


    async function sendMessage(){
        var message = inputRef.current.value
        var sender = 'client1'
        var url = window.location.href
        try {
            const response = await fetch(`${url}api/messaging`,{
            method: 'POST',
            body: JSON.stringify({threadId: threadId.current, content: message, sender: sender})
            })
        } catch(err){
            console.log(err)
        }

        getMessages()
    }

    async function getMessages(){
        var url = window.location.href
        const response = await fetch(`${url}api/messaging?threadId=${threadId.current}`,{
        method: 'GET',
        })

        var body = await response.json()
        setMessages(body.messages)
    }

    useEffect(()=>{
        getMessages()
    },[])

    return(
        <div className="absolute right-5 top-[100px] bg-gray-100 text-black w-[40vw] h-[80vh] z-99">
          <div className="flex flex-row justify-between mx-2">
            <p>MESSAGES</p>
            <p className="hover:cursor-pointer" onClick={() => setMessagingOpen(false)}>X</p>
          </div>
          <p className="border-4 boder-black w-[100%]"></p>
          <textarea value={messages.join("\n")} readOnly className="w-[100%] h-[90%] resize-none"></textarea>
          
          <div className="flex flex-row justify-between absolute bottom-1 w-[100%]">
            <input ref={inputRef} className="w-[90%] p-2" placeholder="type you message"></input>
            <button className="ml-1 border-1 border-black p-1 bg-blue-500 rounded-md" onClick={() => sendMessage()}>Send</button>
          </div>
        </div>
    )
}
