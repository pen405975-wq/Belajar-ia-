import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import JSZip from 'jszip';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    timeout: 22000,
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    apiVersion: 'v1beta',
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ClassroomChatMessage {
  id: string;
  senderName: string;
  senderRole: 'student' | 'teacher';
  text: string;
  timestamp: string;
}

interface ClassroomClient {
  ws: WebSocket;
  name: string;
  role: 'student' | 'teacher';
}

const classroomClients = new Set<ClassroomClient>();
const classroomHistory: ClassroomChatMessage[] = [
  {
    id: 'msg_init_1',
    senderName: 'Ibu Ratna Kusuma (Guru Matematika)',
    senderRole: 'teacher',
    text: 'Selamat pagi anak-anak! Hari ini kita bahas pemodelan fungsi kuadrat dan target belajar 5 jam di PELAJAR AI.',
    timestamp: '08.02 WIB',
  },
  {
    id: 'msg_init_2',
    senderName: 'Kiki & Daniel (Pemandu Sekolah)',
    senderRole: 'student',
    text: 'Semangat semuanya! Jangan lupa mulai Timer 5 Jam sebelum mengerjakan tugas agar XP langsung tercatat.',
    timestamp: '08.04 WIB',
  },
];
let liveWhiteboardTopic = 'Matematika Kelas XI: Menentukan Titik Puncak Parabola f(x) = ax² + bx + c';
let raisedHands: string[] = [];

function broadcastClassroom(payloadObj: unknown) {
  const payload = JSON.stringify(payloadObj);
  for (const client of classroomClients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(payload);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, classroomClients: classroomClients.size });
  });

  // Adapto AI Assistant (chat, learning analysis, personalized recommendations)
  app.post('/api/ai/adapto', async (req, res) => {
    try {
      const {
        studentName = 'Pelajar',
        dreamGoal = 'Insinyur AI',
        level = 1,
        averageScore = 80,
        activeSubjects = ['Matematika', 'Fisika', 'Informatika'],
        message = 'Berikan rekomendasi belajar yang cocok untuk saya hari ini.',
      } = req.body || {};

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
        return;
      }

      const systemInstruction =
        `Kamu adalah Adapto AI, asisten belajar cerdas di platform sekolah Indonesia "PELAJAR AI" ("Belajar Lebih Cerdas, Berkembang Tanpa Batas."). ` +
        `Berbicaralah dalam bahasa Indonesia yang hangat, jelas, memotivasi, dan terstruktur sesuai Kurikulum Merdeka SMA/SMP. ` +
        `Profil siswa: Nama ${studentName}, Cita-cita: ${dreamGoal}, Level TARGET+: ${level}, Rata-rata nilai: ${averageScore}, Mata pelajaran aktif: ${activeSubjects.join(', ')}. ` +
        `Ingat sistem TARGET+ sekolah: siswa membuat Program, mengerjakan Tugas dalam batas waktu Timer 5 Jam untuk meraih XP & Badge (jika habis 5 jam tugas kedaluwarsa dan kembali 0% lalu bisa diulang). ` +
        `Selalu hubungkan saran belajarmu dengan cita-cita ${dreamGoal}.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: String(message),
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Jawaban utama Adapto AI dalam bahasa Indonesia yang ramah dan jelas (2-4 kalimat).',
              },
              analysisSummary: {
                type: Type.STRING,
                description: 'Analisis singkat progres belajar dan kekuatan/area fokus siswa.',
              },
              recommendedSubject: {
                type: Type.STRING,
                description: 'Mata pelajaran prioritas seperti Matematika, Fisika, Informatika, Biologi, Bahasa Indonesia, atau Bahasa Inggris.',
              },
              nextSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 langkah konkret untuk diselesaikan dalam target 5 jam hari ini.',
              },
            },
            required: ['reply', 'analysisSummary', 'recommendedSubject', 'nextSteps'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Adapto AI failed';
      res.status(500).json({ error: msg });
    }
  });

  // AI-generated material summary
  app.post('/api/ai/summarize', async (req, res) => {
    try {
      const { title = 'Materi Sekolah', subject = 'Umum', content = '' } = req.body || {};

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Buatkan ringkasan belajar sekolah yang padat, mudah dipahami siswa Indonesia, dan siap pakai untuk persiapan ujian.\nMata Pelajaran: ${subject}\nJudul Topik: ${title}\nCatatan/Isi: ${content || title}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING, description: 'Ringkasan inti dalam 2-3 kalimat padat.' },
              keyPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 poin penting atau rumus/konsep utama.',
              },
            },
            required: ['summary', 'keyPoints'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI summary failed';
      res.status(500).json({ error: msg });
    }
  });

  function decodeXmlEntities(text: string): string {
    return text
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)));
  }

  async function extractDocxText(buf: Buffer): Promise<string> {
    const zip = await JSZip.loadAsync(buf);
    const docFile = zip.file('word/document.xml');
    if (!docFile) {
      throw new Error('Berkas Word (.docx) tidak memiliki word/document.xml yang valid.');
    }
    const xml = await docFile.async('string');
    const plain = decodeXmlEntities(
      xml
        .replace(/<\/w:p>/g, '\n')
        .replace(/<w:tab\/>/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n\s+/g, '\n')
    ).trim();
    return plain.slice(0, 40000);
  }

  async function extractPptxText(buf: Buffer): Promise<string> {
    const zip = await JSZip.loadAsync(buf);
    const slideNames = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
        const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
        return na - nb;
      });

    if (slideNames.length === 0) {
      throw new Error('Berkas PowerPoint (.pptx) tidak memuat slide teks yang dapat dibaca.');
    }

    const parts: string[] = [];
    for (let i = 0; i < Math.min(slideNames.length, 45); i += 1) {
      const xml = await zip.file(slideNames[i])?.async('string');
      if (!xml) continue;
      const slideText = decodeXmlEntities(
        xml
          .replace(/<\/a:p>/g, '\n')
          .replace(/<[^>]+>/g, ' ')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n\s+/g, '\n')
      ).trim();
      if (slideText) {
        parts.push(`[Slide ${i + 1}]\n${slideText}`);
      }
    }
    return parts.join('\n\n').slice(0, 40000);
  }

  function extractDriveMeta(rawUrl: string): {
    kind: 'doc' | 'slides' | 'sheets' | 'file' | 'unknown';
    id: string | null;
  } {
    const docMatch = rawUrl.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (docMatch) return { kind: 'doc', id: docMatch[1] };
    const slideMatch = rawUrl.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/);
    if (slideMatch) return { kind: 'slides', id: slideMatch[1] };
    const sheetMatch = rawUrl.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (sheetMatch) return { kind: 'sheets', id: sheetMatch[1] };
    const fileMatch =
      rawUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
      rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (fileMatch) return { kind: 'file', id: fileMatch[1] };
    return { kind: 'unknown', id: null };
  }

  async function fetchYoutubeOembed(url: string): Promise<{ title?: string; author?: string } | null> {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 4000);
      const r = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
        { signal: ctrl.signal }
      );
      clearTimeout(t);
      if (!r.ok) return null;
      const data = (await r.json()) as { title?: string; author_name?: string };
      return { title: data.title, author: data.author_name };
    } catch {
      return null;
    }
  }

  async function tryFetchGoogleDriveContent(rawUrl: string): Promise<{
    extractedText?: string;
    inlineData?: { mimeType: string; data: string };
    privateNotice?: string;
  }> {
    const meta = extractDriveMeta(rawUrl);
    if (!meta.id) return {};

    let fetchUrl = '';
    if (meta.kind === 'doc') {
      fetchUrl = `https://docs.google.com/document/d/${meta.id}/export?format=txt`;
    } else if (meta.kind === 'slides') {
      fetchUrl = `https://docs.google.com/presentation/d/${meta.id}/export/txt`;
    } else if (meta.kind === 'sheets') {
      fetchUrl = `https://docs.google.com/spreadsheets/d/${meta.id}/export?format=csv`;
    } else if (meta.kind === 'file') {
      fetchUrl = `https://drive.google.com/uc?export=download&id=${meta.id}`;
    }

    if (!fetchUrl) return {};

    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 9000);
      const resp = await fetch(fetchUrl, { signal: ctrl.signal, redirect: 'follow' });
      clearTimeout(t);
      if (!resp.ok) {
        return {
          privateNotice:
            'Tautan Google Drive tidak dapat diakses publik. Pastikan akses berbagi disetel ke "Siapa saja yang memiliki link" (Viewer) atau sertakan catatan materi.',
        };
      }

      const contentType = (resp.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        return {
          privateNotice:
            'File Google Drive memerlukan izin akses atau halaman konfirmasi. Setel berbagi ke "Anyone with the link" atau unggah file PDF/Word/PPTX langsung.',
        };
      }

      const arrBuf = await resp.arrayBuffer();
      const buf = Buffer.from(arrBuf);

      if (contentType.includes('text/plain') || contentType.includes('text/csv')) {
        return { extractedText: buf.toString('utf8').slice(0, 40000) };
      }
      if (contentType.includes('wordprocessingml')) {
        return { extractedText: await extractDocxText(buf) };
      }
      if (contentType.includes('presentationml')) {
        return { extractedText: await extractPptxText(buf) };
      }
      if (buf.byteLength <= 15 * 1024 * 1024) {
        if (contentType.includes('application/pdf')) {
          return { inlineData: { mimeType: 'application/pdf', data: buf.toString('base64') } };
        }
        if (contentType.includes('video/mp4')) {
          return { inlineData: { mimeType: 'video/mp4', data: buf.toString('base64') } };
        }
        if (contentType.includes('audio/mp4') || contentType.includes('m4a')) {
          return { inlineData: { mimeType: 'audio/mp4', data: buf.toString('base64') } };
        }
      }
      return {};
    } catch {
      return {
        privateNotice:
          'Gagal mengunduh file Google Drive secara langsung. Pastikan tautan dapat diakses publik atau unggah berkas lokal.',
      };
    }
  }

  // Multi-source Easy Study Summarizer & Practice Question Generator
  // Supports Video Link, PDF, Word (.docx), PowerPoint (.pptx), M4 (.mp4/.m4a), Google Drive
  app.post('/api/ai/summarize-study-source', async (req, res) => {
    try {
      const {
        sourceType = 'video_link',
        title = '',
        subject = 'Umum Sekolah',
        url = '',
        fileName = '',
        mimeType = '',
        fileBase64 = '',
        notes = '',
      } = req.body || {};

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
        return;
      }

      const cleanUrl = String(url || '').trim();
      const cleanNotes = String(notes || '').trim().slice(0, 20000);
      const cleanTitle = String(title || fileName || '').trim();

      let extractedText = '';
      let inlinePart: { inlineData: { mimeType: string; data: string } } | null = null;
      let sourceKindLabel = 'Materi Belajar';
      let warningNote: string | undefined;
      let videoTitleHint = cleanTitle;

      // 1. Process File Uploads (PDF, Word, PowerPoint, M4 / MP4 / M4A)
      if (fileBase64 && typeof fileBase64 === 'string') {
        const buf = Buffer.from(fileBase64, 'base64');
        const lowerName = String(fileName || '').toLowerCase();
        const lowerMime = String(mimeType || '').toLowerCase();

        if (lowerName.endsWith('.docx') || lowerMime.includes('wordprocessingml')) {
          sourceKindLabel = 'Dokumen Word (.docx)';
          extractedText = await extractDocxText(buf);
        } else if (lowerName.endsWith('.doc')) {
          sourceKindLabel = 'Dokumen Word (.doc)';
          extractedText = buf.toString('utf8').replace(/[^\x20-\x7E\n\r\u00C0-\u024F]/g, ' ').slice(0, 30000);
        } else if (lowerName.endsWith('.pptx') || lowerMime.includes('presentationml')) {
          sourceKindLabel = 'Presentasi PowerPoint (.pptx)';
          extractedText = await extractPptxText(buf);
        } else if (lowerName.endsWith('.pdf') || lowerMime === 'application/pdf') {
          sourceKindLabel = 'Dokumen PDF';
          inlinePart = { inlineData: { mimeType: 'application/pdf', data: fileBase64 } };
        } else if (
          lowerName.endsWith('.m4a') ||
          lowerMime.includes('audio/mp4') ||
          lowerMime.includes('m4a')
        ) {
          sourceKindLabel = 'Audio Belajar M4A';
          inlinePart = { inlineData: { mimeType: 'audio/mp4', data: fileBase64 } };
        } else if (
          lowerName.endsWith('.mp4') ||
          lowerName.endsWith('.m4v') ||
          lowerMime.includes('video/mp4')
        ) {
          sourceKindLabel = 'Video Belajar M4/MP4';
          inlinePart = { inlineData: { mimeType: 'video/mp4', data: fileBase64 } };
        } else if (lowerMime.startsWith('text/')) {
          sourceKindLabel = 'Dokumen Teks';
          extractedText = buf.toString('utf8').slice(0, 40000);
        } else {
          sourceKindLabel = fileName || 'Berkas Belajar';
          extractedText = cleanNotes;
        }
      } else if (sourceType === 'google_drive' && cleanUrl) {
        sourceKindLabel = 'Google Drive';
        const driveRes = await tryFetchGoogleDriveContent(cleanUrl);
        if (driveRes.extractedText) extractedText = driveRes.extractedText;
        if (driveRes.inlineData) inlinePart = { inlineData: driveRes.inlineData };
        if (driveRes.privateNotice) warningNote = driveRes.privateNotice;
      } else if (sourceType === 'video_link' && cleanUrl) {
        sourceKindLabel = 'Video Link';
        if (/youtube\.com|youtu\.be/i.test(cleanUrl)) {
          const ytMeta = await fetchYoutubeOembed(cleanUrl);
          if (ytMeta?.title) {
            videoTitleHint = videoTitleHint || ytMeta.title;
            extractedText += `Judul Video YouTube: ${ytMeta.title}\nPembuat/Channel: ${ytMeta.author || '-'}\n`;
          }
        }

        // Fetch URL context using Gemini urlContext tool first when public web/video URL is given
        try {
          const ctxResp = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `Ekstrak inti materi pelajaran, topik bahasan, konsep penting, dan alur penjelasan dari tautan berikut dalam Bahasa Indonesia yang jelas: ${cleanUrl}${videoTitleHint ? ` (Judul: ${videoTitleHint})` : ''}`,
            config: {
              tools: [{ urlContext: {} }],
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
          if (ctxResp.text && ctxResp.text.trim().length > 20) {
            extractedText += `\nRingkasan Konteks URL:\n${ctxResp.text.trim().slice(0, 25000)}`;
          }
        } catch {
          // Continue gracefully with YouTube metadata / user notes / URL hints
        }
      }

      if (!inlinePart && !extractedText && !cleanNotes && !videoTitleHint && !cleanUrl) {
        res.status(400).json({
          error: 'Silakan masukkan tautan video/Google Drive, unggah file (PDF/Word/PPT/M4), atau tulis topik materi.',
        });
        return;
      }

      const combinedTextPrompt =
        `Kamu adalah tutor cerdas PELAJAR AI yang mengubah sumber belajar apa saja (Video Link, PDF, Word, PowerPoint, M4/MP4/M4A, Google Drive) menjadi ringkasan SANGAT MUDAH DIPELAJARI siswa Indonesia serta pertanyaan latihan lengkap dengan PEMBAHASAN jika pelajar salah menjawab.\n\n` +
        `Sumber: ${sourceKindLabel}\n` +
        `Mata Pelajaran: ${subject}\n` +
        (videoTitleHint ? `Judul/Nama File: ${videoTitleHint}\n` : '') +
        (cleanUrl ? `Tautan: ${cleanUrl}\n` : '') +
        (extractedText ? `\nIsi Materi / Teks Terkumpul:\n${extractedText}\n` : '') +
        (cleanNotes ? `\nCatatan Tambahan Pelajar:\n${cleanNotes}\n` : '') +
        (warningNote ? `\nCatatan Akses Tautan: ${warningNote}\n` : '') +
        `\nInstruksi keluaran JSON:\n` +
        `1. easySummary: Rangkuman naratif yang sangat jelas, terstruktur, dan mudah dipelajari dalam Bahasa Indonesia (3-5 kalimat).\n` +
        `2. keyPoints: 4-6 poin inti paling penting untuk diingat saat ujian.\n` +
        `3. flashConcepts: 3-4 istilah kunci beserta definisi singkatnya.\n` +
        `4. videoScenes: 3-4 bagian/bab/alur pembahasan berurutan (timestamp seperti "Bagian 1" atau "00:00", heading, content).\n` +
        `5. questions: Buat TEPAT 4 soal pilihan ganda (4 opsi per soal) untuk menguji pemahaman pelajar terhadap materi ini. Setiap soal wajib memiliki "explanation" yang secara spesifik menjelaskan cara berpikir yang benar DAN kenapa pilihan pengecoh salah, agar ketika pelajar salah menjawab mereka langsung mengerti letak kekeliruannya.`;

      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];
      if (inlinePart) parts.push(inlinePart);
      parts.push({ text: combinedTextPrompt });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [{ role: 'user', parts }],
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Judul materi pelajaran yang jelas dan ringkas.' },
              sourceKindLabel: { type: Type.STRING, description: 'Jenis sumber belajar.' },
              easySummary: {
                type: Type.STRING,
                description: 'Rangkuman materi mudah dipelajari dalam 3-5 kalimat Bahasa Indonesia.',
              },
              keyPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '4-6 poin inti pelajaran.',
              },
              flashConcepts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING },
                  },
                  required: ['term', 'definition'],
                },
              },
              videoScenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timestamp: { type: Type.STRING },
                    heading: { type: Type.STRING },
                    content: { type: Type.STRING },
                  },
                  required: ['timestamp', 'heading', 'content'],
                },
              },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    prompt: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: {
                      type: Type.STRING,
                      description: 'Pembahasan lengkap untuk membantu siswa jika menjawab salah.',
                    },
                  },
                  required: ['id', 'prompt', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: [
              'title',
              'sourceKindLabel',
              'easySummary',
              'keyPoints',
              'flashConcepts',
              'videoScenes',
              'questions',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        ...parsed,
        sourceKindLabel: parsed.sourceKindLabel || sourceKindLabel,
        warningNote,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal merangkum sumber belajar.';
      res.status(500).json({ error: msg });
    }
  });

  // Interactive Kiki & Daniel School Guide Dialogue
  app.post('/api/ai/guide', async (req, res) => {
    try {
      const {
        guide = 'kiki',
        studentName = 'Pelajar',
        dreamGoal = 'Insinyur AI',
        question = 'Bagaimana cara mengatur target belajar 5 jam hari ini?',
      } = req.body || {};

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
        return;
      }

      const persona =
        guide === 'daniel'
          ? 'Kamu adalah Daniel, teman sekolah SMA yang hangat, tenang, logis, dan enak diajak ngobrol santai. Gunakan bahasa Indonesia sehari-hari yang alami, hidup, dan tidak kaku seperti robot.'
          : 'Kamu adalah Kiki, teman sekolah SMA yang ceria, hangat, ekspresif, dan suportif. Gunakan bahasa Indonesia sehari-hari yang ramah, akrab, dan terasa nyata seperti ngobrol langsung.';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Siswa ${studentName} (cita-cita: ${dreamGoal}) bertanya di lingkungan sekolah: "${question}". Jawab singkat (2-3 kalimat) dengan gaya bicara yang hangat, alami, akrab, dan tidak kaku.`,
        config: {
          systemInstruction: persona,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        speaker: guide === 'daniel' ? 'Daniel' : 'Kiki',
        reply: (response.text ?? '').trim(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Guide response failed';
      res.status(500).json({ error: msg });
    }
  });

  // Dual 2D Character Dialogue (Kiki + Daniel OR SMK Guides Randy + Ana respond together)
  app.post('/api/ai/dual-dialogue', async (req, res) => {
    try {
      const {
        studentName = 'Pelajar',
        dreamGoal = 'Insinyur AI',
        xp = 0,
        level = 0,
        guideTeam = 'sma',
        smkMajorName = '',
        province = '',
        regency = '',
        question = 'Halo! Bagaimana cara kita mulai belajar praktik hari ini?',
      } = req.body || {};

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
        return;
      }

      const isSmk = guideTeam === 'smk';
      const locationContext = [regency, province].filter(Boolean).join(', ');
      const systemInstruction = isSmk
        ? `Kamu adalah penulis dialog dua pemandu praktik SMK 2D di platform PELAJAR AI: ` +
          `1) Randy: instruktur bengkel/lapangan SMK yang praktis, cekatan, akrab, ahli K3, peralatan kerja, dan trik eksekusi proyek nyata. ` +
          `2) Ana: instruktur laboratorium & standar mutu SMK yang ramah, teliti, sistematis, membantu siswa menyiapkan ujian praktik & portofolio industri. ` +
          `Profil siswa: ${studentName}, Jurusan SMK: ${smkMajorName || 'Belum memilih (tawarkan pemilihan di antara 128 jurusan SMK Indonesia)'}, Daerah: ${locationContext || 'Indonesia'}, Level ${level}, ${xp} XP, Cita-cita: ${dreamGoal}. ` +
          `Jawab langsung pertanyaan praktik siswa dengan langkah teknis yang konkret, ramah, alami (tidak kaku seperti robot, 1-2 kalimat per pemandu). Tetap isi key kikiLine/danielLine sebagai dialog Randy (kikiLine) dan Ana (danielLine) agar kompatibel.`
        : `Kamu adalah penulis dialog dua teman sekolah 2D di platform PELAJAR AI: ` +
          `1) Kiki: siswi ramah, hangat, ceria, cara bicaranya akrab dan ekspresif seperti teman sebangku yang menyemangati cita-cita. ` +
          `2) Daniel: siswa berkacamata yang santai, logis, kalem, cara bicaranya mengalir alami, fokus Sains/Matematika & Timer 5 Jam TARGET+. ` +
          `Profil pemain saat ini: ${studentName}, Level ${level}, ${xp} XP, Cita-cita: ${dreamGoal}. ` +
          `Tulis dialog bahasa Indonesia lisan yang alami, hangat, dan manusiawi (hindari gaya bahasa pengumuman atau terjemahan kaku; boleh gunakan sapaan akrab seperti "Hai", "Wah", "Yuk", "Tenang aja" secukupnya, 1-2 kalimat per karakter).`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: isSmk
          ? `Siswa SMK bertanya kepada Randy dan Ana: "${String(question).slice(0, 350)}"`
          : `Pemain bertanya/berbicara kepada Kiki dan Daniel: "${String(question).slice(0, 300)}"`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              kikiLine: {
                type: Type.STRING,
                description: isSmk
                  ? 'Dialog 1 dari Randy yang langsung menjawab langkah praktik lapangan/alat & K3 dengan ramah dan konkret (1-2 kalimat).'
                  : 'Dialog 1 dari Kiki yang menyapa atau merespons pemain secara akrab dan alami (1-2 kalimat).',
              },
              kikiEmotion: {
                type: Type.STRING,
                description: 'Salah satu dari: happy, explaining, encouraging, thinking',
              },
              danielLine: {
                type: Type.STRING,
                description: isSmk
                  ? 'Dialog 2 dari Ana yang melengkapi dengan standar mutu, tips ujian kejuruan, atau target 5 jam praktik (1-2 kalimat).'
                  : 'Dialog 2 dari Daniel yang menimpali Kiki secara natural dan memberi langkah praktis (1-2 kalimat).',
              },
              danielEmotion: {
                type: Type.STRING,
                description: 'Salah satu dari: happy, explaining, encouraging, thinking',
              },
            },
            required: ['kikiLine', 'kikiEmotion', 'danielLine', 'danielEmotion'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        ...parsed,
        randyLine: parsed.kikiLine,
        randyEmotion: parsed.kikiEmotion,
        anaLine: parsed.danielLine,
        anaEmotion: parsed.danielEmotion,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Dual dialogue failed';
      res.status(500).json({ error: msg });
    }
  });

  // Kuis Time AI Exam Generator (Dosen Penguji Kritis - 5 Opsi A-E + Pembahasan Mendalam)
  app.post('/api/ai/quiz-time', async (req, res) => {
    try {
      const rawTopic = String(req.body?.topic || '').trim();
      const requestedCount = Number(req.body?.count ?? 10);
      const count = Number.isFinite(requestedCount)
        ? Math.min(15, Math.max(3, Math.round(requestedCount)))
        : 10;

      if (!rawTopic) {
        res.status(400).json({ error: 'Materi atau prompt ujian wajib diisi terlebih dahulu.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
        return;
      }

      const systemInstruction =
        `Bertindaklah sebagai dosen penguji tingkat tinggi yang sangat kritis, teliti, analitis, dan perfeksionis. ` +
        `Tugas Anda adalah membuatkan soal ujian pilihan ganda yang menguji pemahaman konsep mendalam (HOTS), bukan sekadar hafalan dangkal. ` +
        `Aturan wajib:\n` +
        `1. Buat tepat ${count} soal pilihan ganda.\n` +
        `2. Setiap soal WAJIB memiliki tepat 5 opsi jawaban (index 0 sampai 4, mewakili A, B, C, D, E) tanpa awalan huruf A./B./C. dan dengan panjang serta struktur yang setara agar tidak mudah ditebak.\n` +
        `3. Pengecoh (distractor) harus masuk akal secara akademis namun salah secara konsep.\n` +
        `4. Sertakan pembahasan (explanation) yang tajam menjelaskan mengapa jawaban benar itu tepat dan mengapa opsi pengecoh lainnya keliru.\n` +
        `5. Gunakan bahasa yang sesuai dengan prompt pengguna (Bahasa Indonesia jika prompt berbahasa Indonesia, kecuali istilah teknis atau soal bahasa asing).`;

      const userQuery = `Buatkan ${count} soal pilihan ganda tingkat lanjut berdasarkan materi berikut:\n\n${rawTopic.slice(0, 2000)}`;

      let lastErr: unknown;
      let rawText = '';
      let delayMs = 800;

      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: userQuery,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: {
                      type: Type.STRING,
                      description: 'Sub-topik atau kategori soal singkat',
                    },
                    question: {
                      type: Type.STRING,
                      description: 'Teks pertanyaan ujian yang jelas dan kritis',
                    },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Tepat 5 opsi jawaban (A, B, C, D, E) tanpa awalan huruf A./B.',
                    },
                    correctIndex: {
                      type: Type.INTEGER,
                      description: 'Indeks jawaban benar (0, 1, 2, 3, atau 4)',
                    },
                    explanation: {
                      type: Type.STRING,
                      description: 'Pembahasan kritis dan mendalam dari dosen penguji',
                    },
                  },
                  required: ['category', 'question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
          });

          rawText = (response.text ?? '').trim();
          if (rawText) break;
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : '';
          const retryable = msg.includes('429') || msg.includes('500') || msg.includes('503');
          if (!retryable || attempt === 2) throw err;
          await new Promise((r) => setTimeout(r, delayMs));
          delayMs *= 2;
        }
      }

      if (!rawText) {
        if (lastErr) throw lastErr;
        res.status(502).json({ error: 'Respons AI kosong saat menyusun soal Kuis Time.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        res.status(502).json({ error: 'Format soal dari AI tidak valid.' });
        return;
      }

      const questions = parsed.slice(0, count).map((q: Record<string, unknown>, idx: number) => {
        const rawOpts = Array.isArray(q.options)
          ? q.options.map((o) => String(o || '').trim()).filter(Boolean)
          : [];
        const options = rawOpts.slice(0, 5);
        while (options.length < 5) {
          options.push(`Opsi analisis lanjutan ${String.fromCharCode(65 + options.length)}`);
        }
        const rawCorrect = Number(q.correctIndex);
        const correctIndex =
          Number.isInteger(rawCorrect) && rawCorrect >= 0 && rawCorrect < 5 ? rawCorrect : 0;

        return {
          id: `kt_${Date.now()}_${idx + 1}`,
          category: String(q.category || 'Analisis Konsep').trim(),
          question: String(q.question || '').trim(),
          options,
          correctIndex,
          explanation: String(
            q.explanation || 'Pembahasan konsep mendalam belum tersedia untuk butir soal ini.'
          ).trim(),
        };
      });

      res.json({
        topic: rawTopic,
        count: questions.length,
        questions,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat soal Kuis Time';
      const status = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Natural expressive Gemini TTS with Voice Design + in-memory WAV cache
  const ttsCache = new Map<string, string>();
  const TTS_VOICE_MAP: Record<
    string,
    { voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr'; defaultStyle: string }
  > = {
    kiki: {
      voiceName: 'Zephyr',
      defaultStyle:
        'Natural, warm, expressive Indonesian teenage girl speaking like a friendly classmate with genuine emotion, natural breathing rhythm, varied intonation, and conversational flow—never stiff or robotic',
    },
    daniel: {
      voiceName: 'Puck',
      defaultStyle:
        'Natural, calm, relatable Indonesian teenage boy speaking conversationally like a supportive classmate with warm human inflection, subtle pauses, and steady ease—never monotone or robotic',
    },
    randy: {
      voiceName: 'Fenrir',
      defaultStyle:
        'Natural, confident, approachable Indonesian vocational workshop instructor speaking warmly with clear hands-on enthusiasm, natural breath pauses, and zero robotic stiffness',
    },
    ana: {
      voiceName: 'Kore',
      defaultStyle:
        'Natural, bright, articulate Indonesian vocational lab mentor speaking warmly and encouragingly with smooth human phrasing and gentle precision',
    },
    adapto: {
      voiceName: 'Kore',
      defaultStyle:
        'Warm, conversational, attentive Indonesian study companion speaking naturally with smooth cadence and gentle emphasis',
    },
    teacher: {
      voiceName: 'Charon',
      defaultStyle:
        'Warm, human, encouraging Indonesian school teacher speaking naturally with kind clarity and authentic pacing',
    },
  };

  function addNaturalBreathPauses(input: string): string {
    // Give TTS subtle breathing cues between sentences so delivery feels human, not rushed
    return input
      .replace(/([.!?])\s+/g, '$1 <breath> ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  app.post('/api/tts', async (req, res) => {
    try {
      const { text = '', speakerId = 'kiki', styleHint = '', emotion = '' } = req.body || {};

      const cleanText = String(text)
        .replace(/\[|\]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 550);

      if (!cleanText) {
        res.status(400).json({ error: 'Text is required for TTS.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
        return;
      }

      const preset = TTS_VOICE_MAP[String(speakerId)] || TTS_VOICE_MAP.kiki;
      const emotionNote = emotion
        ? ` Current mood: ${String(emotion).slice(0, 40)}, natural conversational delivery.`
        : '';
      const style = styleHint
        ? `${preset.defaultStyle}.${emotionNote} ${String(styleHint).slice(0, 120)}`
        : `${preset.defaultStyle}.${emotionNote}`;

      const cacheKey = `${preset.voiceName}|${style}|${cleanText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      const expressiveText = addNaturalBreathPauses(cleanText);
      const modelCandidates: Array<{ model: string; textInput: string }> = [
        { model: 'gemini-3.8-flash-tts', textInput: expressiveText },
        { model: 'gemini-3.8-flash-lite-tts', textInput: cleanText },
      ];

      let base64Audio: string | undefined;
      let lastError: unknown;

      for (const candidate of modelCandidates) {
        try {
          const response = await ttsAi.models.generateContent({
            model: candidate.model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: candidate.textInput,
                    speechMetadata: { style },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: preset.voiceName },
                },
              },
            },
          });
          base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) break;
        } catch (candidateErr) {
          lastError = candidateErr;
        }
      }

      if (!base64Audio) {
        if (lastError) throw lastError;
        res.status(502).json({ error: 'No audio returned by TTS model.' });
        return;
      }

      if (ttsCache.size >= 150) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
      res.status(status).json({ error: message });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname;
    if (pathname === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws) => {
    const client: ClassroomClient = { ws, name: 'Siswa', role: 'student' };
    classroomClients.add(client);

    ws.send(
      JSON.stringify({
        type: 'classroom:init',
        messages: classroomHistory,
        whiteboardTopic: liveWhiteboardTopic,
        raisedHands,
        onlineCount: classroomClients.size,
      })
    );

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        const type = String(msg.type || '');

        if (type === 'classroom:join') {
          client.name = String(msg.name || 'Pelajar').slice(0, 40);
          client.role = msg.role === 'teacher' ? 'teacher' : 'student';
          broadcastClassroom({
            type: 'classroom:presence',
            onlineCount: classroomClients.size,
          });
          return;
        }

        if (type === 'classroom:chat') {
          const text = String(msg.text || '').trim().slice(0, 400);
          if (!text) return;
          const now = new Date();
          const hh = String(now.getHours()).padStart(2, '0');
          const mm = String(now.getMinutes()).padStart(2, '0');
          const entry: ClassroomChatMessage = {
            id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            senderName: String(msg.senderName || client.name).slice(0, 40),
            senderRole: msg.senderRole === 'teacher' ? 'teacher' : 'student',
            text,
            timestamp: `${hh}.${mm} WIB`,
          };
          classroomHistory.push(entry);
          if (classroomHistory.length > 60) classroomHistory.shift();
          broadcastClassroom({ type: 'classroom:chat', message: entry });
          return;
        }

        if (type === 'classroom:board') {
          const topic = String(msg.topic || '').trim().slice(0, 180);
          if (!topic) return;
          liveWhiteboardTopic = topic;
          broadcastClassroom({ type: 'classroom:board', whiteboardTopic: liveWhiteboardTopic });
          return;
        }

        if (type === 'classroom:hand') {
          const name = String(msg.name || client.name).slice(0, 40);
          if (raisedHands.includes(name)) {
            raisedHands = raisedHands.filter((n) => n !== name);
          } else {
            raisedHands = [...raisedHands, name].slice(0, 20);
          }
          broadcastClassroom({ type: 'classroom:hand', raisedHands });
        }
      } catch (err) {
        console.error('WS classroom error:', err);
      }
    });

    ws.on('close', () => {
      classroomClients.delete(client);
      broadcastClassroom({
        type: 'classroom:presence',
        onlineCount: classroomClients.size,
      });
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        ws: { server },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`PELAJAR AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
