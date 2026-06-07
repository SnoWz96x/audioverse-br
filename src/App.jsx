import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, MeshTransmissionMaterial, OrbitControls } from '@react-three/drei'
import {
  AlertCircle,
  AudioLines,
  ArrowLeft,
  BookOpen,
  Bot,
  Cable,
  Check,
  Database,
  Download,
  Headphones,
  Library,
  Lock,
  Play,
  ServerCog,
  Sparkles,
  Upload,
  User,
  WandSparkles,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { apiFetch } from './lib/api'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import './App.css'

function AudioArchiveScene() {
  const group = useRef()
  const rings = useRef([])

  const orbitBooks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => {
        const angle = (index / 18) * Math.PI * 2
        const radius = index % 2 === 0 ? 2.55 : 2.1
        return {
          angle,
          height: 0.72 + (index % 4) * 0.12,
          width: 0.18 + (index % 3) * 0.03,
          x: Math.cos(angle) * radius,
          z: Math.sin(angle) * radius,
        }
      }),
    [],
  )

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime
    group.current.rotation.y = elapsed * 0.16
    group.current.rotation.x = Math.sin(elapsed * 0.35) * 0.06

    rings.current.forEach((ring, index) => {
      if (!ring) return
      ring.rotation.z = elapsed * (index % 2 === 0 ? 0.3 : -0.22)
      ring.scale.setScalar(1 + Math.sin(elapsed + index) * 0.015)
    })
  })

  return (
    <group ref={group} position={[1.35, -0.08, 0]} scale={0.95}>
      <Float speed={1.6} rotationIntensity={0.22} floatIntensity={0.5}>
        <group rotation={[0.12, -0.16, 0]}>
          <mesh position={[-0.58, 0, 0]} rotation={[0, 0.42, -0.08]}>
            <boxGeometry args={[1.16, 0.08, 1.54]} />
            <meshStandardMaterial color="#123c38" metalness={0.2} roughness={0.42} />
          </mesh>
          <mesh position={[0.58, 0, 0]} rotation={[0, -0.42, 0.08]}>
            <boxGeometry args={[1.16, 0.08, 1.54]} />
            <meshStandardMaterial color="#1e5f58" metalness={0.18} roughness={0.4} />
          </mesh>
          <mesh position={[-0.5, 0.08, 0]} rotation={[0, 0.34, -0.07]}>
            <boxGeometry args={[1.02, 0.035, 1.38]} />
            <meshStandardMaterial color="#f7f0db" roughness={0.66} />
          </mesh>
          <mesh position={[0.5, 0.08, 0]} rotation={[0, -0.34, 0.07]}>
            <boxGeometry args={[1.02, 0.035, 1.38]} />
            <meshStandardMaterial color="#fff6dd" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.045, 0]}>
            <boxGeometry args={[0.1, 0.16, 1.5]} />
            <meshStandardMaterial color="#e9c46a" metalness={0.22} roughness={0.36} />
          </mesh>
          {[-0.72, -0.45, -0.18, 0.18, 0.45, 0.72].map((z, index) => (
            <mesh key={z} position={[index < 3 ? -0.54 : 0.54, 0.115, z]} rotation={[0, index < 3 ? 0.34 : -0.34, 0]}>
              <boxGeometry args={[0.72, 0.012, 0.014]} />
              <meshStandardMaterial color="#c7b68c" roughness={0.8} />
            </mesh>
          ))}
        </group>

        <mesh rotation={[Math.PI / 2, 0, 0]} ref={(node) => (rings.current[0] = node)}>
          <torusGeometry args={[1.48, 0.018, 16, 160]} />
          <meshStandardMaterial color="#1fa7a0" emissive="#0e5d5a" emissiveIntensity={0.25} />
        </mesh>
        <mesh rotation={[Math.PI / 2.15, 0.55, 0]} ref={(node) => (rings.current[1] = node)}>
          <torusGeometry args={[1.85, 0.012, 16, 160]} />
          <meshStandardMaterial color="#d28c3c" emissive="#7a4215" emissiveIntensity={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2.45, -0.65, 0]} ref={(node) => (rings.current[2] = node)}>
          <torusGeometry args={[2.22, 0.01, 16, 160]} />
          <meshStandardMaterial color="#82d2ff" emissive="#245b73" emissiveIntensity={0.18} />
        </mesh>

        {orbitBooks.map((book, index) => (
          <mesh
            key={book.angle}
            position={[book.x, -0.74 + book.height / 2, book.z]}
            rotation={[0.08, -book.angle, index % 2 === 0 ? 0.08 : -0.08]}
          >
            <boxGeometry args={[book.width, book.height, 0.3]} />
            <meshStandardMaterial
              color={index % 3 === 0 ? '#e9c46a' : index % 3 === 1 ? '#2a9d8f' : '#f4a261'}
              emissive={index % 3 === 0 ? '#5b4710' : '#0b403b'}
              emissiveIntensity={0.18}
              metalness={0.28}
              roughness={0.34}
            />
          </mesh>
        ))}
      </Float>
    </group>
  )
}

const modules = [
  {
    icon: Library,
    title: 'Biblioteca Audiobookshelf',
    text: 'Catálogo pessoal, metadados, capas, progresso por usuário, podcasts e streaming local.',
  },
  {
    icon: WandSparkles,
    title: 'Conversor TTS',
    text: 'Entrada EPUB, PDF, TXT e DOCX para gerar MP3 ou M4B com capítulos em português.',
  },
  {
    icon: ServerCog,
    title: 'Servidor Pessoal',
    text: 'Tudo roda no seu computador, NAS ou VPS, com Docker e pastas organizadas.',
  },
  {
    icon: Cable,
    title: 'Camada de Integração',
    text: 'Adaptadores para unir apps open source sem misturar bases de código incompatíveis.',
  },
]

const stack = [
  'Audiobookshelf como núcleo de biblioteca',
  'OpenReader/Kokoro para geração de voz',
  'Audioserve como inspiração de streaming leve',
  'Booksonic apenas como referência histórica',
  'Painel próprio em PT-BR por cima',
]

const pipeline = [
  { icon: Upload, label: 'Importar', detail: 'EPUB, PDF, MP3, M4B' },
  { icon: Bot, label: 'Narrar', detail: 'TTS PT-BR opcional' },
  { icon: Database, label: 'Catalogar', detail: 'capas, autor, séries' },
  { icon: Play, label: 'Ouvir', detail: 'player, progresso, offline' },
]

const bookThemes = [
  'book-teal',
  'book-ruby',
  'book-gold',
  'book-indigo',
  'book-olive',
  'book-coral',
  'book-ink',
  'book-sky',
  'book-cream',
  'book-forest',
  'book-plum',
  'book-copper',
]

function AuthPage({ session }) {
  const [mode, setMode] = useState('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    if (!isSupabaseConfigured) {
      setMessage('Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para usar autenticação.')
      return
    }

    setBusy(true)
    const action = mode === 'sign-in' ? supabase.auth.signInWithPassword : supabase.auth.signUp
    const { error } = await action({ email, password })
    setBusy(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage(mode === 'sign-in' ? 'Sessão iniciada.' : 'Conta criada. Verifique seu e-mail se a confirmação estiver ativa.')
    window.location.hash = '#biblioteca'
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <a className="back-link" href="#inicio">
          <ArrowLeft size={18} />
          Voltar
        </a>
        <User size={32} />
        <h1>{session ? 'Você já está conectado' : mode === 'sign-in' ? 'Entrar no AudioVerse' : 'Criar conta'}</h1>
        <p>Use uma conta real do Supabase exclusivo do AudioVerse BR.</p>

        {session ? (
          <a className="primary-button" href="#biblioteca">Abrir biblioteca</a>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              E-mail
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label>
              Senha
              <input type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} required />
            </label>
            <button className="primary-button" type="submit" disabled={busy}>
              {busy ? 'Processando' : mode === 'sign-in' ? 'Entrar' : 'Criar conta'}
            </button>
            <button className="text-button" type="button" onClick={() => setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')}>
              {mode === 'sign-in' ? 'Criar uma conta' : 'Já tenho conta'}
            </button>
          </form>
        )}

        {message && <p className="form-message">{message}</p>}
      </section>
    </main>
  )
}

function UploadBookPage({ session }) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleUpload(event) {
    event.preventDefault()
    setMessage('')

    if (!isSupabaseConfigured || !supabase) {
      setMessage('Configure o Supabase antes de enviar livros.')
      return
    }

    if (!session?.user || !file) {
      setMessage('Entre na sua conta e selecione um arquivo.')
      return
    }

    setBusy(true)

    try {
      const safeName = file.name.replace(/[^\w.\-]+/g, '-')
      const storagePath = `${session.user.id}/sources/${crypto.randomUUID()}-${safeName}`
      const { error: uploadError } = await supabase.storage.from('book-sources').upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      })

      if (uploadError) throw uploadError

      const result = await apiFetch('/api/import-book', session, {
        method: 'POST',
        body: JSON.stringify({
          title,
          author,
          description,
          storage_path: storagePath,
          file_name: file.name,
          mime_type: file.type,
          size_bytes: file.size,
        }),
      })

      setMessage(result.extraction?.dispatched ? 'Livro enviado. Extração iniciada.' : `Livro enviado. Extração pendente: ${result.extraction?.reason || 'worker não configurado'}`)
      window.location.hash = '#biblioteca'
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  if (!session) {
    return (
      <main className="auth-page">
        <section className="auth-panel">
          <AlertCircle size={32} />
          <h1>Entre para enviar livros</h1>
          <p>Upload real exige uma sessão autenticada.</p>
          <a className="primary-button" href="#auth">Entrar</a>
        </section>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-panel upload-panel">
        <a className="back-link" href="#biblioteca">
          <ArrowLeft size={18} />
          Biblioteca
        </a>
        <Upload size={32} />
        <h1>Adicionar livro real</h1>
        <p>Envie PDF, EPUB, TXT ou DOCX. O arquivo vai para o Supabase Storage e depois para extração no worker.</p>
        <form className="auth-form" onSubmit={handleUpload}>
          <label>
            Título
            <input value={title} onChange={(event) => setTitle(event.target.value)} required />
          </label>
          <label>
            Autor
            <input value={author} onChange={(event) => setAuthor(event.target.value)} />
          </label>
          <label>
            Descrição
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>
          <label>
            Arquivo
            <input
              type="file"
              accept=".pdf,.epub,.txt,.docx,application/pdf,application/epub+zip,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              required
            />
          </label>
          <button className="primary-button" type="submit" disabled={busy}>
            {busy ? 'Enviando' : 'Enviar e extrair'}
          </button>
        </form>
        {message && <p className="form-message">{message}</p>}
      </section>
    </main>
  )
}

function LibraryPage({ session }) {
  const [books, setBooks] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true

    if (!session) {
      setStatus('unauthenticated')
      return () => {
        active = false
      }
    }

    apiFetch('/api/books', session)
      .then((data) => {
        if (!active) return
        if (!Array.isArray(data.books) || data.books.length === 0) {
          setBooks([])
          setStatus('empty')
          return
        }
        setBooks(data.books.map((book, index) => ({
          ...book,
          author: book.author || 'Autor desconhecido',
          theme: book.theme || bookThemes[index % bookThemes.length],
          displayStatus: book.progress?.audio?.progress_percent
            ? `áudio ${Math.round(book.progress.audio.progress_percent)}%`
            : book.progress?.text?.progress_percent
              ? `leitura ${Math.round(book.progress.text.progress_percent)}%`
              : book.status,
        })))
        setStatus('connected')
      })
      .catch(() => {
        if (active) setStatus('unconfigured')
      })

    return () => {
      active = false
    }
  }, [session])

  return (
    <main className="library-page">
      <header className="library-header">
        <a className="back-link" href="#inicio">
          <ArrowLeft size={18} />
          Voltar ao AudioVerse
        </a>
        <a className="back-link" href={session ? '#upload' : '#auth'}>
          <Upload size={18} />
          {session ? 'Adicionar livro' : 'Entrar'}
        </a>
        <div>
          <span>Minha biblioteca</span>
          <h1>Escolha um livro para transformar em audiobook.</h1>
          <p>
            {status === 'loading' && 'Carregando seus livros reais.'}
            {status === 'connected' && `${books.length} livro${books.length === 1 ? '' : 's'} carregado${books.length === 1 ? '' : 's'} do banco.`}
            {status === 'empty' && 'Sua biblioteca ainda não tem livros enviados.'}
            {status === 'unauthenticated' && 'Entre para carregar sua biblioteca real.'}
            {status === 'unconfigured' && 'Conecte o Supabase exclusivo do AudioVerse BR para carregar sua biblioteca real.'}
          </p>
        </div>
      </header>

      {books.length > 0 ? (
        <ul className="book-diamond-grid" aria-label="Livros da biblioteca">
          {books.map((book) => (
            <li key={book.id}>
              <a href={`#book:${book.id}`} aria-label={`Abrir ${book.title}`}>
                <article className={`book-cover ${book.theme}`}>
                  <span>{book.author}</span>
                  <strong>{book.title}</strong>
                  <small>{book.displayStatus}</small>
                </article>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <section className="library-empty" aria-live="polite">
          <BookOpen size={34} />
          <h2>{status === 'loading' ? 'Buscando biblioteca' : status === 'unauthenticated' ? 'Sessão necessária' : 'Biblioteca ainda sem livros reais'}</h2>
          <p>
            {status === 'loading'
              ? 'Aguarde enquanto o sistema consulta o banco.'
              : status === 'unauthenticated'
                ? 'Entre na sua conta para listar e enviar livros.'
                : 'Envie seu primeiro PDF, EPUB, TXT ou DOCX para iniciar a extração real.'}
          </p>
          <a className="primary-button" href={session ? '#upload' : '#auth'}>
            {session ? 'Adicionar livro' : 'Entrar'}
          </a>
        </section>
      )}
    </main>
  )
}

function ReaderPage({ session, bookId }) {
  const [book, setBook] = useState(null)
  const [text, setText] = useState('')
  const [progress, setProgress] = useState(0)
  const [audioUrl, setAudioUrl] = useState('')
  const [audioProgress, setAudioProgress] = useState(0)
  const [voiceJobs, setVoiceJobs] = useState([])
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')
  const [ttsBusy, setTtsBusy] = useState(false)
  const readerRef = useRef(null)
  const saveTimer = useRef(null)
  const lastAudioSave = useRef(0)

  useEffect(() => {
    let active = true

    if (!session) {
      setStatus('unauthenticated')
      return () => {
        active = false
      }
    }

    Promise.all([
      apiFetch(`/api/book?id=${encodeURIComponent(bookId)}`, session),
      apiFetch(`/api/book-text?id=${encodeURIComponent(bookId)}`, session),
      apiFetch(`/api/reading-progress?book_id=${encodeURIComponent(bookId)}&mode=text`, session),
      apiFetch(`/api/book-audio?book_id=${encodeURIComponent(bookId)}`, session).catch(() => null),
      apiFetch(`/api/reading-progress?book_id=${encodeURIComponent(bookId)}&mode=audio`, session).catch(() => ({ progress: null })),
    ])
      .then(([bookPayload, textPayload, progressPayload, audioPayload, audioProgressPayload]) => {
        if (!active) return
        setBook(bookPayload.book)
        setText(textPayload.text)
        setProgress(progressPayload.progress?.progress_percent || 0)
        setAudioUrl(audioPayload?.signed_url || '')
        setAudioProgress(audioProgressPayload?.progress?.position_seconds || 0)
        setStatus('ready')
        requestAnimationFrame(() => {
          const el = readerRef.current
          const percent = progressPayload.progress?.progress_percent || 0
          if (el && percent > 0) {
            el.scrollTop = (el.scrollHeight - el.clientHeight) * (percent / 100)
          }
        })
      })
      .catch((error) => {
        if (!active) return
        setStatus('failed')
        setMessage(error.message)
      })

    return () => {
      active = false
    }
  }, [bookId, session])

  useEffect(() => {
    if (!session || status !== 'ready') return undefined

    let active = true

    async function refreshJobs() {
      try {
        const payload = await apiFetch(`/api/voice-jobs?book_id=${encodeURIComponent(bookId)}`, session)
        if (!active) return
        setVoiceJobs(payload.jobs || [])

        const latestCompleted = payload.jobs?.find((job) => job.status === 'completed' && job.audio_url)
        if (latestCompleted && !audioUrl) {
          const audioPayload = await apiFetch(`/api/book-audio?book_id=${encodeURIComponent(bookId)}`, session)
          if (active) setAudioUrl(audioPayload.signed_url)
        }
      } catch {
        if (active) setVoiceJobs([])
      }
    }

    refreshJobs()
    const interval = window.setInterval(refreshJobs, 5000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [audioUrl, bookId, session, status])

  function queueProgressSave(percent) {
    window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      apiFetch('/api/reading-progress', session, {
        method: 'POST',
        body: JSON.stringify({
          book_id: bookId,
          mode: 'text',
          progress_percent: percent,
        }),
      }).catch(() => {})
    }, 700)
  }

  function handleReaderScroll(event) {
    const element = event.currentTarget
    const maxScroll = element.scrollHeight - element.clientHeight
    const nextProgress = maxScroll > 0 ? Math.round((element.scrollTop / maxScroll) * 1000) / 10 : 100
    setProgress(nextProgress)
    queueProgressSave(nextProgress)
  }

  function handleAudioLoaded(event) {
    if (audioProgress > 0) {
      event.currentTarget.currentTime = audioProgress
    }
  }

  function handleAudioProgress(event) {
    const audio = event.currentTarget
    if (!audio.duration) return

    if (Math.abs(audio.currentTime - lastAudioSave.current) < 10 && !audio.paused) return
    lastAudioSave.current = audio.currentTime

    apiFetch('/api/reading-progress', session, {
      method: 'POST',
      body: JSON.stringify({
        book_id: bookId,
        mode: 'audio',
        position_seconds: audio.currentTime,
        progress_percent: (audio.currentTime / audio.duration) * 100,
      }),
    }).catch(() => {})
  }

  async function handleGenerateAudio() {
    setMessage('')
    setTtsBusy(true)

    try {
      const voicesPayload = await apiFetch('/api/voice-profiles', session)
      let voice = voicesPayload.voices?.find((item) => item.engine === 'piper' && item.language === 'pt-BR')

      if (!voice) {
        const created = await apiFetch('/api/voice-profiles', session, {
          method: 'POST',
          body: JSON.stringify({
            name: 'Piper PT-BR',
            engine: 'piper',
            language: 'pt-BR',
            settings: { model: 'PIPER_PTBR_MODEL' },
          }),
        })
        voice = created.voice
      }

      const job = await apiFetch('/api/voice-jobs', session, {
        method: 'POST',
        body: JSON.stringify({
          book_id: bookId,
          engine: 'piper',
          voice_id: voice.id,
          language: 'pt-BR',
        }),
      })

      setMessage(job.dispatch?.dispatched ? 'Geração de áudio iniciada.' : `Job criado. Worker pendente: ${job.dispatch?.reason || 'não configurado'}`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setTtsBusy(false)
    }
  }

  async function handleReextract() {
    setMessage('')
    try {
      const payload = await apiFetch('/api/extract-book', session, {
        method: 'POST',
        body: JSON.stringify({ book_id: bookId }),
      })
      setMessage(payload.extraction?.dispatched ? 'Extração reiniciada.' : `Extração pendente: ${payload.extraction?.reason || 'worker não configurado'}`)
    } catch (error) {
      setMessage(error.message)
    }
  }

  if (!session) {
    return (
      <main className="reader-page">
        <section className="library-empty">
          <AlertCircle size={34} />
          <h2>Sessão necessária</h2>
          <p>Entre para abrir seus livros reais.</p>
          <a className="primary-button" href="#auth">Entrar</a>
        </section>
      </main>
    )
  }

  return (
    <main className="reader-page">
      <header className="reader-topbar">
        <a className="back-link" href="#biblioteca">
          <ArrowLeft size={18} />
          Biblioteca
        </a>
        <div>
          <span>{book?.status || status}</span>
          <h1>{book?.title || 'Carregando livro'}</h1>
          {book?.author && <p>{book.author}</p>}
        </div>
        <div className="reader-progress" aria-label={`Progresso ${progress}%`}>
          <span style={{ width: `${progress}%` }} />
        </div>
        {status === 'ready' && (
          <button className="reader-action" type="button" onClick={handleGenerateAudio} disabled={ttsBusy}>
            <AudioLines size={18} />
            {ttsBusy ? 'Criando job' : 'Gerar áudio PT-BR'}
          </button>
        )}
      </header>

      {audioUrl && (
        <section className="audio-player-panel">
          <AudioLines size={20} />
          <audio src={audioUrl} controls preload="metadata" onLoadedMetadata={handleAudioLoaded} onPause={handleAudioProgress} onTimeUpdate={handleAudioProgress} />
        </section>
      )}

      {voiceJobs.length > 0 && (
        <section className="voice-jobs-panel">
          <h2>Geração de áudio</h2>
          {voiceJobs.slice(0, 3).map((job) => (
            <div className="voice-job-row" key={job.id}>
              <span>{job.status}</span>
              <div className="voice-job-progress">
                <span style={{ width: `${Math.max(0, Math.min(100, job.progress || 0))}%` }} />
              </div>
              {job.error_message && <small>{job.error_message}</small>}
            </div>
          ))}
        </section>
      )}

      {status === 'ready' ? (
        <article className="reader-surface" ref={readerRef} onScroll={handleReaderScroll}>
          {text.split(/\n{2,}/).map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 16)}`}>{paragraph}</p>
          ))}
        </article>
      ) : (
        <section className="library-empty">
          <BookOpen size={34} />
          <h2>{status === 'loading' ? 'Carregando texto' : 'Texto indisponível'}</h2>
          <p>
            {status === 'loading'
              ? 'Buscando o texto extraído no Storage.'
              : message || 'A extração precisa terminar antes da leitura.'}
          </p>
          {status !== 'loading' && session && (
            <button className="reader-action" type="button" onClick={handleReextract}>
              <Upload size={18} />
              Reprocessar texto
            </button>
          )}
          <a className="primary-button" href="#biblioteca">Voltar à biblioteca</a>
        </section>
      )}
      {message && <p className="reader-message">{message}</p>}
    </main>
  )
}

function App() {
  const [session, setSession] = useState(null)
  const [page, setPage] = useState(() => {
    if (window.location.hash === '#biblioteca') return 'library'
    if (window.location.hash === '#auth') return 'auth'
    if (window.location.hash === '#upload') return 'upload'
    if (window.location.hash.startsWith('#book:')) return 'reader'
    return 'home'
  })
  const [activeBookId, setActiveBookId] = useState(() => window.location.hash.startsWith('#book:') ? window.location.hash.slice('#book:'.length) : null)

  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === '#biblioteca') {
        setPage('library')
        setActiveBookId(null)
      } else if (window.location.hash === '#auth') {
        setPage('auth')
        setActiveBookId(null)
      } else if (window.location.hash === '#upload') {
        setPage('upload')
        setActiveBookId(null)
      } else if (window.location.hash.startsWith('#book:')) {
        setActiveBookId(window.location.hash.slice('#book:'.length))
        setPage('reader')
      } else {
        setPage('home')
        setActiveBookId(null)
      }
    }
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined

    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession)
    })

    return () => subscription.subscription.unsubscribe()
  }, [])

  if (page === 'library') {
    return <LibraryPage session={session} />
  }

  if (page === 'auth') {
    return <AuthPage session={session} />
  }

  if (page === 'upload') {
    return <UploadBookPage session={session} />
  }

  if (page === 'reader') {
    return <ReaderPage session={session} bookId={activeBookId} />
  }

  return (
    <main className="app-shell">
      <section className="hero-section">
        <div className="hero-bg" aria-hidden="true">
          <Canvas camera={{ position: [0, 0.2, 6.2], fov: 42 }} gl={{ antialias: true, alpha: true }}>
            <ambientLight intensity={0.9} />
            <directionalLight position={[4, 5, 4]} intensity={2.4} color="#fff4d1" />
            <pointLight position={[-4, -1, 3]} intensity={3.2} color="#2dd4bf" />
            <AudioArchiveScene />
            <Environment preset="city" />
            <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.35} />
          </Canvas>
        </div>

        <nav className="topbar" aria-label="Navegação principal">
          <a className="brand" href="#inicio">
            <span className="brand-mark">
              <Headphones size={18} />
            </span>
            AudioVerse BR
          </a>
          <div className="nav-links">
            <a href="#modulos">Módulos</a>
            <a href="#biblioteca">Biblioteca</a>
            <a href={session ? '#upload' : '#auth'}>{session ? 'Enviar livro' : 'Entrar'}</a>
            <a href="#pipeline">Pipeline</a>
            <a href="#opensource">Open source</a>
          </div>
          <a className="nav-action" href={session ? '#upload' : '#auth'}>
            <Download size={17} />
            {session ? 'Enviar' : 'Entrar'}
          </a>
        </nav>

        <div id="inicio" className="hero-content">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={16} />
              Plataforma pessoal de audiobooks em PT-BR
            </span>
            <h1>Seu Audible privado, com biblioteca, IA de voz e streaming em um só lugar.</h1>
            <p>
              Um sistema feito para uso pessoal: organize seus audiobooks, transforme textos em áudio,
              acompanhe progresso e controle tudo em português, com visual de produto premium.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#biblioteca">
                <Play size={18} fill="currentColor" />
                Abrir biblioteca
              </a>
              <a className="secondary-button" href="#opensource">
                <Lock size={18} />
                Arquitetura local
              </a>
            </div>
          </div>

          <aside className="control-panel" aria-label="Resumo do sistema">
            <div className="panel-header">
              <AudioLines size={22} />
              <span>Central de áudio</span>
            </div>
            <div className="now-playing">
              <div>
                <span>Status</span>
                <strong>Biblioteca real</strong>
              </div>
              <button type="button" aria-label="Abrir biblioteca" onClick={() => { window.location.hash = '#biblioteca' }}>
                <BookOpen size={18} />
              </button>
            </div>
            <div className="progress">
              <span style={{ width: isSupabaseConfigured ? '50%' : '12%' }} />
            </div>
            <div className="metrics">
              <strong>{isSupabaseConfigured ? 'DB' : 'ENV'}</strong>
              <span>{isSupabaseConfigured ? 'configurado' : 'pendente'}</span>
              <strong>TTS</strong>
              <span>worker externo</span>
            </div>
          </aside>
        </div>
      </section>

      <section id="modulos" className="section module-section">
        <div className="section-heading">
          <span className="section-kicker">Sistema completo</span>
          <h2>A junção que faz sentido para manter, evoluir e usar todo dia.</h2>
        </div>
        <div className="module-grid">
          {modules.map((module) => {
            const Icon = module.icon
            return (
              <article className="module-card" key={module.title}>
                <Icon size={24} />
                <h3>{module.title}</h3>
                <p>{module.text}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section id="pipeline" className="section pipeline-section">
        <div className="pipeline-copy">
          <span className="section-kicker">Fluxo principal</span>
          <h2>Do arquivo bruto ao audiobook pronto para ouvir.</h2>
          <p>
            A primeira versão pode começar como landing page e painel visual. Depois adicionamos backend,
            Docker, biblioteca real e os adaptadores para conversar com os projetos open source.
          </p>
        </div>
        <div className="pipeline-steps">
          {pipeline.map((step) => {
            const Icon = step.icon
            return (
              <div className="pipeline-step" key={step.label}>
                <Icon size={24} />
                <strong>{step.label}</strong>
                <span>{step.detail}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section id="opensource" className="section source-section">
        <div>
          <span className="section-kicker">Open source com respeito às licenças</span>
          <h2>Copiar tudo não é o melhor caminho; integrar é mais forte.</h2>
          <p>
            Para uso pessoal, podemos clonar e estudar os repositórios. Para tornar o sistema seu, a melhor
            abordagem é manter cada motor no seu lugar e criar uma interface brasileira própria por cima.
          </p>
        </div>
        <ul className="source-list">
          {stack.map((item) => (
            <li key={item}>
              <Check size={18} />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <footer className="footer">
        <BookOpen size={18} />
        <span>AudioVerse BR: base visual pronta para evoluir para o seu sistema pessoal de audiobooks.</span>
      </footer>
    </main>
  )
}

export default App
