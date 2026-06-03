'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, User } from 'lucide-react'
import { sendMessage, getChatMessages } from '@/app/actions/chat'

interface ChatBoxProps {
  roomId: string;
  currentUserId: string;
  otherPartyName: string;
}

export function ChatBox({ roomId, currentUserId, otherPartyName }: ChatBoxProps) {
  const supabase = createClient()
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Odaya ait ilk mesajları yükleme
  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true)
      const res = await getChatMessages(roomId)
      if (res.success && res.messages) {
        setMessages(res.messages)
      }
      setLoading(false)
    }
    fetchMessages()
  }, [roomId])

  // Realtime Abonelik
  useEffect(() => {
    const channel = supabase.channel(`chat_room_${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${roomId}`,
      }, (payload) => {
        const newMsg = payload.new
        // Kendimizin attığı mesajlar zaten handleSend de ekleniyor olabilir (optimizasyon),
        // ama biz burada duplicate olmaması için state check yapmıyoruz, doğrudan listeye ekliyoruz,
        // react key prop ile çözülecek. Daha basit olması için doğrudan ekle:
        setMessages((prev) => {
          if (prev.find(m => m.id === newMsg.id)) return prev;
          return [...prev, newMsg]
        })
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [roomId, supabase])

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    setSending(true)
    const text = newMessage
    setNewMessage('') // Hemen temizle, UX açısından

    const res = await sendMessage(roomId, text)
    if (!res.success) {
      alert("Mesaj gönderilemedi: " + res.error)
      setNewMessage(text) // Geri yükle
    } else if (res.message) {
       // Optimistic update olarak realtime zaten yakalayacak
       // ama biz yine de anında eklemek istersek yapabiliriz
       setMessages(prev => {
         if (prev.find(m => m.id === res.message.id)) return prev;
         return [...prev, res.message]
       })
    }
    setSending(false)
  }

  return (
    <div className="flex flex-col h-[500px] border border-gray-200 rounded-xl bg-white overflow-hidden shadow-sm">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
          <User className="h-4 w-4 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">{otherPartyName}</h3>
          <p className="text-xs text-green-600 font-medium">Sohbet Açık</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50" ref={scrollRef}>
        {loading ? (
          <div className="flex justify-center items-center h-full text-sm text-gray-400">Mesajlar yükleniyor...</div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center items-center h-full text-sm text-gray-400 text-center">
            Henüz mesaj yok.<br/>Sohbete başlamak için aşağıdan mesaj gönderin.
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_id === currentUserId
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-4`}>
                <span className="text-[11px] font-semibold text-gray-500 mb-1 px-1">
                  {isMe ? 'Ben' : otherPartyName}
                </span>
                <div 
                  className={`max-w-[80%] px-4 py-2 text-sm ${
                    isMe 
                      ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm' 
                      : 'bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-tl-sm shadow-sm'
                  }`}
                >
                  {msg.message_text}
                </div>
                <span className="text-[10px] text-gray-400 mt-1 px-1">
                  {new Date(msg.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            )
          })
        )}
      </div>

      <div className="p-3 bg-white border-t border-gray-200">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input 
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            placeholder="Mesajınızı yazın..." 
            className="flex-1 rounded-full border-gray-300 bg-gray-50 focus-visible:ring-blue-500"
            disabled={sending}
          />
          <Button 
            type="submit" 
            size="icon" 
            className="rounded-full bg-blue-600 hover:bg-blue-700 shrink-0 h-10 w-10"
            disabled={sending || !newMessage.trim()}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}
