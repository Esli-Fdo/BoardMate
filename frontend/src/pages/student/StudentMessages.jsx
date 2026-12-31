import { useMemo, useState } from 'react'
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  Filter,
  Image as ImageIcon,
  Lock,
  MoreVertical,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
  SquarePen,
} from 'lucide-react'
import Button from '../../components/common/Button'
import { useModule3 } from '../../context/useModule3'

const threads = [
  {
    id: 'sthread-ruwan',
    name: 'Ruwan Perera',
    role: 'Owner · Green View Residence',
    property: 'Green View Residence',
    time: '10:30 AM',
    lastMessage: "I'll be available for the property viewing tomorrow at 10:00 AM.",
    verified: true,
    online: true,
    unreadCount: 0,
    initials: 'RP',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 'sthread-kasun',
    name: 'Kasun Wijesinghe',
    role: 'Maple Lodge',
    property: 'Maple Lodge',
    time: 'Yesterday',
    lastMessage: 'The deposit receipt has been confirmed',
    verified: false,
    online: false,
    unreadCount: 1,
    initials: 'KW',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 'sthread-support',
    name: 'BoardMate Support',
    role: 'Student Verification Desk',
    property: 'Verification Desk',
    time: '5 Apr',
    lastMessage: 'Your student ID verification has been approved.',
    verified: false,
    online: true,
    unreadCount: 0,
    initials: 'BM',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 'sthread-sunrise',
    name: 'Sunrise Boarding House',
    role: 'Mrs. Wickramasinghe',
    property: 'Sunrise Boarding House',
    time: '2 Apr',
    lastMessage: 'Utilities and Wi-Fi are included in the monthly rent.',
    verified: true,
    online: false,
    unreadCount: 0,
    initials: 'SB',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face',
  },
]

const initialMessages = [
  {
    id: 'sm-1',
    sender: 'landlord',
    senderName: 'Ruwan Perera',
    time: '10:15 AM',
    text: 'Hi Piyu, thank you for your interest in the Single Room at Green View Residence.',
  },
  {
    id: 'sm-2',
    sender: 'student',
    senderName: 'Piyu Hansi',
    time: '10:22 AM',
    text: 'Hi Mr. Ruwan, I wanted to confirm if the 10:00 AM viewing slot tomorrow is still available?',
  },
  {
    id: 'sm-3',
    sender: 'landlord',
    senderName: 'Ruwan Perera',
    time: '10:30 AM',
    text: "Yes, perfectly fine! I'll be available for the property viewing tomorrow at 10:00 AM. The gate security will have your student pass ready.",
  },
  {
    id: 'sm-4',
    sender: 'student',
    senderName: 'Piyu Hansi',
    time: '10:32 AM',
    text: 'That sounds great, thank you! See you tomorrow morning.',
  },
]

function ThreadAvatar({ thread, size = 'h-10 w-10' }) {
  return (
    <div className={`relative shrink-0 ${size}`}>
      <img
        src={thread.avatar}
        alt=""
        className={`${size} rounded-full border border-line object-cover`}
        onError={(event) => {
          event.currentTarget.style.display = 'none'
        }}
      />
      <span className="absolute inset-0 -z-10 flex items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
        {thread.initials}
      </span>
      {thread.online && (
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" />
      )}
    </div>
  )
}

function StudentMessages() {
  const { sharedMessages, sendStudentMessage } = useModule3()
  const [activeThreadId, setActiveThreadId] = useState(threads[0].id)
  const [searchTerm, setSearchTerm] = useState('')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [messageText, setMessageText] = useState('')
  const [messagesByThread, setMessagesByThread] = useState({
    [threads[0].id]: initialMessages,
  })

  const sharedConversation = sharedMessages.map((message) => ({
    id: message.id,
    sender: message.sender === 'student' ? 'student' : 'landlord',
    senderName: message.sender === 'student' ? 'Piyu Hansi' : 'Ruwan Perera',
    time: message.time,
    text: message.text,
  }))
  const getThreadMessages = (threadId) => {
    const messages = messagesByThread[threadId] ?? []
    return threadId === threads[0].id
      ? [...messages, ...sharedConversation]
      : messages
  }
  const activeThread =
    threads.find((thread) => thread.id === activeThreadId) ?? threads[0]
  const filteredThreads = useMemo(
    () =>
      threads.filter((thread) => {
        const matchesSearch = `${thread.name} ${thread.role}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
        return matchesSearch && (!unreadOnly || thread.unreadCount > 0)
      }),
    [searchTerm, unreadOnly],
  )
  const activeMessages = getThreadMessages(activeThreadId)

  const handleSend = (event) => {
    event.preventDefault()
    const text = messageText.trim()
    if (!text) return

    if (activeThreadId === threads[0].id) {
      sendStudentMessage(text)
    } else {
      setMessagesByThread((current) => ({
        ...current,
        [activeThreadId]: [
          ...(current[activeThreadId] ?? []),
          {
            id: `message-${Date.now()}`,
            sender: 'student',
            senderName: 'Piyu Hansi',
            time: 'Just now',
            text,
          },
        ],
      }))
    }
    setMessageText('')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-ink">Messages</h1>
          <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
            {threads.reduce((count, thread) => count + thread.unreadCount, 0)} unread
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={unreadOnly ? 'Show all conversations' : 'Show unread conversations'}
            aria-pressed={unreadOnly}
            onClick={() => setUnreadOnly((current) => !current)}
            className={`rounded-control border border-line p-2 transition-colors ${
              unreadOnly ? 'bg-primary-soft text-primary' : 'bg-white text-muted hover:bg-page'
            }`}
          >
            <Filter size={16} />
          </button>
          <button
            type="button"
            aria-label="Start a conversation"
            onClick={() => {
              setSearchTerm('')
              setUnreadOnly(false)
              setActiveThreadId(threads[0].id)
            }}
            className="rounded-control border border-line bg-white p-2 text-muted transition-colors hover:bg-page hover:text-ink"
          >
            <SquarePen size={16} />
          </button>
        </div>
      </div>

      <section className="grid min-h-[620px] grid-cols-1 overflow-hidden rounded-card border border-line bg-white shadow-card md:grid-cols-12">
        <aside className="flex min-h-72 flex-col border-b border-line bg-page md:col-span-4 md:min-h-0 md:border-b-0 md:border-r lg:col-span-4">
          <div className="border-b border-line p-4">
            <label className="relative block">
              <span className="sr-only">Search conversations</span>
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search conversations..."
                className="w-full rounded-control border border-line bg-white py-2 pl-9 pr-3 text-xs text-ink outline-none placeholder:text-muted focus:border-primary"
              />
            </label>
          </div>

          <div className="flex-1 divide-y divide-line overflow-y-auto">
            {filteredThreads.map((thread) => {
              const isActive = activeThreadId === thread.id
              const latestMessage =
                getThreadMessages(thread.id).at(-1)?.text ?? thread.lastMessage
              return (
                <button
                  key={thread.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveThreadId(thread.id)}
                  className={`relative flex w-full items-start gap-3 p-3.5 text-left transition-colors ${
                    isActive
                      ? 'border-l-4 border-l-primary bg-primary-soft/60'
                      : 'hover:bg-white'
                  }`}
                >
                  <ThreadAvatar thread={thread} />
                  <span className="min-w-0 flex-1">
                    <span className="mb-0.5 flex items-center justify-between gap-1">
                      <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-bold text-ink">
                        <span className="truncate">{thread.name}</span>
                        {thread.verified && (
                          <CheckCircle2 size={13} className="shrink-0 text-primary" />
                        )}
                      </span>
                      <span className="shrink-0 text-[10px] text-muted">{thread.time}</span>
                    </span>
                    <span className="mb-0.5 block truncate text-[11px] font-medium text-muted">
                      {thread.role}
                    </span>
                    <span
                      className={`block truncate text-[11px] ${
                        thread.unreadCount ? 'font-bold text-ink' : 'text-muted'
                      }`}
                    >
                      {latestMessage}
                    </span>
                  </span>
                  {thread.unreadCount > 0 && (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center self-center rounded-full bg-primary text-[10px] font-bold text-white">
                      {thread.unreadCount}
                    </span>
                  )}
                </button>
              )
            })}
            {filteredThreads.length === 0 && (
              <p className="p-6 text-center text-sm text-muted">
                No conversations match this filter.
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5 border-t border-line bg-white p-3 text-[11px] text-muted">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Shared local preview only
            <Lock size={12} />
          </div>
        </aside>

        <div className="flex min-h-[480px] flex-col bg-white md:col-span-8 lg:col-span-8">
          <header className="flex items-center justify-between gap-3 border-b border-line p-4">
            <div className="flex min-w-0 items-center gap-3">
              <ThreadAvatar thread={activeThread} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-sm font-bold text-ink">
                    {activeThread.name}
                  </h2>
                  {activeThread.verified && (
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary">
                      Verified Landlord
                    </span>
                  )}
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                  {activeThread.role}
                  {activeThread.online && (
                    <span className="font-medium text-primary">· Online</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <div className="hidden items-center gap-2 rounded-control border border-line bg-page px-2.5 py-1.5 text-left lg:flex">
                <Building2 size={15} className="text-primary" />
                <div>
                  <p className="text-[11px] font-bold text-ink">{activeThread.property}</p>
                  <p className="text-[10px] text-muted">Single Room · Rs. 18,500/mo</p>
                </div>
              </div>
              <button type="button" aria-label="Call contact" className="rounded-control p-2 text-muted hover:bg-page">
                <Phone size={16} />
              </button>
              <button type="button" aria-label="Property details" className="rounded-control p-2 text-muted hover:bg-page">
                <Building2 size={16} />
              </button>
              <button type="button" aria-label="More conversation options" className="rounded-control p-2 text-muted hover:bg-page">
                <MoreVertical size={16} />
              </button>
            </div>
          </header>

          <div className="mx-4 mt-4 flex items-center gap-3 rounded-card border border-line bg-page p-3">
            <span className="rounded-control bg-primary-soft p-2 text-primary">
              <CalendarCheck size={16} />
            </span>
            <div>
              <p className="text-xs font-bold text-ink">
                Viewing Request: Single Room #2B
              </p>
              <p className="text-[11px] text-muted">
                Proposed date: Tomorrow, 10:00 AM · 450m from Campus
              </p>
            </div>
          </div>

          <div
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto bg-page/40 p-5 sm:p-6"
          >
            <div className="text-center">
              <span className="rounded-full bg-warm px-3 py-1 text-[11px] font-semibold text-muted">
                Today, April 9
              </span>
            </div>
            {activeMessages.map((message) => {
              const isOwn = message.sender === 'student'
              return (
                <div
                  key={message.id}
                  className={`mb-4 flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                >
                  <div className="mb-1 flex items-center gap-2 px-1">
                    <span className="text-[11px] font-semibold text-muted">
                      {message.senderName}
                    </span>
                    <span className="text-[10px] text-muted">{message.time}</span>
                  </div>
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-card ${
                      isOwn
                        ? 'rounded-br-sm bg-primary-dark text-white'
                        : 'rounded-bl-sm border border-line bg-warm text-ink'
                    }`}
                  >
                    {message.text}
                  </p>
                </div>
              )
            })}
            {activeMessages.length === 0 && (
              <p className="py-12 text-center text-sm text-muted">
                Start the conversation by sending a message.
              </p>
            )}
          </div>

          <div className="border-t border-line bg-white p-4">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-muted">
                <button type="button" aria-label="Attach a file" className="rounded-control p-1.5 hover:bg-page">
                  <Paperclip size={16} />
                </button>
                <button type="button" aria-label="Attach an image" className="rounded-control p-1.5 hover:bg-page">
                  <ImageIcon size={16} />
                </button>
                <button type="button" aria-label="Add emoji" className="hidden rounded-control p-1.5 hover:bg-page sm:block">
                  <Smile size={16} />
                </button>
              </div>
              <label className="sr-only" htmlFor="student-message">
                Type a message
              </label>
              <input
                id="student-message"
                type="text"
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder="Type a message..."
                className="min-w-0 flex-1 rounded-card border border-line bg-warm px-4 py-2.5 text-xs text-ink outline-none placeholder:text-muted focus:border-primary focus:bg-white"
              />
              <Button
                type="submit"
                size="sm"
                leftIcon={Send}
                disabled={!messageText.trim()}
                aria-label="Send message"
              >
                <span className="sr-only">Send</span>
              </Button>
            </form>
            <p className="mt-2 flex items-center justify-center gap-1 text-[10px] text-muted">
              <Lock size={11} />
              Keep payments and personal details secure in BoardMate.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default StudentMessages
