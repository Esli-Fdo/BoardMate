import { useState } from 'react'
import {
  Check,
  CheckCheck,
  FileText,
  Filter,
  LockKeyhole,
  MoreVertical,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
} from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import { useModule3 } from '../../context/useModule3'

const ownerName = 'Ruwan Perera'

const conversations = [
  {
    id: 'piyu',
    name: 'Piyu Hansi',
    initials: 'PH',
    property: 'Sunrise Boarding House',
    room: 'Room 108',
    preview: 'Hi Mr. Perera, is it possible to check the AC tomorrow?',
    time: '10:45 AM',
    tenantId: 'STU-2024-0199',
    online: true,
    verified: true,
    needsReply: false,
    avatar: 'bg-primary text-white',
  },
  {
    id: 'dinuka',
    name: 'Dinuka Silva',
    initials: 'DS',
    property: 'Greenfield Lodge',
    room: 'Rm 04',
    preview: 'Sent the rent slip via banking app, thanks!',
    time: 'Yesterday',
    tenantId: 'STU-2024-0211',
    online: false,
    verified: true,
    needsReply: true,
    avatar: 'bg-stone-200 text-muted',
  },
  {
    id: 'kasun',
    name: 'Kasun Alwis',
    initials: 'KA',
    property: 'Sunrise House',
    room: 'Rm 202',
    preview: 'When is the next inspection scheduled?',
    time: 'Apr 10',
    tenantId: 'STU-2024-0185',
    online: false,
    verified: true,
    needsReply: true,
    avatar: 'bg-stone-200 text-muted',
  },
  {
    id: 'nadeesha',
    name: 'Nadeesha Jayawardena',
    initials: 'NJ',
    property: 'Lakeview Annex',
    room: 'Studio B',
    preview: 'Thank you for the quick maintenance fix.',
    time: 'Apr 08',
    tenantId: 'STU-2024-0164',
    online: false,
    verified: true,
    needsReply: false,
    avatar: 'bg-stone-200 text-muted',
  },
  {
    id: 'kaveen',
    name: 'Kaveen Senanayake',
    initials: 'KS',
    property: 'Sunrise House',
    room: 'Rm 105',
    preview: 'Could you send the electricity bill copy?',
    time: 'Apr 05',
    tenantId: 'STU-2024-0140',
    online: false,
    verified: true,
    needsReply: true,
    avatar: 'bg-stone-200 text-muted',
  },
]

const initialMessages = {
  piyu: [
    {
      id: 'piyu-1',
      sender: 'tenant',
      name: 'Piyu Hansi',
      time: '10:30 AM',
      text: 'Good morning Mr. Ruwan, hope you are well. Just wanted to follow up regarding the air conditioning unit in Room 108.',
    },
    {
      id: 'piyu-2',
      sender: 'owner',
      name: ownerName,
      time: '10:38 AM',
      text: 'Good morning Piyu! Yes, the technician has been assigned and is scheduled to visit tomorrow morning between 10 AM and 12 PM.',
      delivery: 'Delivered',
    },
    {
      id: 'piyu-3',
      sender: 'tenant',
      name: 'Piyu Hansi',
      time: '10:42 AM',
      text: 'That sounds great, thank you so much! I will make sure I am in the room.',
    },
    {
      id: 'piyu-4',
      sender: 'owner',
      name: ownerName,
      time: '10:45 AM',
      text: 'Perfect. Please let me know once he arrives. Have a nice day!',
      delivery: 'Read',
    },
  ],
  dinuka: [
    {
      id: 'dinuka-1',
      sender: 'tenant',
      name: 'Dinuka Silva',
      time: 'Yesterday',
      text: 'Sent the rent slip via banking app, thanks!',
    },
  ],
  kasun: [
    {
      id: 'kasun-1',
      sender: 'tenant',
      name: 'Kasun Alwis',
      time: 'Apr 10',
      text: 'When is the next inspection scheduled?',
    },
  ],
  nadeesha: [
    {
      id: 'nadeesha-1',
      sender: 'tenant',
      name: 'Nadeesha Jayawardena',
      time: 'Apr 08',
      text: 'Thank you for the quick maintenance fix.',
    },
  ],
  kaveen: [
    {
      id: 'kaveen-1',
      sender: 'tenant',
      name: 'Kaveen Senanayake',
      time: 'Apr 05',
      text: 'Could you send the electricity bill copy?',
    },
  ],
}

function OwnerMessages() {
  const { sharedMessages, sendOwnerMessage } = useModule3()
  const [activeThreadId, setActiveThreadId] = useState('piyu')
  const [searchTerm, setSearchTerm] = useState('')
  const [needsReplyOnly, setNeedsReplyOnly] = useState(false)
  const [messageText, setMessageText] = useState('')
  const [messagesByThread, setMessagesByThread] = useState(initialMessages)
  const [notice, setNotice] = useState('')

  const sharedConversation = sharedMessages.map((message) => ({
    id: message.id,
    sender: message.sender === 'owner' ? 'owner' : 'tenant',
    name: message.sender === 'owner' ? ownerName : 'Piyu Hansi',
    time: message.time,
    text: message.text,
    delivery: message.sender === 'owner' ? 'Sent' : undefined,
  }))
  const getThreadMessages = (threadId) => {
    const messages = messagesByThread[threadId] ?? []
    return threadId === 'piyu'
      ? [...messages, ...sharedConversation]
      : messages
  }
  const activeThread =
    conversations.find((thread) => thread.id === activeThreadId) ??
    conversations[0]
  const activeMessages = getThreadMessages(activeThreadId)
  const filteredConversations = conversations.filter((thread) => {
    const latestMessage = getThreadMessages(thread.id).at(-1)?.text ?? thread.preview
    const searchText =
      `${thread.name} ${thread.property} ${thread.room} ${latestMessage}`.toLowerCase()
    return (
      searchText.includes(searchTerm.trim().toLowerCase()) &&
      (!needsReplyOnly || thread.needsReply)
    )
  })

  const handleSend = (event) => {
    event.preventDefault()
    const text = messageText.trim()
    if (!text) return

    if (activeThreadId === 'piyu') {
      sendOwnerMessage(text)
    } else {
      setMessagesByThread((current) => ({
        ...current,
        [activeThreadId]: [
          ...(current[activeThreadId] ?? []),
          {
            id: `owner-message-${Date.now()}`,
            sender: 'owner',
            name: ownerName,
            time: 'Just now',
            text,
            delivery: 'Sent',
          },
        ],
      }))
    }
    setMessageText('')
    setNotice(
      activeThreadId === 'piyu'
        ? 'Message shared with the student in this local preview; it was not delivered externally.'
        : 'Message added to this local preview; it was not delivered externally.',
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-ink">Messages</h1>
          <Badge variant="neutral">1 Active Thread</Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-control border border-line bg-white px-2.5 py-2 text-[11px] font-medium text-muted">
            <span className="h-2 w-2 rounded-full bg-primary" />
            Shared local preview
          </span>
          <button
            type="button"
            aria-label={
              needsReplyOnly
                ? 'Show all conversations'
                : 'Filter conversations needing a reply'
            }
            aria-pressed={needsReplyOnly}
            onClick={() => setNeedsReplyOnly((current) => !current)}
            className={`inline-flex items-center gap-1.5 rounded-control border border-line px-2.5 py-2 text-xs transition-colors ${
              needsReplyOnly
                ? 'bg-primary-soft text-primary'
                : 'bg-white text-muted hover:bg-page'
            }`}
          >
            <Filter size={14} />
            {needsReplyOnly ? 'Needs Reply' : 'Filter'}
          </button>
        </div>
      </div>

      <section className="grid h-auto min-h-[760px] grid-cols-1 overflow-hidden rounded-card border border-line bg-white shadow-card lg:h-[calc(100vh-190px)] lg:min-h-[520px] lg:grid-cols-[minmax(250px,0.36fr)_minmax(0,1fr)]">
        <aside className="flex min-h-[260px] max-h-[310px] flex-col border-b border-line bg-warm lg:max-h-none lg:border-b-0 lg:border-r">
          <div className="border-b border-line p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-ink">Conversations</h2>
              <Badge variant="success">{conversations.length} Tenants</Badge>
            </div>
            <label className="relative block">
              <span className="sr-only">Search conversations</span>
              <Search
                size={14}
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

          <div className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
            {filteredConversations.map((thread) => {
              const isActive = thread.id === activeThreadId
              const latestMessage =
                getThreadMessages(thread.id).at(-1)?.text ?? thread.preview
              const latestTime =
                getThreadMessages(thread.id).at(-1)?.time ?? thread.time

              return (
                <button
                  key={thread.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveThreadId(thread.id)
                    setNotice('')
                  }}
                  className={`flex w-full items-start gap-2.5 border-l-[3px] px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'border-l-primary bg-primary-soft/60'
                      : 'border-l-transparent hover:bg-white'
                  }`}
                >
                  <span
                    className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${thread.avatar}`}
                  >
                    {thread.initials}
                    {thread.online && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-semibold text-ink">
                        {thread.name}
                      </span>
                      <span className="shrink-0 text-[9px] text-muted">
                        {latestTime}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[9px] text-muted">
                      {thread.property} • {thread.room}
                    </span>
                    <span className="mt-0.5 block truncate text-[9px] text-muted">
                      {latestMessage}
                    </span>
                  </span>
                </button>
              )
            })}
            {filteredConversations.length === 0 && (
              <p className="p-5 text-center text-xs text-muted">
                No conversations match this filter.
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5 border-t border-line bg-white px-3 py-2.5 text-[10px] text-muted">
            <LockKeyhole size={12} className="text-primary" />
            Direct Tenant Comms
            <span className="mx-1 text-line">|</span>
            SSL Encrypted
          </div>
        </aside>

        <div className="flex min-h-[500px] min-w-0 flex-col bg-white">
          <header className="flex min-h-[66px] items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${activeThread.avatar}`}
              >
                {activeThread.initials}
                {activeThread.online && (
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                )}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h2 className="truncate text-xs font-bold text-ink">
                    {activeThread.name}
                  </h2>
                  {activeThread.verified && (
                    <Badge variant="success" className="px-1.5 py-0.5 text-[9px]">
                      Verified Student
                    </Badge>
                  )}
                </div>
                <p className="truncate text-[9px] text-muted">
                  <span className={activeThread.online ? 'text-primary' : ''}>
                    {activeThread.online ? 'Online' : 'Last seen recently'}
                  </span>
                  {' • Student Tenant at '}
                  {activeThread.property} ({activeThread.room})
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                aria-label="Call tenant"
                onClick={() =>
                  setNotice('Calling is not connected in this preview.')
                }
                className="rounded-control p-1.5 text-muted hover:bg-page hover:text-ink"
              >
                <Phone size={14} />
              </button>
              <button
                type="button"
                aria-label="View tenant details"
                onClick={() =>
                  setNotice(
                    `Tenant ID: ${activeThread.tenantId}. Full profile details are not connected yet.`,
                  )
                }
                className="rounded-control p-1.5 text-muted hover:bg-page hover:text-ink"
              >
                <FileText size={14} />
              </button>
              <button
                type="button"
                aria-label="More conversation options"
                onClick={() =>
                  setNotice('Conversation options are not connected yet.')
                }
                className="rounded-control p-1.5 text-muted hover:bg-page hover:text-ink"
              >
                <MoreVertical size={14} />
              </button>
            </div>
          </header>

          <div className="flex items-center justify-center border-b border-line px-3 py-2">
            <span className="rounded-full bg-warm px-3 py-1 text-[9px] font-medium text-muted">
              Today, April 12
            </span>
          </div>

          <div
            aria-live="polite"
            className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-page px-4 py-3 sm:px-5"
          >
            {activeMessages.map((message) => {
              const isOwner = message.sender === 'owner'
              return (
                <div
                  key={message.id}
                  className={`flex flex-col ${
                    isOwner ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`mb-1 flex items-center gap-2 px-1 ${
                      isOwner ? 'justify-end' : ''
                    }`}
                  >
                    <span className="text-[9px] font-medium text-ink">
                      {isOwner ? `You (${ownerName})` : message.name}
                    </span>
                    <span className="text-[9px] text-muted">{message.time}</span>
                  </div>
                  <p
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2.5 text-[11px] leading-relaxed sm:max-w-[72%] ${
                      isOwner
                        ? 'rounded-br-sm bg-primary text-white'
                        : 'rounded-bl-sm bg-warm text-ink'
                    }`}
                  >
                    {message.text}
                  </p>
                  {isOwner && message.delivery && (
                    <span className="mt-1 inline-flex items-center gap-1 text-[9px] text-muted">
                      {message.delivery}
                      {message.delivery === 'Read' ? (
                        <CheckCheck size={11} className="text-primary" />
                      ) : (
                        <Check size={11} />
                      )}
                    </span>
                  )}
                </div>
              )
            })}
            {activeMessages.length === 0 && (
              <p className="py-12 text-center text-xs text-muted">
                Start the conversation by sending a message.
              </p>
            )}
          </div>

          <div className="border-t border-line bg-white px-3 py-2.5 sm:px-4">
            {notice && (
              <p
                role="status"
                className="mb-2 rounded-control bg-primary-soft px-3 py-2 text-[10px] text-primary"
              >
                {notice}
              </p>
            )}
            <form onSubmit={handleSend} className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Attach a file"
                onClick={() =>
                  setNotice('File attachments are not connected in this preview.')
                }
                className="shrink-0 rounded-control p-1.5 text-muted hover:bg-page"
              >
                <Paperclip size={15} />
              </button>
              <button
                type="button"
                aria-label="Attach a document"
                onClick={() =>
                  setNotice('Document attachments are not connected in this preview.')
                }
                className="shrink-0 rounded-control p-1.5 text-muted hover:bg-page"
              >
                <FileText size={15} />
              </button>
              <label className="sr-only" htmlFor="owner-message">
                Type a message
              </label>
              <input
                id="owner-message"
                type="text"
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder={`Type a message to ${activeThread.name}...`}
                className="min-w-0 flex-1 rounded-control border border-line bg-warm px-3 py-2.5 text-[10px] text-ink outline-none placeholder:text-muted focus:border-primary focus:bg-white"
              />
              <button
                type="button"
                aria-label="Add emoji"
                onClick={() =>
                  setNotice('Emoji picker is not connected in this preview.')
                }
                className="shrink-0 rounded-control p-1.5 text-muted hover:bg-page"
              >
                <Smile size={15} />
              </button>
              <Button
                type="submit"
                size="sm"
                leftIcon={Send}
                disabled={!messageText.trim()}
                className="shrink-0 px-2.5 py-2 text-[10px]"
              >
                Send
              </Button>
            </form>
            <div className="mt-2 flex flex-col gap-1 text-[9px] text-muted sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-1">
                <LockKeyhole size={10} className="text-primary" />
                Tenant ID: {activeThread.tenantId} • {activeThread.property}
              </span>
              <span className="text-right">Press Enter to send</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default OwnerMessages
