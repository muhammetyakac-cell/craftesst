'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, User } from 'lucide-react'
import { sendMessage, getChatMessages } from '@/app/actions/chat'
import { useTranslation } from '@/components/providers/I18nProvider'

interface ChatBoxProps {
  roomId: string;
  currentUserId: string;
  otherPartyName: string;
}

export function ChatBox({ roomId, currentUserId, otherPartyName }: ChatBoxProps) {
  const { t } = useTranslation()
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

    const optimisticMsg = {
      id: `optimistic-${Date.now()}`,
      sender_id: currentUserId,
      message_text: text,
      created_at: new Date().toISOString(),
      _optimistic: true,
    }
    setMessages(prev => [...prev, optimisticMsg])

    const res = await sendMessage(roomId, text)
    if (!res.success) {
      setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id))
      setNewMessage(text) // Geri yükle
      const { toast } = await import('sonner')
      toast.error(t('chat.sendError') || "Mesaj gönderilemedi: " + res.error)
    } else if (res.message) {
       setMessages(prev => prev.map(m => m.id === optimisticMsg.id ? res.message : m))
    }
    setSending(false)
  }

  return (
    <div className="flex flex-col h-[500px] border border-border rounded-xl bg-card overflow-hidden shadow-sm">
      <div className="px-4 py-3 bg-muted/30 border-b border-border flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <User className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground text-sm">{otherPartyName}</h3>
          <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
            {t('chat.chatOpen')}
          </p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background" ref={scrollRef}>
        {loading ? (
          <div className="flex justify-center items-center h-full text-sm text-muted-foreground">{t('chat.loadingMessages')}</div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center items-center h-full text-sm text-muted-foreground text-center">
            <div>
              <p>{t('chat.noMessages')}</p>
              <p className="mt-1">{t('chat.startChat')}</p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_id === currentUserId
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-4`}>
                <span className="text-[11px] font-semibold text-muted-foreground mb-1 px-1">
                  {isMe ? 'Ben' : otherPartyName}
                </span>
                <div 
                  className={`max-w-[80%] px-4 py-2 text-sm ${
                    isMe 
                      ? 'bg-primary text-primary-foreground rounded-2xl rounded-tr-sm' 
                      : 'bg-card border border-border text-card-foreground rounded-2xl rounded-tl-sm shadow-sm'
                  } ${msg._optimistic ? 'opacity-60' : ''}`}
                >
                  {msg.message_text}
                </div>
                <span className="text-[10px] text-muted-foreground mt-1 px-1">
                  {new Date(msg.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            )
          })
        )}
      </div>

      <div className="p-3 bg-card border-t border-border">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input 
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            placeholder="Mesajınızı yazın..." 
            className="flex-1 rounded-full border-border bg-muted/30 focus-visible:ring-primary"
            disabled={sending}
          />
          <Button 
            type="submit" 
            size="icon" 
            className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 h-11 w-11 transition-all duration-fast hover:-translate-y-0.5 active:scale-95"
            disabled={sending || !newMessage.trim()}
            aria-label={t('a11y.sendMessage') || 'Mesaj Gönder'}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      </div>
    </div>
  )
}
