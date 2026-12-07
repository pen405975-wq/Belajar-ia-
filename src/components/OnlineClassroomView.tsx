import {
  Calendar,
  Hand,
  MessageSquare,
  Send,
  ThumbsUp,
  Users,
  Video,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { INITIAL_FORUM_POSTS, SCHOOL_SCHEDULES } from '../data/pelajarData';
import type { ChatMessage, ForumPost, PelajarProfileState } from '../types/pelajar';

interface OnlineClassroomViewProps {
  profile: PelajarProfileState;
}

export function OnlineClassroomView({ profile }: OnlineClassroomViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [whiteboardTopic, setWhiteboardTopic] = useState(
    'Matematika Kelas XI: Menentukan Titik Puncak Parabola f(x) = ax² + bx + c'
  );
  const [boardDraft, setBoardDraft] = useState('');
  const [raisedHands, setRaisedHands] = useState<string[]>([]);
  const [onlineCount, setOnlineCount] = useState(1);
  const [wsConnected, setWsConnected] = useState(false);

  // Discussion Forum State
  const [forumPosts, setForumPosts] = useState<ForumPost[]>(INITIAL_FORUM_POSTS);
  const [newPostSubject, setNewPostSubject] = useState('Matematika');
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    let closedByCleanup = false;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        ws.send(
          JSON.stringify({
            type: 'classroom:join',
            name: profile.fullName,
            role: profile.role,
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'classroom:init') {
            if (Array.isArray(payload.messages)) setMessages(payload.messages);
            if (payload.whiteboardTopic) setWhiteboardTopic(payload.whiteboardTopic);
            if (Array.isArray(payload.raisedHands)) setRaisedHands(payload.raisedHands);
            if (typeof payload.onlineCount === 'number') setOnlineCount(payload.onlineCount);
          } else if (payload.type === 'classroom:chat' && payload.message) {
            setMessages((prev) => [...prev, payload.message]);
          } else if (payload.type === 'classroom:board' && payload.whiteboardTopic) {
            setWhiteboardTopic(payload.whiteboardTopic);
          } else if (payload.type === 'classroom:hand' && Array.isArray(payload.raisedHands)) {
            setRaisedHands(payload.raisedHands);
          } else if (payload.type === 'classroom:presence' && typeof payload.onlineCount === 'number') {
            setOnlineCount(payload.onlineCount);
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = () => {
        if (!closedByCleanup) setWsConnected(false);
      };
    } catch {
      setWsConnected(false);
    }

    return () => {
      closedByCleanup = true;
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [profile.fullName, profile.role]);

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'classroom:chat',
          senderName: profile.fullName,
          senderRole: profile.role,
          text,
        })
      );
    } else {
      const now = new Date();
      setMessages((prev) => [
        ...prev,
        {
          id: `local_${Date.now()}`,
          senderName: profile.fullName,
          senderRole: profile.role,
          text,
          timestamp: `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')} WIB`,
        },
      ]);
    }
    setChatInput('');
  };

  const toggleHand = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'classroom:hand',
          name: profile.fullName,
        })
      );
    } else {
      setRaisedHands((prev) =>
        prev.includes(profile.fullName)
          ? prev.filter((n) => n !== profile.fullName)
          : [...prev, profile.fullName]
      );
    }
  };

  const updateWhiteboard = (e: React.FormEvent) => {
    e.preventDefault();
    const topic = boardDraft.trim();
    if (!topic) return;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'classroom:board', topic }));
    } else {
      setWhiteboardTopic(topic);
    }
    setBoardDraft('');
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostBody.trim()) return;
    const created: ForumPost = {
      id: `fp_${Date.now()}`,
      authorName: profile.fullName,
      authorRole: profile.role,
      subject: newPostSubject,
      title: newPostTitle.trim(),
      body: newPostBody.trim(),
      upvotes: 1,
      timestamp: 'Baru saja',
      replies: [],
    };
    setForumPosts((prev) => [created, ...prev]);
    setNewPostTitle('');
    setNewPostBody('');
  };

  const handleReplyPost = (postId: string) => {
    const draft = (replyDrafts[postId] || '').trim();
    if (!draft) return;
    setForumPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              replies: [
                ...post.replies,
                {
                  id: `fr_${Date.now()}`,
                  authorName: profile.fullName,
                  authorRole: profile.role,
                  text: draft,
                  timestamp: 'Baru saja',
                },
              ],
            }
          : post
      )
    );
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handRaisedByMe = raisedHands.includes(profile.fullName);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Online Classroom — Ruang Kelas Sekolah Live
          </h1>
          <p className="text-xs text-slate-500">
            Jadwal pelajaran mingguan, papan tulis langsung, chat guru & siswa real-time, serta forum
            diskusi sekolah
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold text-slate-700">
            <Users className="h-4 w-4 text-blue-600" />
            {onlineCount} Peserta Online
          </span>
          <span className="text-slate-300">|</span>
          <span className={wsConnected ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
            {wsConnected ? 'Koneksi Kelas Aktif' : 'Mode Kelas Lokal'}
          </span>
        </div>
      </div>

      {/* Live Classroom Interface + Teacher/Student Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live Whiteboard & Session Stage */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-600">
                <Video className="h-4 w-4" />
                <span>Sesi Pembelajaran Langsung · Ruang Kelas Pintar 11-A</span>
              </div>
              <button
                type="button"
                onClick={toggleHand}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  handRaisedByMe
                    ? 'bg-amber-500 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Hand className="h-3.5 w-3.5" />
                <span>{handRaisedByMe ? 'Turunkan Tangan' : 'Angkat Tangan'}</span>
              </button>
            </div>

            {/* Interactive Whiteboard */}
            <div className="rounded-2xl bg-slate-900 p-6 text-white space-y-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                Papan Tulis Interaktif Kelas
              </div>
              <h2 className="font-display text-xl font-bold leading-snug text-balance">
                {whiteboardTopic}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
                <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-3">
                  <div className="font-semibold text-white">Tujuan Pertemuan</div>
                  <p className="mt-1">
                    Memahami konsep inti dan menyusun Target Belajar 5 Jam bersama guru & pemandu.
                  </p>
                </div>
                <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-3">
                  <div className="font-semibold text-white">Angkat Tangan ({raisedHands.length})</div>
                  <p className="mt-1">
                    {raisedHands.length === 0
                      ? 'Belum ada siswa yang mengangkat tangan.'
                      : raisedHands.join(', ')}
                  </p>
                </div>
              </div>
            </div>

            {profile.role === 'teacher' ? (
              <form onSubmit={updateWhiteboard} className="flex gap-2">
                <input
                  type="text"
                  value={boardDraft}
                  onChange={(e) => setBoardDraft(e.target.value)}
                  placeholder="Perbarui materi di papan tulis untuk seluruh siswa..."
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Perbarui Papan
                </button>
              </form>
            ) : null}
          </div>

          {/* Class Schedule Section */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span>Jadwal Pelajaran Sekolah Minggu Ini</span>
            </div>
            <div className="space-y-2">
              {SCHOOL_SCHEDULES.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {item.subject} · {item.topic}
                    </div>
                    <div className="text-slate-500">
                      {item.day}, {item.time} · {item.teacherName} · {item.room}
                    </div>
                  </div>
                  <span
                    className={`font-semibold ${
                      item.status === 'Berlangsung'
                        ? 'text-blue-600'
                        : item.status === 'Selesai'
                        ? 'text-emerald-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Teacher & Student Chat */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Chat Guru & Siswa (Live)
              </h2>
            </div>
            <span className="font-mono-tabular text-xs text-slate-500">
              {messages.length} Pesan
            </span>
          </div>

          <div className="flex-1 space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-3 space-y-1 text-xs ${
                  msg.senderRole === 'teacher'
                    ? 'border-blue-200 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {msg.senderName}{' '}
                    {msg.senderRole === 'teacher' ? (
                      <span className="text-blue-600 font-semibold">(Guru)</span>
                    ) : null}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-slate-400">
                    {msg.timestamp}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed">{msg.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={sendChat} className="flex gap-2 border-t border-slate-100 pt-3">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Tulis pertanyaan atau tanggapan ke ruang kelas..."
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Kirim</span>
            </button>
          </form>
        </div>
      </div>

      {/* Discussion Forum */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Forum Diskusi Sekolah
          </h2>
          <p className="text-xs text-slate-500">
            Ajukan pertanyaan pelajaran atau bagikan strategi menyelesaikan target belajar 5 jam
          </p>
        </div>

        <form
          onSubmit={handleCreatePost}
          className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={newPostSubject}
              onChange={(e) => setNewPostSubject(e.target.value)}
              placeholder="Mata Pelajaran"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
            />
            <input
              type="text"
              required
              value={newPostTitle}
              onChange={(e) => setNewPostTitle(e.target.value)}
              placeholder="Judul topik diskusi..."
              className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              value={newPostBody}
              onChange={(e) => setNewPostBody(e.target.value)}
              placeholder="Jelaskan pertanyaan atau tips belajarmu..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Buat Topik Forum
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {forumPosts.map((post) => (
            <div
              key={post.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-500">
                  <span className="font-bold text-blue-600">{post.subject}</span>
                  {' · '}
                  <span>{post.authorName}</span>
                  {' · '}
                  <span>{post.timestamp}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForumPosts((prev) =>
                      prev.map((p) => (p.id === post.id ? { ...p, upvotes: p.upvotes + 1 } : p))
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-mono-tabular font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{post.upvotes}</span>
                </button>
              </div>

              <h3 className="font-display text-base font-bold text-slate-900">{post.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{post.body}</p>

              {post.replies.length > 0 ? (
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  {post.replies.map((rep) => (
                    <div
                      key={rep.id}
                      className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-bold text-slate-800">{rep.authorName}</span>
                        <span>{rep.timestamp}</span>
                      </div>
                      <p className="text-slate-700">{rep.text}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={replyDrafts[post.id] || ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  placeholder="Tulis balasan diskusi..."
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => handleReplyPost(post.id)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Balas
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
